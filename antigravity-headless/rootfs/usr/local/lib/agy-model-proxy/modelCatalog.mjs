/**
 * Pure model catalog normalization, quotaInfo injection, and tiered ordering
 * for Antigravity's fetchAvailableModels responses.
 */

const DAY_MS = 86_400_000;

/**
 * Strip ugly raw backend parenthetical identifiers containing `/` or `:`,
 * e.g. "Local Qwen4 (local-qwen4-node1/local:src-iq4_xs:3d3efb3ae8a8)" -> "Local Qwen4".
 */
export function sanitizeDisplayName(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return text;
  return text.replace(/\s*\([^)]*[/:][^)]*\)\s*$/g, '').trim() || text;
}

/**
 * Return deterministic sort rank:
 *   10 = AGX Gemini 4
 *   20 = OmniRoute
 *   30 = Local / optional
 *   40 = Other custom models
 */
export function classifyModelTier(entry, key = '') {
  const explicitly = String(entry?.tier ?? '').trim().toLowerCase();
  if (explicitly === 'agx') return 10;
  if (explicitly === 'omniroute') return 20;
  if (explicitly === 'local') return 30;

  const haystack = `${key} ${entry?.name ?? ''} ${entry?.displayName ?? ''} ${entry?.externalModelName ?? ''}`.toLowerCase();
  if (haystack.includes('agx')) return 10;
  if (haystack.includes('omniroute') || haystack.includes('auto/smart') || haystack.includes('auto/coding') || haystack.includes('auto/fast')) return 20;
  if (haystack.includes('local') || haystack.includes('qwen')) return 30;
  return 40;
}

export function buildQuotaInfo(nowMs = Date.now()) {
  return {
    remainingFraction: 1.0,
    resetTime: new Date(nowMs + DAY_MS).toISOString(),
  };
}

/**
 * Build a lookup set of normalized slugs / display names / model IDs belonging
 * to configured custom models so we never alter native Google Gemini entries.
 */
