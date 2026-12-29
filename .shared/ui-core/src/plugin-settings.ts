/**
 * Plugin settings mount contract & policy enforcement aligned with
 * `plugin-settings-v1.schema.json`.
 */
import type { SettingsTopPillarSpec, UnifiedSettingsGroupId } from "./settings-pillars";

export type PluginSettingsMountMode = "group_section" | "module_card" | "inline_entry";

export type PluginSettingsEntryKind =
  | "toggle"
  | "single_choice"
  | "slider"
  | "text_input"
  | "secret_input"
  | "list_input"
  | "action"
  | "status_pill";

export interface PluginSettingsChoiceOption {
  value: string;
  label: string;
}

export interface PluginSettingsPlacement {
  targetGroup: UnifiedSettingsGroupId;
  mountMode?: PluginSettingsMountMode;
  order?: number;
  sectionTitle?: string;
  iconKey?: string;
}

export interface PluginSettingsEntry {
  id: string;
  kind: PluginSettingsEntryKind;
  label: string;
  description?: string;
  value?: unknown;
  defaultValue?: unknown;
  options?: readonly PluginSettingsChoiceOption[];
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
  secret?: boolean;
  actionId?: string;
  statusTone?: "ok" | "warn" | "err" | "muted";
}

export interface PluginSettingsContribution {
  slug: string;
  displayName?: string;
  version?: string;
  isCommunityPlugin?: boolean;
  placement: PluginSettingsPlacement;
  entries: readonly PluginSettingsEntry[];
}

export interface PluginMountPolicyResult {
  allowed: boolean;
  targetGroup: UnifiedSettingsGroupId;
  originalGroup: UnifiedSettingsGroupId;
  order: number;
  isCommunityPlugin: boolean;
  blockedReasons: string[];
  contribution: PluginSettingsContribution;
}

export interface SettingsGroupWithPlugins extends SettingsTopPillarSpec {
  pluginContributions: PluginSettingsContribution[];
}

export const PLUGIN_MOUNT_RULES = {
  allowedCommunityGroups: [
    "general",
    "appearance",
    "connections",
    "plugins_updates",
    "advanced",
  ] as const satisfies readonly UnifiedSettingsGroupId[],
  forbiddenGroups: ["os_settings"] as const satisfies readonly UnifiedSettingsGroupId[],
  communityMinOrder: 100,
} as const;

const ALLOWED_COMMUNITY_SET = new Set<string>(PLUGIN_MOUNT_RULES.allowedCommunityGroups);
const FORBIDDEN_GROUP_SET = new Set<string>(PLUGIN_MOUNT_RULES.forbiddenGroups);

