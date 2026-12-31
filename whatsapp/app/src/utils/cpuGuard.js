import fs from 'fs';

/**
 * Determine whether prebuilt native sharp/libvips binaries are safe on this CPU.
 * Prebuilt x86_64 sharp binaries require x86-64-v2 (SSE4.2). Older CPUs such as
 * Intel Atom D2700 crash with SIGILL when loading libvips-cpp.so.
 */
export function isSharpSupported({
  arch = process.arch,
  platform = process.platform,
  env = process.env,
  cpuInfo = null,
} = {}) {
  if (env.DISABLE_SHARP === '1' || env.DISABLE_SHARP === 'true') return false;
  if (platform !== 'linux' || arch !== 'x64') return true;
  try {
    const info = cpuInfo ?? fs.readFileSync('/proc/cpuinfo', 'utf-8');
    const flagsLine = info
      .split('\n')
      .find((line) => /^flags\s*:/.test(line));
    if (!flagsLine) return true;
    const flags = new Set(flagsLine.split(':')[1].trim().split(/\s+/));
    return flags.has('sse4_2');
  } catch {
    return true;
  }
}

export function applySharpCpuGuard(logger) {
  const allowed = isSharpSupported();
  globalThis.__waAllowSharp = allowed;
  if (!allowed && logger?.warn) {
    logger.warn(
      'CPU lacks SSE4.2 (or DISABLE_SHARP is set); disabling sharp thumbnail generation to avoid SIGILL crashes.'
    );
  }
  return allowed;
}
