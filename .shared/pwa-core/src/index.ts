export {
  OfflineMutationQueue,
  type FlushResult,
  type MutationExecutor,
  type OfflineQueueOptions,
  type QueuedMutation,
} from "./offline-queue";
export {
  NetworkSupervisor,
  type ConnectivityState,
  type NetworkSupervisorOptions,
  type NetworkSupervisorSnapshot,
} from "./network-supervisor";
export {
  FaserfPerformanceEngine,
  PERF_STORAGE_KEY,
  type PerformanceEngineOptions,
  type PerformancePreference,
} from "./performance-engine";
export { resetStatusFavicon, updateStatusFavicon } from "./favicon-status";
export {
  BG_DARK,
  BG_LIGHT,
  ECO_ACCENTS,
  faserfPwaColors,
  oklchToHex,
  type FaserfEco,
  type FaserfPwaColors,
  type Oklch,
} from "./pwa-colors";
export {
  DEFAULT_DENY_SEGMENTS,
  PWA_ICON_FILES,
  buildDenylist,
  createFaserfPwaConfig,
  faserfManifestIcons,
  faserfPwa,
  joinBase,
  type FaserfPwaConfig,
  type FaserfPwaOptions,
  type FaserfPwaPresetOptions,
  type ManifestIcon,
  type ManifestScreenshot,
  type ManifestShortcut,
} from "./vite-pwa-preset";
export {
  SW_NEED_REFRESH_EVENT,
  SW_OFFLINE_READY_EVENT,
  SW_SKIP_WAITING_MESSAGE,
  registerFaserfSW,
  type FaserfSwEventDetail,
  type FaserfSwHandle,
  type FaserfSwNeedRefreshDetail,
  type RegisterFaserfSwOptions,
} from "./register-sw";
export {
  pwaHeadTags,
  renderPwaHeadHtml,
  type PwaHeadOptions,
  type PwaHeadTag,
} from "./pwa-head";
export {
  handleNotificationClickEvent,
  handlePushEvent,
  installFaserfWebPushSw,
  parsePushNotificationEnvelope,
  resolveSwScopeUrl,
  type ChecklistItem,
  type LiveCardSpec,
  type NotificationClickEventLike,
  type NotificationEnvelope,
  type NotifyAction,
  type NotifyTriageTier,
  type PushEventLike,
  type SwClientLike,
  type SwLike,
  type WebPushSwOptions,
} from "./web-push-sw";
export {
  LiveSyncNotificationStore,
  subscribeFaserfWebPush,
  urlBase64ToUint8Array,
  type LiveSyncConnectionState,
  type LiveSyncNotificationSnapshot,
  type LiveSyncStoreOptions,
  type VapidSubscribeOptions,
} from "./push-client";
export {
  resolveUnifiedMediaRoute,
  syncMediaSessionMetadata,
  type MediaSessionHandlers,
  type MediaSessionMetadataSpec,
  type UnifiedMediaAppId,
  type UnifiedMediaRouteResolution,
} from "./media-session-bridge";
export {
  ALL_CAPABILITY_IDS,
  PermissionsManager,
  inspectCapability,
  type CapabilityId,
  type CapabilityState,
  type CapabilityStatus,
  type PermissionsSnapshot,
} from "./permissions-hub";
export {
  WakeLockManager,
  canNativeShare,
  clearAppBadgeCount,
  observeLaunchQueueFiles,
  observeWindowControlsOverlay,
  openDocumentPiP,
  parseIncomingShareParams,
  readWindowControlsOverlayState,
  setAppBadgeCount,
  sharePayload,
  toggleFullscreen,
  toggleVideoPiP,
  vibrateHaptic,
  type IncomingSharePayload,
  type WindowControlsOverlayState,
} from "./native-web-apis";
export {
  authenticatePasskey,
  base64UrlToBuffer,
  bufferToBase64Url,
  isPasskeySupported,
  isPlatformAuthenticatorAvailable,
  registerPasskey,
  type PasskeyAssertionResult,
  type PasskeyRegistrationResult,
} from "./webauthn-client";
export {
  clearAllCaches,
  forceSwUpdate,
  getStorageEstimate,
  inspectCaches,
  inspectServiceWorkers,
  type CacheBucketInfo,
  type StorageQuotaInfo,
  type SwRegistrationInfo,
} from "./sw-diagnostics";
export {
  ShortcutRegistry,
  formatShortcutKeycaps,
  isEditableTarget,
  matchesShortcutEvent,
  type ShortcutDefinition,
} from "./shortcuts-registry";
export {
  handleBackgroundSyncEvent,
} from "./web-push-sw";
export type {
  ManifestFileHandler,
  ManifestProtocolHandler,
  ManifestShareTarget,
} from "./vite-pwa-preset";
export {
  ALL_SUBAPP_SPECS,
  PLUGIN_SUBAPP_APPS,
  VIRTUAL_SUBAPP_APPS,
  findSubAppById,
  findSubAppBySlug,
  type VirtualSubAppCategory,
  type VirtualSubAppNotificationSpec,
  type VirtualSubAppShortcutSpec,
  type VirtualSubAppSpec,
} from "./subapp-catalog";
export {
  buildSubAppOriginUrl,
  listConfiguredSubAppLinks,
  resolveSubAppContext,
  type InjectedSubAppGlobal,
  type ResolveSubAppOptions,
  type ResolvedSubAppContext,
} from "./subdomain-resolver";
export {
  buildSubAppManifest,
  type BuildSubAppManifestOptions,
  type SubAppWebManifest,
} from "./subapp-manifest";
