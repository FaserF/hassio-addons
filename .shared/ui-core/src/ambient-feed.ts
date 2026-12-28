/**
 * Unified Ambient Surface Feed, Living-Room Privacy Redaction, and Adaptive 1-to-2
 * Spotlight selector mirroring `de.faserf.notify.feed.UnifiedSurfaceFeedEngine`.
 */

export type AmbientTriageTier = "silent" | "ambient" | "normal" | "digest" | "urgent" | "critical";
export type AmbientSurfaceKind =
  | "notification"
  | "live_appliance"
  | "camera_alert"
  | "weather_warning"
  | "ai_briefing"
  | "commute"
  | "calendar"
  | "media_pick"
  | "news"
  | "fleet_critical";

export interface AmbientLiveCardSpec {
  progress?: number | null;
  eta_text?: string;
  status_text?: string;
}

export interface AmbientSurfaceItem {
  id: string;
  kind: AmbientSurfaceKind;
  triage_tier: AmbientTriageTier;
  badge: string;
  icon: string;
  title: string;
  subtitle?: string;
  accent_hex?: string;
  qr_url?: string;
  qr_caption?: string;
  image_url?: string;
  camera_entity_id?: string;
  live_card?: AmbientLiveCardSpec | null;
  created_at_ms?: number;
  dwell_multiplier?: number;
  topic?: string;
  occurrence_count?: number;
  privacy_redacted_summary?: string;
}

export interface AmbientSourceToggles {
  show_notifications?: boolean;
  show_ai_briefing?: boolean;
  show_appliances?: boolean;
  show_transit?: boolean;
  show_calendar?: boolean;
  show_news?: boolean;
  show_media_picks?: boolean;
  show_fleet_pill?: boolean;
  living_room_chat_privacy?: boolean;
}

export interface AmbientStageSelection {
  primary_card: AmbientSurfaceItem | null;
  secondary_card: AmbientSurfaceItem | null;
  rotating_items: AmbientSurfaceItem[];
  all_items: AmbientSurfaceItem[];
  status_pills: string[];
  has_pinned_alert: boolean;
}

export const MAX_AMBIENT_STATUS_PILLS = 3;
const COMMUTE_HOURS = new Set([6, 7, 8, 9, 16, 17, 18, 19]);
const PINNABLE_KINDS = new Set<AmbientSurfaceKind>([
  "camera_alert",
  "live_appliance",
  "weather_warning",
  "fleet_critical",
]);

export function redactChatForSharedScreen(
  item: AmbientSurfaceItem,
  livingRoomPrivacy = true,
): AmbientSurfaceItem {
  if (!livingRoomPrivacy) return item;
  const topic = (item.topic ?? "").toLowerCase();
  const isChat = topic === "comms" || topic === "messaging" || topic === "chat" || item.badge.toLowerCase().includes("chat");
  if (!isChat) return item;
  const count = Math.max(1, item.occurrence_count ?? 1);
  const safeSub = item.privacy_redacted_summary?.trim() || (count === 1 ? "1 new message" : `${count} new messages`);
  return { ...item, subtitle: safeSub };
}

export function isPinnableAmbientItem(item: AmbientSurfaceItem): boolean {
  if (item.triage_tier === "urgent" || item.triage_tier === "critical") return true;
  return PINNABLE_KINDS.has(item.kind) && item.triage_tier !== "silent";
}

export function computeAmbientDwellMs(baseIntervalSec: number, item?: AmbientSurfaceItem | null): number {
  const base = Math.max(5, Math.min(300, baseIntervalSec)) * 1000;
  const mult = item && isPinnableAmbientItem(item) ? 2 : 1;
  return base * mult;
}

function scoreAmbientItem(item: AmbientSurfaceItem, nowMs: number, localHour: number): number {
  let score =
    item.triage_tier === "critical" ? 100 :
    item.triage_tier === "urgent" ? 85 :
    item.triage_tier === "normal" ? 55 :
    item.triage_tier === "ambient" || item.triage_tier === "digest" ? 35 : 15;
  switch (item.kind) {
    case "camera_alert": score += 40; break;
    case "fleet_critical": score += 35; break;
    case "weather_warning": score += 30; break;
    case "live_appliance": score += 28; break;
    case "commute": score += COMMUTE_HOURS.has(localHour) ? 25 : 6; break;
    case "calendar": score += 14; break;
    case "ai_briefing": score += 12; break;
    case "media_pick": score += 8; break;
    case "news": score += 4; break;
    default: score += 10; break;
  }
  if (item.created_at_ms && (item.kind === "news" || item.kind === "ai_briefing" || item.kind === "media_pick" || item.kind === "notification")) {
    const ageHours = Math.max(0, (nowMs - item.created_at_ms) / 3_600_000);
    score -= Math.min(22, ageHours * 1.8);
  }
  return score;
}

function isKindEnabled(item: AmbientSurfaceItem, toggles: AmbientSourceToggles): boolean {
  switch (item.kind) {
    case "notification":
    case "camera_alert": return toggles.show_notifications ?? true;
    case "live_appliance": return toggles.show_appliances ?? true;
    case "ai_briefing": return toggles.show_ai_briefing ?? true;
    case "commute": return toggles.show_transit ?? true;
    case "calendar": return toggles.show_calendar ?? true;
    case "news": return toggles.show_news ?? true;
    case "media_pick": return toggles.show_media_picks ?? true;
    case "weather_warning": return true;
    case "fleet_critical": return item.triage_tier === "critical";
  }
}

export function selectAmbientSpotlightStage(params: {
  items: AmbientSurfaceItem[];
  statusPills?: string[];
  fleetPill?: string;
  toggles?: AmbientSourceToggles;
  rotationIndex?: number;
  nowMs?: number;
  localHour?: number;
}): AmbientStageSelection {
  const toggles = params.toggles ?? {};
  const nowMs = params.nowMs ?? Date.now();
  const localHour = params.localHour ?? new Date(nowMs).getHours();
  const privacy = toggles.living_room_chat_privacy ?? true;
  const seen = new Set<string>();

  const ranked = params.items
    .map((item) => redactChatForSharedScreen(item, privacy))
    .filter((item) => Boolean(item.title?.trim()) && isKindEnabled(item, toggles))
    .filter((item) => {
      const key = `${item.kind}:${item.title.trim().toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((item) => ({
      item: { ...item, dwell_multiplier: isPinnableAmbientItem(item) ? 2 : 1 },
      score: scoreAmbientItem(item, nowMs, localHour),
    }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  const pinned = ranked.find((item) => isPinnableAmbientItem(item)) ?? null;
  const rotating = pinned ? ranked.filter((item) => item.id !== pinned.id) : ranked;
  const safeIdx = rotating.length > 0 ? ((params.rotationIndex ?? 0) % rotating.length + rotating.length) % rotating.length : 0;
  const primary = pinned ?? rotating[safeIdx] ?? null;
  const secondary = pinned && rotating.length > 0 ? rotating[safeIdx] : null;

  const pills: string[] = [];
  for (const p of params.statusPills ?? []) {
    const clean = p.trim();
    if (clean && !pills.includes(clean)) pills.push(clean);
  }
  const fp = (params.fleetPill ?? "").trim();
  if ((toggles.show_fleet_pill ?? true) && fp && !pills.includes(fp)) pills.push(fp);

  return {
    primary_card: primary,
    secondary_card: secondary,
    rotating_items: rotating,
    all_items: ranked,
    status_pills: pills.slice(0, MAX_AMBIENT_STATUS_PILLS),
    has_pinned_alert: Boolean(pinned),
  };
}
