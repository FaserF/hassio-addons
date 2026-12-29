/**
 * Shared cross-platform launcher config & backup v2 helpers for Web/PWA clients.
 * Mirrors `contracts/launcher-config-v2.schema.json` and `de.faserf.configbackup`.
 */

export type ConfigPlatform = "android_tv" | "android_phone" | "windows_desktop" | "web_pwa";
export type ConfigSection = "layout" | "settings" | "services" | "plugins" | "wallpaper";

export const ALL_CONFIG_SECTIONS: ConfigSection[] = [
  "layout",
  "settings",
  "services",
  "plugins",
  "wallpaper",
];

export interface EncryptedSecretsEnvelope {
  alg: "AES-256-GCM";
  kdf: "PBKDF2-HMAC-SHA256";
  iterations: number;
  saltB64: string;
  ivB64: string;
  ciphertextB64: string;
}

export interface LauncherConfigMeta {
  format: "faserf.launcher.config";
  schemaVersion: 2;
  exportedAtEpochMs: number;
  appVersion: string;
  deviceId: string;
  deviceName: string;
  platform: ConfigPlatform;
  contentSha256: string;
  redactedSecrets: boolean;
  includedSections: ConfigSection[];
  legacyMigratedFrom?: string;
}

export interface LauncherConfigDocument {
  meta: LauncherConfigMeta;
  sections: {
    common?: Record<string, unknown>;
    tv?: Record<string, unknown>;
    phone?: Record<string, unknown>;
    desktop?: Record<string, unknown>;
    web?: Record<string, unknown>;
    plugins?: Record<string, unknown>;
  };
  secretsEnc?: EncryptedSecretsEnvelope;
  secrets?: Record<string, unknown>;
  assets: string[];
  notices: string[];
}

export interface ConfigDiffSummary {
  platform: ConfigPlatform;
  incomingDeviceId: string;
  incomingAppVersion: string;
  hasEncryptedSecrets: boolean;
  sectionSummaries: { section: ConfigSection; label: string; changedKeys: number }[];
  notices: string[];
}

const SECRET_EXACT = new Set([
  "pin", "pinsalt", "pinhash", "token", "apikey", "api_key", "password",
  "secret", "clientsecret", "client_secret", "devicesecret", "device_secret",
  "oauth", "cookie", "authorization", "credential", "credentials",
  "hatoken", "ha_token", "mediahubtoken", "media_hub_token",
  "hermestoken", "hermes_token", "jellyfinapikey", "jellyfin_api_key",
  "seerrapikey", "seerr_api_key", "mqttpassword", "mqtt_password",
  "omnirouteapikey", "omniroute_api_key", "paperlesstoken", "paperless_token",
]);

const SECRET_SUFFIXES = [
  "token", "apikey", "api_key", "password", "secret", "pinsalt", "pinhash", "oauth", "oauthjson",
];

function isSecretKey(key: string): boolean {
  const norm = key.trim().toLowerCase();
  if (SECRET_EXACT.has(norm)) return true;
  if (norm.endsWith("enabled") || norm.endsWith("url") || norm.endsWith("host")) return false;
  return SECRET_SUFFIXES.some((s) => norm.endsWith(s));
}

function isPlaceholder(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.startsWith("${") && trimmed.endsWith("}");
}

export function extractAndScrubSecrets(
  input: Record<string, unknown>,
): { clean: Record<string, unknown>; secrets: Record<string, unknown> } {
  const secrets: Record<string, unknown> = {};
  const walk = (value: unknown, path: string): unknown => {
    if (Array.isArray(value)) {
      return value.map((item, idx) => walk(item, `${path}[${idx}]`));
    }
    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        const nextPath = path ? `${path}.${k}` : k;
        if (isSecretKey(k)) {
          if (v !== null && v !== undefined && String(v).trim() !== "" && !isPlaceholder(v)) {
            secrets[nextPath] = v;
          }
          continue;
        }
        out[k] = walk(v, nextPath);
      }
      return out;
    }
    return value;
  };
  const clean = walk(input, "") as Record<string, unknown>;
  return { clean, secrets };
}

export function scrubSecrets<T extends Record<string, unknown>>(input: T): T {
  return extractAndScrubSecrets(input).clean as T;
}