function normalizeSlug(slug: string): string {
  return slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Idempotently namespaces a setting ID as `plugin:<slug>:<id>`. */
export function namespacePluginSettingId(slug: string, id: string): string {
  const cleanSlug = normalizeSlug(slug) || "unknown";
  const cleanId = id.trim();
  const prefix = `plugin:${cleanSlug}:`;
  if (cleanId.startsWith(prefix)) return cleanId;
  return `${prefix}${cleanId}`;
}

/**
 * Enforces mount safety policy for plugin settings contributions.
 * Community plugins default to `isCommunityPlugin: true`, cannot mount into
 * `os_settings` (redirected to `connections`), have `order` clamped to `>= 100`,
 * and receive namespaced entry IDs.
 */
export function enforcePluginMountPolicy(
  contribution: PluginSettingsContribution,
): PluginMountPolicyResult {
  const isCommunity = contribution.isCommunityPlugin !== false;
  const originalGroup = contribution.placement.targetGroup;
  let targetGroup: UnifiedSettingsGroupId = originalGroup;
  let order =
    typeof contribution.placement.order === "number" && Number.isFinite(contribution.placement.order)
      ? Math.trunc(contribution.placement.order)
      : PLUGIN_MOUNT_RULES.communityMinOrder;
  const blockedReasons: string[] = [];

  if (isCommunity) {
    if (FORBIDDEN_GROUP_SET.has(originalGroup) || !ALLOWED_COMMUNITY_SET.has(originalGroup)) {
      blockedReasons.push(`Community plugin cannot mount into forbidden group "${originalGroup}"`);
      targetGroup = "connections";
    }
    if (order < PLUGIN_MOUNT_RULES.communityMinOrder) {
      blockedReasons.push(
        `Community plugin order ${order} clamped to minimum ${PLUGIN_MOUNT_RULES.communityMinOrder}`,
      );
      order = PLUGIN_MOUNT_RULES.communityMinOrder;
    }
  }

  const namespacedEntries: PluginSettingsEntry[] = contribution.entries.map((entry) => ({
    ...entry,
    id: namespacePluginSettingId(contribution.slug, entry.id),
  }));

  const normalized: PluginSettingsContribution = {
    ...contribution,
    isCommunityPlugin: isCommunity,
    placement: {
      ...contribution.placement,
      targetGroup,
      order,
    },
    entries: namespacedEntries,
  };

  return {
    allowed: blockedReasons.length === 0,
    targetGroup,
    originalGroup,
    order,
    isCommunityPlugin: isCommunity,
    blockedReasons,
    contribution: normalized,
  };
}

/** Merges policy-validated plugin contributions into canonical settings groups. */
export function mergePluginSettingsIntoGroups(
  groups: readonly SettingsTopPillarSpec[],
  contributions: readonly PluginSettingsContribution[],
): SettingsGroupWithPlugins[] {
  const buckets = new Map<UnifiedSettingsGroupId, PluginSettingsContribution[]>();
  const groupIds = new Set<string>();
  for (const g of groups) {
    const id = g.id as UnifiedSettingsGroupId;
    groupIds.add(id);
    buckets.set(id, []);
  }

  for (const raw of contributions) {
    const result = enforcePluginMountPolicy(raw);
    const target = groupIds.has(result.targetGroup) ? result.targetGroup : "connections";
    const list = buckets.get(target);
    if (list) list.push(result.contribution);
  }

  for (const list of buckets.values()) {
    list.sort((a, b) => {
      const orderDiff = (a.placement.order ?? PLUGIN_MOUNT_RULES.communityMinOrder) -
        (b.placement.order ?? PLUGIN_MOUNT_RULES.communityMinOrder);
      return orderDiff !== 0 ? orderDiff : a.slug.localeCompare(b.slug);
    });
  }

  return groups.map((g) => ({
    ...g,
    pluginContributions: buckets.get(g.id as UnifiedSettingsGroupId) ?? [],
  }));
}

function humanizeOptionKey(key: string): string {
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function parseEntryFromSchema(
  key: string,
  rawType: string,
  options: Record<string, unknown>,
  secrets: Record<string, unknown>,
): PluginSettingsEntry {
  const trimmed = rawType.trim();
  const optional = trimmed.endsWith("?");
  const spec = optional ? trimmed.slice(0, -1).trim() : trimmed;
  const lower = spec.toLowerCase();
  const label = humanizeOptionKey(key);
  const required = !optional;
  const value = options[key];

  if (lower === "bool" || lower === "boolean") {
    return { id: key, kind: "toggle", label, value, required };
  }

  if (lower === "password" || lower === "secret") {
    const secretVal = key in secrets ? secrets[key] : value;
    return { id: key, kind: "secret_input", label, value: secretVal, required, secret: true };
  }

  const listMatch = /^list\((.+)\)$/i.exec(spec);
  if (listMatch) {
    const inner = listMatch[1].trim();
    if (inner.includes("|")) {
      const choices = inner
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean)
        .map((c) => ({ value: c, label: humanizeOptionKey(c) }));
      return { id: key, kind: "single_choice", label, value, options: choices, required };
    }
    return { id: key, kind: "list_input", label, value, required };
  }

  if (spec.startsWith("[") && spec.endsWith("]")) {
    return { id: key, kind: "list_input", label, value, required };
  }

  const rangeMatch = /^(int|float)\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)$/i.exec(spec);
  if (rangeMatch) {
    const isFloat = rangeMatch[1].toLowerCase() === "float";
    return {
      id: key,
      kind: "slider",
      label,
      value,
      min: Number(rangeMatch[2]),
      max: Number(rangeMatch[3]),
      step: isFloat ? 0.1 : 1,
      required,
    };
  }

  if (lower === "int" || lower === "float" || lower === "number") {
    return {
      id: key,
      kind: "slider",
      label,
      value,
      step: lower === "int" ? 1 : 0.1,
      required,
    };
  }

  if (Array.isArray(value)) {
    return { id: key, kind: "list_input", label, value, required };
  }

  return { id: key, kind: "text_input", label, value, required };
}

/** Converts an HA-style `config.yaml` schema map into typed `PluginSettingsEntry[]`. */
export function schemaOptionsToPluginSettingsEntries(
  schema: Record<string, string>,
  options: Record<string, unknown> = {},
  secrets: Record<string, unknown> = {},
): PluginSettingsEntry[] {
  return Object.entries(schema).map(([key, rawType]) =>
    parseEntryFromSchema(key, String(rawType ?? "str"), options, secrets),
  );
}
