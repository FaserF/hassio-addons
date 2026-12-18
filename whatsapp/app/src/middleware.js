import { rateLimit } from 'express-rate-limit';
import { logger } from './logger.js';
import {
  UI_AUTH_PASSWORD,
  UI_AUTH_PASSWORD_ENABLED,
  API_TOKEN,
  OIDC_FORCE_SSO,
} from './config.js';
import { isOidcConfigured } from './oidc.js';
import { getSession, addLog } from './session.js';
import { SYSTEM_STATE, saveSystemState } from './state.js';

import { determineUserRole, isPrivateIP } from './rbac.js';

export const rbacMiddleware = (req, res, next) => {
  const userRole = determineUserRole(req);
  req.userRole = userRole;
  next();
};

export const ipFilterMiddleware = (req, res, next) => {
  const userRole = req.userRole || determineUserRole(req);
  req.userRole = userRole;

  // Always allow Ingress
  if (userRole.isIngress) return next();

  // If UI Auth password or OIDC is configured, allow request to proceed to auth middleware
  if ((UI_AUTH_PASSWORD_ENABLED && UI_AUTH_PASSWORD) || isOidcConfigured()) return next();

  // Local private IP is allowed auto superadmin when no password set
  if (userRole.authMethod === 'local_trusted') return next();

  // If user has valid 2FA session token, allow
  if (userRole.role !== 'unauthenticated') return next();

  let ip = req.ip || req.socket?.remoteAddress;
  if (ip.startsWith('::ffff:')) ip = ip.substr(7);

  addLog(
    getSession('default'),
    `Blocked external access attempt from ${ip} (Unauthenticated)`,
    'warning'
  );
  logger.warn(
    { ip, headers: req.headers },
    '[SECURITY] Blocked external unauthenticated access attempt'
  );

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(401).json({ error: 'Unauthorized', redirect: '/login' });
  }
  return res.redirect('/login');
};

export const authMiddleware = (req, res, next) => {
  const providedToken = req.header('X-Auth-Token') || req.query?.token;

  if (!providedToken) {
    logger.warn({ ip: req.ip, path: req.originalUrl }, '[AUTH] Missing X-Auth-Token in request');
    return res.status(401).json({ error: 'Unauthorized', detail: 'Missing X-Auth-Token' });
  }

  if (providedToken !== API_TOKEN) {
    logger.warn(
      {
        ip: req.ip,
        path: req.originalUrl,
        match: false,
        tokenPrefix: providedToken.substring(0, 4) + '...',
      },
      '[AUTH] Token mismatch. The provided token does not match the current API_TOKEN. Check addon logs for the current token.'
    );
    return res.status(401).json({ error: 'Unauthorized', detail: 'Invalid X-Auth-Token' });
  }

  // Valid token provided - update "Active Interest" for discovery logic
  SYSTEM_STATE.last_integration_online = Date.now();
  saveSystemState();

  next();
};

export const anyAuthMiddleware = (req, res, next) => {
  const providedToken = req.header('X-Auth-Token') || req.query?.token;
  if (providedToken) {
    if (providedToken === API_TOKEN) {
      SYSTEM_STATE.last_integration_online = Date.now();
      saveSystemState();
      return next();
    }
    return res.status(401).json({ error: 'Unauthorized', detail: 'Invalid X-Auth-Token' });
  }

  return uiAuthMiddleware(req, res, next);
};

export const uiAuthMiddleware = (req, res, next) => {
  const userRole = req.userRole || determineUserRole(req);
  req.userRole = userRole;

  // Skip auth checks for Ingress
  if (userRole.isIngress) return next();

  // Local private IP without password -> trusted superadmin
  if (userRole.authMethod === 'local_trusted') return next();

  // Active 2FA session -> allowed
  if (userRole.role !== 'unauthenticated') return next();

  // Basic auth check if password mode is enabled and password is configured
  if (UI_AUTH_PASSWORD_ENABLED && UI_AUTH_PASSWORD) {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      let user = '';
      let pass = '';
      try {
        const auth = Buffer.from(authHeader.split(' ')[1] || '', 'base64')
          .toString()
          .split(':');
        user = auth[0] || '';
        pass = auth[1] || '';
      } catch (err) {}

      if (user === 'admin' && pass === UI_AUTH_PASSWORD) {
        req.userRole = {
          role: 'superadmin',
          isSuperAdmin: true,
          isIngress: false,
          authMethod: 'basic_auth',
          phone: null,
        };
        return next();
      }
    }
  }

  // Not authenticated -> Force OIDC SSO if enabled, else WhatsApp Login UI page or 401
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(401).json({ error: 'Unauthorized', redirect: '/login' });
  }
  if (isOidcConfigured() && OIDC_FORCE_SSO && !req.query?.local && !req.query?.oidc_error) {
    return res.redirect('/api/auth/oidc/login');
  }
  return res.redirect('/login');
};

export const ingressPrefixMiddleware = (req, res, next) => {
  if (req.url.startsWith('//')) req.url = req.url.replace(/\/+/g, '/');

  const ingressPath = req.headers['x-forwarded-prefix'] || req.headers['x-ingress-path'];
  if (ingressPath) {
    const cleanPrefix = ingressPath.replace(/\/$/, '');
    if (req.url.startsWith(cleanPrefix)) {
      req.url = req.url.substring(cleanPrefix.length);
      if (!req.url.startsWith('/')) req.url = '/' + req.url;
    }
    req.url = req.url.replace(/\/+/g, '/');
  } else {
    req.url = req.url.replace(/\/+/g, '/');
  }
  next();
};

export const httpLoggerMiddleware = (req, res, next) => {
  const start = Date.now();
  const { method, url } = req;
  const ip = req.ip || req.socket?.remoteAddress;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    if (statusCode >= 500) {
      logger.warn(
        { method, url, statusCode, duration, ip },
        `🌐 HTTP ${method} ${url} ${statusCode} (${duration}ms)`
      );
    } else {
      logger.debug(
        { method, url, statusCode, duration, ip },
        `🌐 HTTP ${method} ${url} ${statusCode} (${duration}ms)`
      );
    }
  });

  next();
};

export const uiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // Increased buffer for dashboard polling and multiple tabs
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    isPrivateIP(req.ip || req.socket?.remoteAddress) ||
    Boolean(
      API_TOKEN && (req.header('X-Auth-Token') === API_TOKEN || req.query?.token === API_TOKEN)
    ),
  validate: { trustProxy: false },
});

export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 300, // Increased for frequent HA updates and media bursts
  message: 'Too many API requests from this IP, please try again after a minute',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    isPrivateIP(req.ip || req.socket?.remoteAddress) ||
    Boolean(
      API_TOKEN && (req.header('X-Auth-Token') === API_TOKEN || req.query?.token === API_TOKEN)
    ),
  validate: { trustProxy: false },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // Strict limit against brute force OTP attempts
  message: {
    success: false,
    error: 'rate_limited',
    message: 'Too many authentication attempts. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
});