function canonicalStringify(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalStringify(v)).join(",")}]`;
  }
  if (typeof value === "object") {
    const keys = Object.keys(value as Record<string, unknown>).sort();
    const parts = keys.map(
      (k) => `${JSON.stringify(k)}:${canonicalStringify((value as Record<string, unknown>)[k])}`,
    );
    return `{${parts.join(",")}}`;
  }
  return JSON.stringify(value);
}

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function canonicalConfigSha256(
  platform: ConfigPlatform,
  sections: Record<string, unknown>,
  assets: string[] = [],
): Promise<string> {
  const payload = `${platform}|${canonicalStringify(sections)}|${[...new Set(assets.map((a) => a.toLowerCase()))].sort().join(",")}`;
  const data = new TextEncoder().encode(payload);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
  return toHex(digest);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const baseKey = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return globalThis.crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptSecretsWebCrypto(
  secrets: Record<string, unknown>,
  passphrase: string,
  iterations = 210_000,
): Promise<EncryptedSecretsEnvelope> {
  if (passphrase.length < 6) throw new Error("Passphrase must be at least 6 characters");
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt, iterations);
  const plaintext = new TextEncoder().encode(JSON.stringify(secrets));
  const ciphertext = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    plaintext,
  );
  return {
    alg: "AES-256-GCM",
    kdf: "PBKDF2-HMAC-SHA256",
    iterations,
    saltB64: bytesToBase64(salt),
    ivB64: bytesToBase64(iv),
    ciphertextB64: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptSecretsWebCrypto(
  envelope: EncryptedSecretsEnvelope,
  passphrase: string,
): Promise<Record<string, unknown>> {
  const salt = base64ToBytes(envelope.saltB64);
  const iv = base64ToBytes(envelope.ivB64);
  const ct = base64ToBytes(envelope.ciphertextB64);
  const key = await deriveAesKey(passphrase, salt, envelope.iterations);
  const plain = await globalThis.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    ct as BufferSource,
  );
  return JSON.parse(new TextDecoder().decode(plain)) as Record<string, unknown>;
}

export async function createLauncherConfigDocument(params: {
  platform: ConfigPlatform;
  deviceId: string;
  deviceName: string;
  appVersion: string;
  sections: LauncherConfigDocument["sections"];
  passphrase?: string;
  assets?: string[];
  notices?: string[];
  includedSections?: ConfigSection[];
}): Promise<LauncherConfigDocument> {
  const { clean, secrets } = extractAndScrubSecrets(params.sections as Record<string, unknown>);
  const assets = [...new Set((params.assets ?? []).map((a) => a.toLowerCase()))].sort();
  const sha = await canonicalConfigSha256(params.platform, clean, assets);
  const doc: LauncherConfigDocument = {
    meta: {
      format: "faserf.launcher.config",
      schemaVersion: 2,
      exportedAtEpochMs: Date.now(),
      appVersion: params.appVersion,
      deviceId: params.deviceId.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 64) || "web_local",
      deviceName: params.deviceName,
      platform: params.platform,
      contentSha256: sha,
      redactedSecrets: true,
      includedSections: params.includedSections ?? [...ALL_CONFIG_SECTIONS],
    },
    sections: clean as LauncherConfigDocument["sections"],
    assets,
    notices: params.notices ?? [],
  };
  if (params.passphrase && Object.keys(secrets).length > 0) {
    doc.secretsEnc = await encryptSecretsWebCrypto(secrets, params.passphrase);
  }
  return doc;
}

export function filterConfigSections(
  doc: LauncherConfigDocument,
  selected: ConfigSection[],
): LauncherConfigDocument["sections"] {
  const pick = new Set(selected);
  if (ALL_CONFIG_SECTIONS.every((s) => pick.has(s))) return structuredClone(doc.sections);
  const out: LauncherConfigDocument["sections"] = {};
  if (doc.sections.web) {
    const w: Record<string, unknown> = {};
    if (pick.has("settings")) {
      for (const k of ["theme", "spatialDepth", "language", "activePreset", "hideUnavailableFeatures", "autoBackupEnabled"]) {
        if (k in doc.sections.web) w[k] = doc.sections.web[k];
      }
    }
    if (pick.has("layout") && "pinnedNavRoutes" in doc.sections.web) {
      w.pinnedNavRoutes = doc.sections.web.pinnedNavRoutes;
    }
    if (pick.has("services")) {
      if ("featureOverrides" in doc.sections.web) w.featureOverrides = doc.sections.web.featureOverrides;
      if ("haExclusions" in doc.sections.web) w.haExclusions = doc.sections.web.haExclusions;
    }
    if (Object.keys(w).length > 0) out.web = w;
  }
  if (pick.has("services") && doc.sections.common?.ecosystem) {
    out.common = { ...(out.common ?? {}), ecosystem: doc.sections.common.ecosystem };
  }
  if (pick.has("settings") && doc.sections.common) {
    for (const k of ["materialYou", "tuning", "locale"]) {
      if (k in doc.sections.common) out.common = { ...(out.common ?? {}), [k]: doc.sections.common[k] };
    }
  }
  if (pick.has("wallpaper") && doc.sections.common?.wallpaper) {
    out.common = { ...(out.common ?? {}), wallpaper: doc.sections.common.wallpaper };
  }
  if (pick.has("plugins") && doc.sections.plugins) out.plugins = doc.sections.plugins;
  return out;
}

function countDiffKeys(cur: Record<string, unknown>, inc: Record<string, unknown>): number {
  let changed = 0;
  for (const [k, v] of Object.entries(inc)) {
    const cv = cur[k];
    if (v && typeof v === "object" && !Array.isArray(v) && cv && typeof cv === "object" && !Array.isArray(cv)) {
      changed += countDiffKeys(cv as Record<string, unknown>, v as Record<string, unknown>);
    } else if (canonicalStringify(v) !== canonicalStringify(cv)) {
      changed += 1;
    }
  }
  return changed;
}

export function computeConfigDiff(
  incoming: LauncherConfigDocument,
  current?: LauncherConfigDocument,
): ConfigDiffSummary {
  const summaries = ALL_CONFIG_SECTIONS.flatMap((section) => {
    const filtered = filterConfigSections(incoming, [section]);
    if (Object.keys(filtered).length === 0) return [];
    const curFiltered = current ? filterConfigSections(current, [section]) : {};
    const changed = countDiffKeys(curFiltered as Record<string, unknown>, filtered as Record<string, unknown>);
    return [{ section, label: `${section} (${changed} changed)`, changedKeys: changed }];
  });
  return {
    platform: incoming.meta.platform,
    incomingDeviceId: incoming.meta.deviceId,
    incomingAppVersion: incoming.meta.appVersion,
    hasEncryptedSecrets: Boolean(incoming.secretsEnc),
    sectionSummaries: summaries,
    notices: incoming.notices ?? [],
  };
}

export function downloadConfigJson(doc: LauncherConfigDocument, filename?: string): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename ?? `launcher-config-${doc.meta.platform}-${doc.meta.deviceId}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseConfigJsonText(raw: string): LauncherConfigDocument {
  const parsed = JSON.parse(raw) as Partial<LauncherConfigDocument>;
  if (!parsed || parsed.meta?.format !== "faserf.launcher.config" || parsed.meta?.schemaVersion !== 2) {
    throw new Error("Unsupported launcher config format (expected faserf.launcher.config v2)");
  }
  if (!parsed.sections || typeof parsed.sections !== "object") {
    throw new Error("Launcher config missing sections object");
  }
  return {
    meta: parsed.meta as LauncherConfigMeta,
    sections: parsed.sections,
    secretsEnc: parsed.secretsEnc,
    secrets: parsed.secrets,
    assets: Array.isArray(parsed.assets) ? parsed.assets : [],
    notices: Array.isArray(parsed.notices) ? parsed.notices : [],
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

export interface AutoBackupState {
  lastBackupAt: number;
  lastSha256: string;
}

export class AutoBackup24hController {
  private readonly storageKey: string;
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly deviceId: string,
    private readonly buildDoc: () => Promise<LauncherConfigDocument>,
    private readonly uploadDoc: (doc: LauncherConfigDocument) => Promise<{ unchanged?: boolean }>,
    private readonly isEnabled: () => boolean,
    private readonly now: () => number = () => Date.now(),
  ) {
    this.storageKey = `faserf_autobackup_${deviceId}`;
  }

  getState(): AutoBackupState {
    try {
      const raw = globalThis.localStorage?.getItem(this.storageKey);
      if (!raw) return { lastBackupAt: 0, lastSha256: "" };
      const obj = JSON.parse(raw) as Partial<AutoBackupState>;
      return {
        lastBackupAt: Number(obj.lastBackupAt) || 0,
        lastSha256: typeof obj.lastSha256 === "string" ? obj.lastSha256 : "",
      };
    } catch {
      return { lastBackupAt: 0, lastSha256: "" };
    }
  }

  private saveState(state: AutoBackupState): void {
    try {
      globalThis.localStorage?.setItem(this.storageKey, JSON.stringify(state));
    } catch {
      // Ignore quota/storage errors in restricted contexts.
    }
  }

  async runIfDue(force = false): Promise<{ ran: boolean; skipped?: string; sha256?: string }> {
    if (!force && !this.isEnabled()) return { ran: false, skipped: "disabled" };
    const st = this.getState();
    const ts = this.now();
    if (!force && st.lastBackupAt > 0 && ts - st.lastBackupAt < DAY_MS) {
      return { ran: false, skipped: "not_due" };
    }
    const doc = await this.buildDoc();
    if (!force && st.lastSha256 && st.lastSha256 === doc.meta.contentSha256) {
      this.saveState({ lastBackupAt: ts, lastSha256: doc.meta.contentSha256 });
      return { ran: false, skipped: "unchanged", sha256: doc.meta.contentSha256 };
    }
    await this.uploadDoc(doc);
    this.saveState({ lastBackupAt: ts, lastSha256: doc.meta.contentSha256 });
    return { ran: true, sha256: doc.meta.contentSha256 };
  }

  start(): void {
    this.stop();
    void this.runIfDue(false);
    this.timerId = setInterval(() => {
      void this.runIfDue(false);
    }, 60 * 60 * 1000);
  }

  stop(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
