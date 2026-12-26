#!/usr/bin/env bashio
# Patch Planka HTTP middleware, dynamic Ingress index controller, and CSRF settings.

# 4. Patch Planka HTTP middleware to be Ingress-aware
if [ -f config/http.js ]; then
    bashio::log.info "Patching Planka HTTP middleware for robust Ingress routing..."
    cat << 'EOF' > config/http.js
const serveStatic = require('serve-static');
const sails = require('sails');

module.exports.http = {
  trustProxy: true,
  middleware: {
    poweredBy: false,

    www(req, res, next) {
      // Prioritize X-Ingress-Path header followed by URL detection
      const ingressHeader = req.headers['x-ingress-path'];
      if (ingressHeader) {
        req.url = req.url.replace(/^\/api\/hassio_ingress\/[^\/]+\/?/, '/');
      } else if (req.url.startsWith('/api/hassio_ingress/')) {
        req.url = req.url.replace(/^\/api\/hassio_ingress\/[^\/]+\/?/, '/');
      }

      const absolutePublicDir = '/opt/planka/public';
      const middleware = serveStatic(absolutePublicDir, {
        maxAge: sails.config.http.cache,
        immutable: req.url.startsWith('/assets/'),
      });

      return middleware(req, res, next);
    },
  },
};
EOF
fi

# 5. Patch Planka to support Ingress dynamically in the UI
if [ -f api/controllers/index.js ]; then
    bashio::log.info "Patching Planka for smart dynamic Ingress support..."
    cat << 'EOF' > api/controllers/index.js
module.exports = {
  exits: {
    success: {
      responseType: 'view',
      viewTemplatePath: 'index',
    },
  },
  fn() {
    // Detect Ingress based on header or URL
    const ingressHeader = this.req.headers['x-ingress-path'];
    if (ingressHeader) {
        return { basePath: ingressHeader.replace(/\/$/, '') };
    }

    const originalUrl = this.req.originalUrl || '';
    const match = originalUrl.match(/^\/api\/hassio_ingress\/[^\/]+/);
    const basePath = match ? match[0] : '';

    return {
      basePath: basePath,
    };
  },
};
EOF
fi

# 6. Disable CSRF to allow proxy-based logins
if [ -f config/security.js ]; then
    sed -i "s/\/\/ csrf: false,/csrf: false,/g" config/security.js
    sed -i "s/csrf: true,/csrf: false,/g" config/security.js
fi
