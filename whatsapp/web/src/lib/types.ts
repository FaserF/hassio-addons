export type TabId = "dashboard" | "chats" | "moderation" | "telegram";

export interface SessionInfo {
  id: string;
  connected: boolean;
}

export interface DashboardData {
  sessionId: string;
  isConnected: boolean;
  isConnecting: boolean;
  currentQR?: string | null;
  disconnectReason?: string | null;
  passkeyDetected?: boolean;
  stats: {
    sent?: number;
    received?: number;
    failed?: number;
    sentTotal?: number;
    receivedTotal?: number;
    failedTotal?: number;
    reconnects?: number;
  };
  connectionLogs?: Array<{ timestamp: string; type: string; msg: string }>;
  webhookEnabled?: boolean;
  webhookUrl?: string;
  deviceInfo?: {
    name?: string | null;
    number?: string | null;
    status?: string | null;
  } | null;
  sessionList: SessionInfo[];
  nodeVersion?: string;
  alpineVersion?: string;
  addonVersion?: string;
  integrationVersion?: string;
  baileysVersion?: string;
  baileysChannel?: string;
  expressVersion?: string;
  addonSlug?: string;
  isStandalone?: boolean;
  uptimeSeconds?: number;
  latestAddonVersion?: string;
  addonChangelog?: string;
  addonReleaseUrl?: string;
  latestIntegrationVersion?: string;
  integrationChangelog?: string;
  integrationReleaseUrl?: string;
}

export interface AutoResponderConfig {
  enabled: boolean;
  startTime?: string;
  endTime?: string;
  directOnly: boolean;
  oncePerContact: boolean;
  message: string;
}

export interface ChatThread {
  jid: string;
  name: string;
  lastMessage?: string;
  lastTimestamp?: number;
  unreadCount?: number;
  isGroup?: boolean;
}

export interface ChatMsg {
  id: string;
  fromMe: boolean;
  sender?: string;
  text: string;
  timestamp: number;
  type?: string;
}

export interface LogEntry {
  timestamp: string;
  type: string;
  msg: string;
}
