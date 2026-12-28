export { AboutModal, type AboutModalProps, type ProjectStats } from "./AboutModal";
export {
  createMockFetch,
  installDemoFetchInterceptor,
  type DemoHttpFixture,
  type MockFetchController,
  type MockRouteResponse,
} from "./mock-fetch";
export { AddonShell, type AddonShellProps } from "./AddonShell";
export { ChangelogModal, type ChangelogEntry, type ChangelogModalProps } from "./ChangelogModal";
export {
  ChatStream,
  CopyTextButton,
  type AddonChatMessage,
  type ChatActionItem,
  type ChatStreamProps,
} from "./ChatStream";
export {
  ThreadChatWorkspace,
  formatRoleBadge,
  type ThreadChatSsePayload,
  type ThreadChatWorkspaceProps,
  type ThreadSummary,
} from "./ThreadChatWorkspace";
export { CopyableCell, type CopyableCellProps } from "./CopyableCell";
export { EqualizerBars, type EqualizerBarsProps } from "./EqualizerBars";
export { FaserfFooter, type FaserfFooterProps } from "./FaserfFooter";
export { FloatingDock, type DockTabItem, type FloatingDockProps } from "./FloatingDock";
export { GlassCard, type GlassCardProps } from "./GlassCard";
export {
  computeNextScrollChromeStage,
  useAsyncView,
  useNetworkResilience,
  useOptimisticState,
  usePerformanceEngine,
  useScrollChrome,
  useSilentPolling,
  useTableScrollIndicators,
  useUrlState,
  type ScrollChromeStage,
  type ScrollChromeTransitionInput,
  type ScrollChromeTransitionResult,
  type UseAsyncViewOptions,
  type UseAsyncViewResult,
  type UseNetworkResilienceOptions,
  type UseScrollChromeOptions,
  type UseSilentPollingOptions,
} from "./hooks";
export { HorizontalShelf, type HorizontalShelfProps } from "./HorizontalShelf";
export { InfoTooltip, type InfoTooltipProps } from "./InfoTooltip";
export {
  KeyboardShortcutsModal,
  type KeyboardShortcutsModalProps,
  type ShortcutItem,
} from "./KeyboardShortcutsModal";
export { LangDropdown, type LangDropdownProps, type LangOption } from "./LangDropdown";
export { ModalSheet, type ModalSheetProps } from "./ModalSheet";
export { NonLinearLoader, type NonLinearLoaderProps } from "./NonLinearLoader";
export { OfflineStatusBanner, type OfflineStatusBannerProps } from "./OfflineStatusBanner";
export { OpenIssuesList, type AddonGitHubIssue, type OpenIssuesListProps } from "./OpenIssuesList";
export { ArtworkCard, type ArtworkCardProps } from "./ArtworkCard";
export { FloatingMiniPlayer, type FloatingMiniPlayerProps } from "./FloatingMiniPlayer";
export { ImmersivePlayerSheet, type ImmersivePlayerSheetProps } from "./ImmersivePlayerSheet";
export { LiquidMeshBackdrop, type LiquidMeshBackdropProps } from "./LiquidMeshBackdrop";
export {
  MediaVisualModeToggle,
  type MediaVisualMode,
  type MediaVisualModeOption,
  type MediaVisualModeToggleProps,
} from "./MediaVisualModeToggle";
export {
  WaveformSeekbar,
  formatWaveformTime,
  generateWaveformBars,
  type WaveformSeekbarProps,
  type WaveformSkipSegment,
} from "./WaveformSeekbar";
export {
  MediaStageHero,
  type MediaStageHeroBadge,
  type MediaStageHeroProps,
} from "./MediaStageHero";
export {
  ProOsdHeader,
  ProSplitTrackPopover,
  computeEndsAtLabel,
  type ProOsdHeaderProps,
  type ProOsdTrackOption,
  type ProSplitTrackPopoverProps,
} from "./ProVideoOsd";
export {
  RoutineStepCard,
  type RoutineStepCardProps,
  type RoutineStepRole,
} from "./RoutineStepCard";
export {
  ResponsiveAppShell,
  type ResponsiveAppShellProps,
  type SidebarNavGroup,
  type SidebarNavItem,
} from "./ResponsiveAppShell";
export {
  SchemaSettingsForm,
  type SchemaChoice,
  type SchemaField,
  type SchemaSettingsFormProps,
} from "./SchemaSettingsForm";
export {
  SettingColorPicker,
  SettingPriorityList,
  SettingRow,
  SettingSelect,
  SettingSlider,
  SettingsSection,
  SettingToggle,
  type SettingColorPickerProps,
  type SettingPriorityItem,
  type SettingPriorityListProps,
  type SettingRowProps,
  type SettingSelectProps,
  type SettingSliderProps,
  type SettingsSectionProps,
  type SettingToggleProps,
} from "./SettingsPanel";
export { SkeletonBlock, type SkeletonBlockProps } from "./SkeletonBlock";
export {
  ADDON_ACCENT_STORAGE_KEY,
  ADDON_OLED_STORAGE_KEY,
  ADDON_THEME_STORAGE_KEY,
  FASERF_BRAND_ATTR,
  FASERF_ECO_ATTR,
  FASERF_OLED_STORAGE_KEY,
  FASERF_THEME_STORAGE_KEY,
  migrateLegacyThemeKey,
  useFaserfTheme,
  useThemeBridge,
  type AddonThemeMode,
  type FaserfAccentPreset,
  type FaserfBrand,
  type FaserfEco,
  type FaserfResolvedTheme,
  type FaserfThemePreference,
  type UseThemeBridgeOptions,
} from "./theme";
export {
  AsyncView,
  Card,
  ConnectorStatusBadge,
  CoreToast,
  DataTable,
  EmptyState,
  ErrorState,
  PeerOnboardingCard,
  Skeleton,
  Stat,
  StatusBanner,
  ThemeSwitch,
  useSubmitGuard,
  type AsyncViewProps,
  type CardProps,
  type ConnectorStatusBadgeProps,
  type CoreToastProps,
  type DataTableProps,
  type EmptyStateProps,
  type ErrorStateProps,
  type PeerOnboardingCardProps,
  type SkeletonProps,
  type StatProps,
  type StatusBannerProps,
  type ThemeSwitchProps,
} from "./UiCoreWrappers";
export {
  attachFormValidation,
  createSubmitGuard,
  type ConnectorStatus,
  type DiscoveredPeer,
  type SubmitGuard,
} from "@faserf/ui-core";
export {
  FASERF_MISSING,
  errorMessage,
  fmtBytes,
  fmtCurrency,
  fmtDate,
  fmtDateTime,
  fmtDuration,
  fmtNumber,
  fmtPercent,
  fmtRelative,
  fmtValue,
  isAsyncViewState,
  isMissing,
  matchAsyncView,
  resolveAsyncViewState,
  resolveLocale,
  type AsyncViewHandlers,
  type AsyncViewInput,
  type AsyncViewState,
  type AsyncViewStatus,
  type FaserfBytesOptions,
  type FaserfDateFormatOptions,
  type FaserfDateInput,
  type FaserfDurationOptions,
  type FaserfFormatBase,
  type FaserfLocaleSource,
  type FaserfNumberFormatOptions,
  type FaserfRelativeOptions,
} from "@faserf/ui-core";
export { BentoKpiCard, type BentoKpiCardProps } from "./BentoKpiCard";
export { encodeQrMatrix } from "./QrMatrix";
export { QrCodeSvg, type QrCodeSvgProps } from "./QrCodeSvg";
export {
  DeviceAuthDialog,
  ModalDialog,
  type DeviceAuthDialogProps,
  type ModalDialogProps,
} from "./DeviceAuthDialog";
export { QrJoinStageCard, type QrJoinSeat, type QrJoinStageCardProps } from "./QrJoinStageCard";
export { SmartAndroidJoinBanner, isAndroidUserAgent, type SmartAndroidJoinBannerProps } from "./SmartAndroidJoinBanner";
export { CouchGuestControllerShell, triggerCouchHaptic, type CouchControllerRole, type CouchGuestControllerShellProps } from "./CouchGuestControllerShell";
export { PlayGamesPillToast, type PillToastKind, type PlayGamesPillToastProps } from "./PlayGamesPillToast";
export {
  AreaTimeChart,
  BarComparisonChart,
  DonutAllocationChart,
  Sparkline,
  type AreaTimeChartProps,
  type BarComparisonChartProps,
  type DonutAllocationChartProps,
  type SparklineProps,
} from "./Charts";
export { CommandPalette, type AddonCommandItem, type CommandPaletteProps } from "./CommandPalette";
export { ConfirmModal, type ConfirmModalProps } from "./ConfirmModal";
export { ErrorBoundary, type ErrorBoundaryProps } from "./ErrorBoundary";
export {
  IssueReporterModal,
  redactReportText,
  type IssueReporterModalProps,
} from "./IssueReporterModal";
export {
  LogViewer,
  type AddonLogEntry,
  type AddonLogLevel,
  type LogViewerProps,
} from "./LogViewer";
export { MeshBackdrop, type MeshBackdropProps } from "./MeshBackdrop";
export { PrivacyValue, type PrivacyValueProps } from "./PrivacyValue";
export { SecretTokenField, type SecretTokenFieldProps } from "./SecretTokenField";
export {
  SsoLoginScreen,
  type SsoLoginScreenProps,
  type SsoProviderOption,
} from "./SsoLoginScreen";
export { ToastBar, type ToastBarProps } from "./ToastBar";
export { TreeExplorer, type TreeExplorerProps, type TreeNode } from "./TreeExplorer";
export { TvShell, type TvNavItem } from "./TvShell";
export { UnsavedChangesBanner, type UnsavedChangesBannerProps } from "./UnsavedChangesBanner";
export { UpdateBanner, type PendingUpdateItem, type UpdateBannerProps } from "./UpdateBanner";
export { UpdateSettings, type UpdateSettingsProps } from "./UpdateSettings";
export {
  useOidcAutoSso,
  type UseOidcAutoSsoOptions,
  type UseOidcAutoSsoResult,
} from "./useOidcAutoSso";
export { useUpdate } from "./useUpdate";
export { initTelegramMiniAppChrome, usePwaInstall } from "./usePwaInstall";
