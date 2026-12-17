import crypto from 'node:crypto';
import {
  OIDC_ADMIN_GROUPS,
  OIDC_ALLOWED_EMAILS,
  OIDC_ALLOWED_GROUPS,
  OIDC_CLIENT_ID,
  OIDC_CLIENT_SECRET,
  OIDC_ENABLED,
  OIDC_FORCE_SSO,
  OIDC_ISSUER_URL,
  OIDC_PROVIDER_NAME,
  OIDC_REDIRECT_URI,
  OIDC_SCOPES,
} from './config.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const STATE_TTL_MS = 10 * 60 * 1000;

const discoveryCache = new Map();
const jwksCache = new Map();
const stateStore = new Map();

function b64uDecode(segment) {
  const padded = segment + '='.repeat((4 - (segment.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function b64uEncode(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pruneExpiredStates(now = Date.now()) {
  for (const [key, entry] of stateStore.entries()) {
    if (now - entry.createdAt > STATE_TTL_MS) {
      stateStore.delete(key);
    }
  }
}

export function isOidcConfigured(cfg = {}) {
  const enabled = cfg.enabled ?? OIDC_ENABLED;
  const issuer = String(cfg.issuerUrl ?? OIDC_ISSUER_URL).trim();
  const clientId = String(cfg.clientId ?? OIDC_CLIENT_ID).trim();
  return Boolean(enabled && issuer && clientId);
}

export function getOidcPublicConfig(cfg = {}) {
  const enabled = isOidcConfigured(cfg);
  return {
    enabled,
    force_sso: Boolean(enabled && (cfg.forceSso ?? OIDC_FORCE_SSO)),
    provider_name: cfg.providerName ?? OIDC_PROVIDER_NAME,
    issuer_url: enabled
      ? String(cfg.issuerUrl ?? OIDC_ISSUER_URL)
          .trim()
          .replace(/\/+$/, '')
      : '',
  };
}

export function resolveRedirectUri(req, overrideUri = OIDC_REDIRECT_URI) {
  if (overrideUri) return overrideUri;
  const rawProto = req?.headers?.['x-forwarded-proto'] || req?.protocol || 'http';
  const proto = String(rawProto).split(',')[0].trim();
  const rawHost = req?.headers?.['x-forwarded-host'] || req?.headers?.host || 'localhost:8066';
  const host = String(rawHost).split(',')[0].trim();
  return `${proto}://${host}/api/auth/oidc/callback`;
}

export async function getDiscovery(issuerUrl = OIDC_ISSUER_URL, fetchImpl = fetch) {
  const issuer = String(issuerUrl).trim().replace(/\/+$/, '');
  const now = Date.now();
  const cached = discoveryCache.get(issuer);
  if (cached && now < cached.expiresAt) return cached.data;

  const resp = await fetchImpl(`${issuer}/.well-known/openid-configuration`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!resp.ok) {
    throw new Error(`OIDC discovery failed (${resp.status})`);
  }
  const data = await resp.json();
  discoveryCache.set(issuer, { expiresAt: now + CACHE_TTL_MS, data });
  return data;
}

export async function getJwks(jwksUri, fetchImpl = fetch) {
  const now = Date.now();
  const cached = jwksCache.get(jwksUri);
  if (cached && now < cached.expiresAt) return cached.data;

  const resp = await fetchImpl(jwksUri, { signal: AbortSignal.timeout(10000) });
  if (!resp.ok) {
    throw new Error(`OIDC JWKS fetch failed (${resp.status})`);
  }
  const data = await resp.json();
  jwksCache.set(jwksUri, { expiresAt: now + CACHE_TTL_MS, data });
  return data;
}

export function verifyIdToken(token, jwks, { issuer, audience, nonce = null, nowSec = null } = {}) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  let hdr;
  let claims;
  let sig;
  try {
    hdr = JSON.parse(b64uDecode(parts[0]).toString('utf8'));
    claims = JSON.parse(b64uDecode(parts[1]).toString('utf8'));
    sig = b64uDecode(parts[2]);
  } catch {
    return null;
  }

  const alg = hdr?.alg;
  if (alg !== 'RS256' && alg !== 'ES256') return null;

  const expectedKty = alg === 'RS256' ? 'RSA' : 'EC';
  const keys = Array.isArray(jwks?.keys) ? jwks.keys : [];
  const key = keys.find((k) => k?.kty === expectedKty && (!hdr.kid || !k.kid || k.kid === hdr.kid));
  if (!key) return null;

  try {
    const publicKey = crypto.createPublicKey({ key, format: 'jwk' });
    const signingInput = Buffer.from(`${parts[0]}.${parts[1]}`, 'ascii');
    const verifyOpts = alg === 'ES256' ? { key: publicKey, dsaEncoding: 'ieee-p1363' } : publicKey;
    if (!crypto.verify('sha256', signingInput, verifyOpts, sig)) {
      return null;
    }
  } catch {
    return null;
  }

  const now = nowSec ?? Math.floor(Date.now() / 1000);
  if (Number(claims.exp || 0) + 30 < now) return null;
  if (String(claims.iss || '').replace(/\/+$/, '') !== String(issuer || '').replace(/\/+$/, '')) {
    return null;
  }
  const aud = claims.aud;
  const audMatch = aud === audience || (Array.isArray(aud) && aud.includes(audience));
  if (!audMatch) return null;
  if (nonce && claims.nonce !== nonce) return null;

  return claims;
}

export function evaluateOidcClaims(
  claims,
  {
    allowedEmails = OIDC_ALLOWED_EMAILS,
    allowedGroups = OIDC_ALLOWED_GROUPS,
    adminGroups = OIDC_ADMIN_GROUPS,
  } = {}
) {
  const rawEmails = [];
  if (claims?.email) rawEmails.push(String(claims.email).trim().toLowerCase());
  if (Array.isArray(claims?.emails)) {
    for (const item of claims.emails) {
      if (item) rawEmails.push(String(item).trim().toLowerCase());
    }
  }
  const emails = [...new Set(rawEmails)];

  const rawGroups = Array.isArray(claims?.groups) ? claims.groups : [];
  const groups = [...new Set(rawGroups.map((g) => String(g).trim().toLowerCase()).filter(Boolean))];

  if (allowedEmails.length > 0 && !emails.some((e) => allowedEmails.includes(e))) {
    return { allowed: false, reason: 'unauthorized_email', emails, groups, isSuperAdmin: false };
  }
  if (allowedGroups.length > 0 && !groups.some((g) => allowedGroups.includes(g))) {
    return { allowed: false, reason: 'unauthorized_group', emails, groups, isSuperAdmin: false };
  }

  const isSuperAdmin =
    adminGroups.length === 0 ? true : groups.some((g) => adminGroups.includes(g));

  return { allowed: true, reason: null, emails, groups, isSuperAdmin };
}

export function createPkceTransaction(redirectUri) {
  pruneExpiredStates();
  const state = b64uEncode(crypto.randomBytes(24));
  const nonce = b64uEncode(crypto.randomBytes(16));
  const verifier = b64uEncode(crypto.randomBytes(32));
  const challenge = b64uEncode(crypto.createHash('sha256').update(verifier).digest());
  stateStore.set(state, {
    createdAt: Date.now(),
    nonce,
    verifier,
    redirectUri,
  });
  return { state, nonce, verifier, challenge };
}

export function popPkceTransaction(state) {
  if (!state) return null;
  const entry = stateStore.get(state);
  stateStore.delete(state);
  if (!entry || Date.now() - entry.createdAt > STATE_TTL_MS) return null;
  return entry;
}

export async function buildAuthorizeUrl(req, fetchImpl = fetch) {
  if (!isOidcConfigured()) {
    throw new Error('OIDC SSO is not configured');
  }
  const disco = await getDiscovery(OIDC_ISSUER_URL, fetchImpl);
  const redirectUri = resolveRedirectUri(req);
  const { state, nonce, challenge } = createPkceTransaction(redirectUri);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: OIDC_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: OIDC_SCOPES,
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  const sep = disco.authorization_endpoint.includes('?') ? '&' : '?';
  return `${disco.authorization_endpoint}${sep}${params.toString()}`;
}

export async function handleOidcCallback(req, fetchImpl = fetch) {
  const code = String(req?.query?.code || '').trim();
  const state = String(req?.query?.state || '').trim();
  const error = String(req?.query?.error || '').trim();
  if (error) {
    return { ok: false, error };
  }

  const tx = popPkceTransaction(state);
  if (!code || !tx) {
    return { ok: false, error: 'invalid_state' };
  }

  const disco = await getDiscovery(OIDC_ISSUER_URL, fetchImpl);
  const form = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: tx.redirectUri,
    client_id: OIDC_CLIENT_ID,
    code_verifier: tx.verifier,
  });
  if (OIDC_CLIENT_SECRET) {
    form.set('client_secret', OIDC_CLIENT_SECRET);
  }

  const tokenResp = await fetchImpl(disco.token_endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    signal: AbortSignal.timeout(10000),
  });
  if (!tokenResp.ok) {
    return { ok: false, error: 'token_exchange_failed' };
  }
  const tokenData = await tokenResp.json();
  const idToken = tokenData?.id_token;
  if (!idToken) {
    return { ok: false, error: 'missing_id_token' };
  }

  const jwks = await getJwks(disco.jwks_uri, fetchImpl);
  const claims = verifyIdToken(idToken, jwks, {
    issuer: OIDC_ISSUER_URL,
    audience: OIDC_CLIENT_ID,
    nonce: tx.nonce,
  });
  if (!claims) {
    return { ok: false, error: 'invalid_id_token' };
  }

  const evalResult = evaluateOidcClaims(claims);
  if (!evalResult.allowed) {
    return { ok: false, error: evalResult.reason };
  }

  return {
    ok: true,
    sub: String(claims.sub || ''),
    email: evalResult.emails[0] || '',
    name: String(
      claims.name || claims.preferred_username || evalResult.emails[0] || claims.sub || ''
    ),
    groups: evalResult.groups,
    isSuperAdmin: evalResult.isSuperAdmin,
  };
}