export function buildCustomIdentityLookup(customModels = []) {
  const bySlug = new Map();
  const byDisplay = new Map();
  for (const m of customModels) {
    if (!m || typeof m !== 'object') continue;
    const slug = String(m._slug ?? m.slug ?? '').trim();
    const rawName = String(m.name ?? '').replace(/^models\//, '').trim();
    const display = sanitizeDisplayName(m.displayName);
    const meta = {
      ...m,
      displayName: display,
      tierRank: classifyModelTier(m, slug || rawName),
    };
    if (slug) bySlug.set(slug.toLowerCase(), meta);
    if (rawName) bySlug.set(rawName.toLowerCase(), meta);
    if (display) byDisplay.set(display.toLowerCase(), meta);
    if (m.displayName) byDisplay.set(String(m.displayName).toLowerCase(), meta);
  }
  return { bySlug, byDisplay };
}

function matchCustomEntry(entry, key, lookup) {
  const k = String(key ?? '').replace(/^models\//, '').trim().toLowerCase();
  if (k && lookup.bySlug.has(k)) return lookup.bySlug.get(k);
  const rawName = String(entry?.name ?? '').replace(/^models\//, '').trim().toLowerCase();
  if (rawName && lookup.bySlug.has(rawName)) return lookup.bySlug.get(rawName);
  const display = String(entry?.displayName ?? '').trim().toLowerCase();
  if (display && lookup.byDisplay.has(display)) return lookup.byDisplay.get(display);
  const cleaned = sanitizeDisplayName(entry?.displayName).toLowerCase();
  if (cleaned && lookup.byDisplay.has(cleaned)) return lookup.byDisplay.get(cleaned);
  return null;
}

function isLikelyCustomHeuristic(entry, key) {
  const haystack = `${key} ${entry?.name ?? ''} ${entry?.displayName ?? ''}`.toLowerCase();
  return (
    haystack.startsWith('agx') ||
    haystack.includes('agx-') ||
    haystack.includes('agx ') ||
    haystack.includes('omniroute') ||
    haystack.includes('local-qwen') ||
    haystack.includes('local qwen')
  );
}

/**
 * Normalize a single model payload (map or array) and collect custom keys in tier order.
 */
function normalizeContainer(container, lookup, nowMs) {
  const customEntries = [];
  if (Array.isArray(container)) {
    const out = container.map((item) => {
      if (!item || typeof item !== 'object') return item;
      const meta = matchCustomEntry(item, item.name, lookup);
      if (!meta && !isLikelyCustomHeuristic(item, item.name)) return item;
      const displayName = meta?.displayName || sanitizeDisplayName(item.displayName);
      const tierRank = meta?.tierRank ?? classifyModelTier(item, item.name);
      const id = String(item.name ?? '').replace(/^models\//, '');
      customEntries.push({ id, raw: item, tierRank, displayName });
      return {
        ...item,
        displayName,
        quotaInfo: buildQuotaInfo(nowMs),
      };
    });
    const native = [];
    const custom = [];
    for (const item of out) {
      if (item && typeof item === 'object' && (matchCustomEntry(item, item.name, lookup) || isLikelyCustomHeuristic(item, item.name))) {
        custom.push(item);
      } else {
        native.push(item);
      }
    }
    custom.sort((a, b) => {
      const ra = matchCustomEntry(a, a.name, lookup)?.tierRank ?? classifyModelTier(a, a.name);
      const rb = matchCustomEntry(b, b.name, lookup)?.tierRank ?? classifyModelTier(b, b.name);
      return ra !== rb ? ra - rb : String(a.displayName ?? '').localeCompare(String(b.displayName ?? ''));
    });
    return { value: [...native, ...custom], customEntries };
  }

  if (container && typeof container === 'object') {
    const result = { ...container };
    for (const [key, item] of Object.entries(container)) {
      if (!item || typeof item !== 'object') continue;
      const meta = matchCustomEntry(item, key, lookup);
      if (!meta && !isLikelyCustomHeuristic(item, key)) continue;
      const displayName = meta?.displayName || sanitizeDisplayName(item.displayName);
      const tierRank = meta?.tierRank ?? classifyModelTier(item, key);
      customEntries.push({ id: key, tierRank, displayName });
      result[key] = {
        ...item,
        displayName,
        recommended: tierRank <= 20 ? true : Boolean(item.recommended),
        quotaInfo: buildQuotaInfo(nowMs),
      };
    }
    return { value: result, customEntries };
  }

  return { value: container, customEntries };
}

/**
 * Normalize a full fetchAvailableModels JSON response:
 *  - Injects quotaInfo: { remainingFraction: 1.0, resetTime } on all custom models.
 *  - Cleans raw backend IDs from displayName.
 *  - Orders agentModelSorts: Native Gemini -> AGX Gemini 4 -> OmniRoute -> Local -> Other.
 */
export function normalizeAndSortCatalog(payload, customModels = [], nowMs = Date.now()) {
  if (!payload || typeof payload !== 'object') return payload;
  const lookup = buildCustomIdentityLookup(customModels);
  const next = { ...payload };
  const collected = new Map();

  for (const field of ['models', 'availableModels', 'available_models']) {
    if (next[field] !== undefined) {
      const { value, customEntries } = normalizeContainer(next[field], lookup, nowMs);
      next[field] = value;
      for (const entry of customEntries) {
        if (entry.id && !collected.has(entry.id)) {
          collected.set(entry.id, entry);
        }
      }
    }
  }

  const sortedCustom = [...collected.values()].sort((a, b) => {
    if (a.tierRank !== b.tierRank) return a.tierRank - b.tierRank;
    return String(a.displayName ?? a.id).localeCompare(String(b.displayName ?? b.id));
  });
  const sortedCustomIds = sortedCustom.map((e) => e.id);
  const customIdSet = new Set(sortedCustomIds);

  if (sortedCustomIds.length > 0 && Array.isArray(next.agentModelSorts)) {
    next.agentModelSorts = next.agentModelSorts.map((sort) => {
      if (!sort || !Array.isArray(sort.groups)) return sort;
      return {
        ...sort,
        groups: sort.groups.map((group) => {
          if (!group || !Array.isArray(group.modelIds)) return group;
          const nativeIds = group.modelIds.filter((id) => !customIdSet.has(id));
          return {
            ...group,
            modelIds: [...nativeIds, ...sortedCustomIds],
          };
        }),
      };
    });
  } else if (sortedCustomIds.length > 0) {
    next.agentModelSorts = [{ groups: [{ modelIds: sortedCustomIds }] }];
  }

  return next;
}
