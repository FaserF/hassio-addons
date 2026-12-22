import { describe, it } from 'node:test';
import assert from 'node:assert';
import crypto from 'node:crypto';
import {
  createPkceTransaction,
  popPkceTransaction,
  verifyIdToken,
  evaluateOidcClaims,
  resolveRedirectUri,
  getOidcPublicConfig,
} from '../src/oidc.js';
import { createOidcSessionToken, determineUserRole, destroySessionToken } from '../src/rbac.js';
import { resolveUiAuthMode } from '../src/config.js';

function b64u(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function signRs256Jwt(payload, privateKey, kid = 'test-kid') {
  const header = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const body = b64u(JSON.stringify(payload));
  const sig = crypto.sign('sha256', Buffer.from(`${header}.${body}`, 'ascii'), privateKey);
  return `${header}.${body}.${b64u(sig)}`;
}

describe('WhatsApp Native OIDC SSO Tests', () => {
  it('Generates PKCE S256 transaction and consumes state once', () => {
    const tx = createPkceTransaction('https://wa.example.com/api/auth/oidc/callback');
    assert.ok(tx.state);
    assert.ok(tx.nonce);
    assert.ok(tx.verifier);
    const expectedChallenge = b64u(crypto.createHash('sha256').update(tx.verifier).digest());
    assert.strictEqual(tx.challenge, expectedChallenge);

    const popped = popPkceTransaction(tx.state);
    assert.strictEqual(popped.nonce, tx.nonce);
    assert.strictEqual(popped.verifier, tx.verifier);
    assert.strictEqual(popped.redirectUri, 'https://wa.example.com/api/auth/oidc/callback');
    assert.strictEqual(popPkceTransaction(tx.state), null);
  });

  it('Verifies RS256 ID token against JWKS and enforces iss, aud, exp, nonce', () => {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    const jwk = publicKey.export({ format: 'jwk' });
    jwk.kid = 'k1';
    const jwks = { keys: [jwk] };
    const now = Math.floor(Date.now() / 1000);

    const validToken = signRs256Jwt(
      {
        iss: 'https://ha.example.com/oidc',
        aud: 'wa-client',
        sub: 'user-1',
        nonce: 'n-123',
        exp: now + 300,
        email: 'fabian@example.com',
      },
      privateKey,
      'k1'
    );

    const claims = verifyIdToken(validToken, jwks, {
      issuer: 'https://ha.example.com/oidc/',
      audience: 'wa-client',
      nonce: 'n-123',
      nowSec: now,
    });
    assert.strictEqual(claims.sub, 'user-1');

    assert.strictEqual(
      verifyIdToken(validToken, jwks, {
        issuer: 'https://evil.example.com/oidc',
        audience: 'wa-client',
        nonce: 'n-123',
        nowSec: now,
      }),
      null
    );
    assert.strictEqual(
      verifyIdToken(validToken, jwks, {
        issuer: 'https://ha.example.com/oidc',
        audience: 'other-client',
        nonce: 'n-123',
        nowSec: now,
      }),
      null
    );
    assert.strictEqual(
      verifyIdToken(validToken, jwks, {
        issuer: 'https://ha.example.com/oidc',
        audience: 'wa-client',
        nonce: 'wrong-nonce',
        nowSec: now,
      }),
      null
    );
    assert.strictEqual(
      verifyIdToken(validToken, jwks, {
        issuer: 'https://ha.example.com/oidc',
        audience: 'wa-client',
        nonce: 'n-123',
        nowSec: now + 600,
      }),
      null
    );
  });

  it('Evaluates multi-email claims, group allowlists, and admin group mapping', () => {
    const res1 = evaluateOidcClaims(
      {
        email: 'primary@example.com',
        emails: ['primary@example.com', 'alt@example.com'],
        groups: ['Owner'],
      },
      {
        allowedEmails: ['alt@example.com'],
        allowedGroups: ['owner', 'users'],
        adminGroups: ['owner', 'admin'],
      }
    );
    assert.strictEqual(res1.allowed, true);
    assert.strictEqual(res1.isSuperAdmin, true);

    const res2 = evaluateOidcClaims(
      { email: 'user@example.com', groups: ['users'] },
      { allowedEmails: [], allowedGroups: ['users'], adminGroups: ['owner', 'admin'] }
    );
    assert.strictEqual(res2.allowed, true);
    assert.strictEqual(res2.isSuperAdmin, false);

    const res3 = evaluateOidcClaims(
      { email: 'blocked@example.com', groups: ['users'] },
      { allowedEmails: ['allowed@example.com'], allowedGroups: [], adminGroups: ['owner'] }
    );
    assert.strictEqual(res3.allowed, false);
    assert.strictEqual(res3.reason, 'unauthorized_email');
  });

  it('Resolves redirect URI from forwarded proxy headers and builds public config', () => {
    const url = resolveRedirectUri(
      {
        headers: {
          'x-forwarded-proto': 'https',
          'x-forwarded-host': 'wa.tailnet.fabiseitz.de',
        },
      },
      ''
    );
    assert.strictEqual(url, 'https://wa.tailnet.fabiseitz.de/api/auth/oidc/callback');

    const cfg = getOidcPublicConfig({
      enabled: true,
      forceSso: true,
      providerName: 'HA SSO',
      issuerUrl: 'https://ha.fabiseitz.de/oidc/',
      clientId: 'cid',
    });
    assert.deepStrictEqual(cfg, {
      enabled: true,
      force_sso: true,
      provider_name: 'HA SSO',
      issuer_url: 'https://ha.fabiseitz.de/oidc',
    });
  });

  it('Creates OIDC session tokens and resolves superadmin/user roles via determineUserRole', () => {
    const adminToken = createOidcSessionToken({
      sub: 'u1',
      email: 'fabian@example.com',
      name: 'Fabian',
      groups: ['owner'],
      isSuperAdmin: true,
    });
    const adminRole = determineUserRole({
      headers: { cookie: `wa_session=${adminToken}` },
      ip: '203.0.113.10',
    });
    assert.strictEqual(adminRole.role, 'superadmin');
    assert.strictEqual(adminRole.isSuperAdmin, true);
    assert.strictEqual(adminRole.authMethod, 'oidc');
    assert.strictEqual(adminRole.email, 'fabian@example.com');
    destroySessionToken(adminToken);

    const userToken = createOidcSessionToken({
      sub: 'u2',
      email: 'guest@example.com',
      name: 'Guest',
      groups: ['users'],
      isSuperAdmin: false,
    });
    const userRole = determineUserRole({
      headers: { cookie: `wa_session=${userToken}` },
      ip: '203.0.113.10',
    });
    assert.strictEqual(userRole.role, 'user');
    assert.strictEqual(userRole.isSuperAdmin, false);
    assert.strictEqual(userRole.authMethod, 'oidc');
    destroySessionToken(userToken);
  });

  it('Resolves ui_auth_mode with explicit mode and legacy env fallback', () => {
    assert.strictEqual(resolveUiAuthMode({ UI_AUTH_MODE: 'oidc' }), 'oidc');
    assert.strictEqual(resolveUiAuthMode({ UI_AUTH_MODE: 'password' }), 'password');
    assert.strictEqual(resolveUiAuthMode({ UI_AUTH_MODE: 'oauth2_proxy' }), 'oauth2_proxy');
    assert.strictEqual(resolveUiAuthMode({ UI_AUTH_MODE: 'both' }), 'both');
    assert.strictEqual(resolveUiAuthMode({ UI_AUTH_MODE: 'disabled' }), 'disabled');
    assert.strictEqual(resolveUiAuthMode({ OAUTH2_PROXY_ENABLED: 'true' }), 'oauth2_proxy');
    assert.strictEqual(
      resolveUiAuthMode({ UI_AUTH_ENABLED: 'true', OIDC_ENABLED: 'true' }),
      'both'
    );
    assert.strictEqual(resolveUiAuthMode({ OIDC_ENABLED: 'true' }), 'oidc');
    assert.strictEqual(resolveUiAuthMode({ UI_AUTH_ENABLED: 'true' }), 'password');
    assert.strictEqual(resolveUiAuthMode({}), 'disabled');
  });
});
