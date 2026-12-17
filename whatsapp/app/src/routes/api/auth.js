import express from 'express';
import {
  requestOtpCode,
  verifyOtpCode,
  createOidcSessionToken,
  destroySessionToken,
  getSessionTokenFromReq,
  loadRbacConfig,
  saveRbacConfig,
} from '../../rbac.js';
import {
  buildAuthorizeUrl,
  getOidcPublicConfig,
  handleOidcCallback,
  isOidcConfigured,
} from '../../oidc.js';
import { getSession } from '../../session.js';
import { logger } from '../../logger.js';
import { authLimiter } from '../../middleware.js';

const router = express.Router();

// Request 6-digit OTP via WhatsApp
router.post('/request-otp', authLimiter, async (req, res) => {
  const { phone } = req.body || {};
  const result = requestOtpCode(phone);

  if (!result.success) {
    return res.status(400).json(result);
  }

  // Attempt to send WhatsApp message via default active session
  const defaultSession = getSession('default');
  if (!defaultSession || !defaultSession.isConnected || !defaultSession.sock) {
    logger.warn(
      { phone: result.phone },
      '⚠️ Failed to send OTP code: WhatsApp Gateway session is disconnected.'
    );
    return res.status(503).json({
      success: false,
      error: 'session_disconnected',
      message:
        'WhatsApp Gateway ist aktuell nicht verbunden. Bitte den Administrator kontaktieren.',
    });
  }

  const recipientJid = `${result.phone}@s.whatsapp.net`;
  try {
    await defaultSession.sock.sendMessage(recipientJid, { text: result.messageText });
    logger.info({ phone: result.phone }, '📲 Sent WhatsApp OTP login code to recipient');
    return res.json({
      success: true,
      message: 'Code wurde erfolgreich per WhatsApp gesendet.',
    });
  } catch (err) {
    logger.error(
      { phone: result.phone, error: err.message },
      'Failed to send WhatsApp OTP message'
    );
    return res.status(500).json({
      success: false,
      error: 'send_failed',
      message: 'Fehler beim Senden des Codes über WhatsApp.',
    });
  }
});

// Verify 6-digit OTP
router.post('/verify-otp', authLimiter, (req, res) => {
  const { phone, code } = req.body || {};
  const result = verifyOtpCode(phone, code);

  if (!result.success) {
    return res.status(400).json(result);
  }

  return res.json(result);
});

// OIDC Public Config
router.get('/oidc/config', (_req, res) => {
  return res.json(getOidcPublicConfig());
});

// OIDC Login Redirect
router.get('/oidc/login', async (req, res) => {
  if (!isOidcConfigured()) {
    return res.status(404).json({ error: 'OIDC SSO is not configured' });
  }
  try {
    const url = await buildAuthorizeUrl(req);
    return res.redirect(url);
  } catch (err) {
    logger.error({ error: err.message }, 'Failed to initiate OIDC login');
    return res.redirect('/login?oidc_error=oidc_discovery_failed');
  }
});

// OIDC Callback
router.get('/oidc/callback', async (req, res) => {
  if (!isOidcConfigured()) {
    return res.status(404).json({ error: 'OIDC SSO is not configured' });
  }
  try {
    const result = await handleOidcCallback(req);
    if (!result.ok) {
      logger.warn({ error: result.error }, 'OIDC login rejected');
      return res.redirect(`/login?oidc_error=${encodeURIComponent(result.error)}`);
    }
    const token = createOidcSessionToken(result);
    const isHttps =
      req.secure ||
      String(req.headers['x-forwarded-proto'] || '')
        .split(',')[0]
        .trim() === 'https';
    res.cookie('wa_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 24 * 60 * 60 * 1000,
    });
    logger.info(
      { email: result.email, role: result.isSuperAdmin ? 'superadmin' : 'user' },
      'OIDC login succeeded'
    );
    return res.redirect('/');
  } catch (err) {
    logger.error({ error: err.message }, 'OIDC callback error');
    return res.redirect('/login?oidc_error=oidc_callback_error');
  }
});

// Logout
router.post('/logout', (req, res) => {
  const token = getSessionTokenFromReq(req);
  if (token) {
    destroySessionToken(token);
  }
  res.clearCookie('wa_session', { path: '/' });
  return res.json({ success: true, message: 'Erfolgreich abgemeldet.' });
});

// Get Current User / Role Info
router.get('/me', (req, res) => {
  return res.json({
    user: req.userRole || { role: 'unauthenticated' },
  });
});

// Manage RBAC Config (Super Admin Only)
router.get('/rbac/config', (req, res) => {
  if (!req.userRole?.isSuperAdmin) {
    return res
      .status(403)
      .json({ error: 'Forbidden', message: 'Super Admin Rechte erforderlich.' });
  }
  return res.json(loadRbacConfig());
});

router.post('/rbac/config', (req, res) => {
  if (!req.userRole?.isSuperAdmin) {
    return res
      .status(403)
      .json({ error: 'Forbidden', message: 'Super Admin Rechte erforderlich.' });
  }
  const updated = saveRbacConfig(req.body);
  return res.json({ success: true, config: updated });
});

export default router;
