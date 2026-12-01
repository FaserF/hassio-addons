/**
 * Release-channel classification and SemVer pre-release comparison utilities.
 */

const STABLE_RE = /^\d+\.\d+\.\d+$/;
const RC_RE = /^\d+\.\d+\.\d+-?rc(\.?\d+)?$/i;
const PRERELEASE_RE = /^\d+\.\d+\.\d+-(.+)$/;
const COMPACT_PRE_RE = /^(\d+\.\d+\.\d+)([a-zA-Z]+\.?\d*)$/;

/**
 * Classifies a library or app version string into a release channel.
 * @param {string | null | undefined} version
 * @returns {'stable' | 'rc' | 'prerelease' | 'unknown'}
 */
export function classifyReleaseChannel(version) {
  if (typeof version !== 'string') return 'unknown';
  const clean = version.replace(/^v/i, '').trim();
  if (!clean || clean.toLowerCase() === 'unknown') return 'unknown';
  if (STABLE_RE.test(clean)) return 'stable';
  if (RC_RE.test(clean)) return 'rc';
  if (PRERELEASE_RE.test(clean) || COMPACT_PRE_RE.test(clean)) return 'prerelease';
  return 'unknown';
}

function parseVersion(version) {
  if (typeof version !== 'string') return null;
  const clean = version.replace(/^v/i, '').trim().split('+')[0];
  if (!clean || clean.toLowerCase() === 'unknown') return null;

  let core = clean;
  let pre = '';
  const dashIdx = clean.indexOf('-');
  if (dashIdx !== -1) {
    core = clean.slice(0, dashIdx);
    pre = clean.slice(dashIdx + 1);
  } else {
    const compact = clean.match(COMPACT_PRE_RE);
    if (compact) {
      core = compact[1];
      pre = compact[2];
    }
  }

  if (!/^\d+(\.\d+)*$/.test(core)) return null;
  const coreParts = core.split('.').map((n) => parseInt(n, 10) || 0);
  while (coreParts.length < 3) coreParts.push(0);

  const preTokens = pre
    ? pre
        .split('.')
        .flatMap((seg) => seg.match(/[a-zA-Z]+|\d+/g) || [])
        .map((tok) => (/^\d+$/.test(tok) ? Number(tok) : tok.toLowerCase()))
    : [];

  return { coreParts, preTokens };
}

function preTagWeight(tag) {
  const weights = {
    dev: 0,
    nightly: 0,
    canary: 1,
    alpha: 2,
    a: 2,
    beta: 3,
    b: 3,
    rc: 4,
  };
  return Object.prototype.hasOwnProperty.call(weights, tag) ? weights[tag] : 2;
}

/**
 * Compares two SemVer strings including pre-release and RC precedence.
 * @returns {-1 | 0 | 1}
 */
export function compareVersions(curr, latest) {
  const a = parseVersion(curr);
  const b = parseVersion(latest);
  if (!a || !b) return 0;

  const maxCore = Math.max(a.coreParts.length, b.coreParts.length);
  for (let i = 0; i < maxCore; i++) {
    const va = a.coreParts[i] || 0;
    const vb = b.coreParts[i] || 0;
    if (va < vb) return -1;
    if (va > vb) return 1;
  }

  if (a.preTokens.length === 0 && b.preTokens.length === 0) return 0;
  if (a.preTokens.length === 0) return 1;
  if (b.preTokens.length === 0) return -1;

  const maxPre = Math.max(a.preTokens.length, b.preTokens.length);
  for (let i = 0; i < maxPre; i++) {
    const ta = a.preTokens[i];
    const tb = b.preTokens[i];
    if (ta === undefined) return -1;
    if (tb === undefined) return 1;
    if (ta === tb) continue;

    const aNum = typeof ta === 'number';
    const bNum = typeof tb === 'number';
    if (aNum && bNum) return ta < tb ? -1 : 1;
    if (aNum !== bNum) return aNum ? -1 : 1;

    const wa = preTagWeight(ta);
    const wb = preTagWeight(tb);
    if (wa !== wb) return wa < wb ? -1 : 1;
    return ta < tb ? -1 : 1;
  }
  return 0;
}

export function isNewerSemver(curr, latest) {
  return compareVersions(curr, latest) < 0;
}
