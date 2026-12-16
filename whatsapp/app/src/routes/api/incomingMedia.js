import path from 'node:path';
import { MEDIA_DIR } from '../../config.js';
import { logger } from '../../logger.js';
import { authMiddleware } from '../../middleware.js';
import { expireTemporary, isTemporary, removeTemporary } from '../../whatsapp/incomingMedia.js';
import { asyncHandler } from './helpers.js';

export function registerIncomingMedia(app) {
  // Temporary files are for local processors. Do not expose them via express.static.
  app.get('/media/:filename', (req, res, next) => {
    if (!isTemporary(req.params.filename)) return next();
    return authMiddleware(req, res, () =>
      res.set('Cache-Control', 'no-store').sendFile(req.params.filename, {
        root: path.resolve(MEDIA_DIR, '.incoming'),
        cacheControl: false,
      })
    );
  });
  app.delete(
    '/api/incoming-media/:filename',
    authMiddleware,
    asyncHandler(async (req, res) => {
      const valid = await removeTemporary(MEDIA_DIR, req.params.filename);
      res.sendStatus(valid ? 204 : 400);
    })
  );
  const sweep = () =>
    expireTemporary(MEDIA_DIR).catch((err) =>
      logger.warn({ err }, 'Failed to clean up temporary WhatsApp media')
    );
  sweep();
  setInterval(sweep, 60000).unref();
}
