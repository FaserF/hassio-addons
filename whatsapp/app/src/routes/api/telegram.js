import { registerTelegramConfigRoutes } from './telegram/config_routes.js';
import { registerTelegramMappingRoutes } from './telegram/mapping_routes.js';
import { registerTelegramTestRoutes } from './telegram/test_routes.js';

export function registerTelegramRoutes(app) {
  registerTelegramConfigRoutes(app);
  registerTelegramMappingRoutes(app);
  registerTelegramTestRoutes(app);
}
