#!/usr/bin/env node
/**
 * Singleton proxy & binary-patch helper for free-antigravity-cli.
 * Keeps 127.0.0.1:50998 alive across concurrent `agy acp`, `agy remote-control`,
 * and CLI invocations so custom OmniRoute models work everywhere without port conflicts.
 */
import { createRequire } from 'module';
import { execSync } from 'child_process';
import fs from 'fs';
import net from 'net';
import path from 'path';

const require = createRequire(import.meta.url);

function resolveFacRoot() {
  const candidates = [
    process.env.FREE_ANTIGRAVITY_PKG_DIR,
    '/usr/lib/node_modules/free-antigravity-cli',
    '/usr/local/lib/node_modules/free-antigravity-cli',
  ].filter(Boolean);

  try {
    const npmRoot = execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    if (npmRoot) {
      candidates.unshift(path.join(npmRoot, 'free-antigravity-cli'));
    }
  } catch {
    // Fallback to static candidates
  }

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'dist', 'proxy.js'))) {
      return dir;
    }
  }
  throw new Error('free-antigravity-cli package not found in global node_modules');
}

function isPortListening(port, host = '127.0.0.1', timeoutMs = 400) {
  return new Promise((resolve) => {
    const sock = net.createConnection({ port, host });
    const done = (ok) => {
      sock.destroy();
      resolve(ok);
    };
    sock.setTimeout(timeoutMs);
    sock.once('connect', () => done(true));
    sock.once('timeout', () => done(false));
    sock.once('error', () => done(false));
  });
}

const SIG_FILE = '/tmp/.agy-bin-patched.sig';

function getBinSig(binPath) {
  const st = fs.statSync(binPath);
  return `${st.size}:${Math.trunc(st.mtimeMs)}`;
}

function isSigCurrent(binPath) {
  try {
    if (!fs.existsSync(SIG_FILE)) return false;
    return fs.readFileSync(SIG_FILE, 'utf-8').trim() === getBinSig(binPath);
  } catch {
    return false;
  }
}

function writeSig(binPath) {
  try {
    fs.writeFileSync(SIG_FILE, getBinSig(binPath), { encoding: 'utf-8', mode: 0o600 });
  } catch {
    // Best effort cache
  }
}

const QUOTA_INFO_EXPR = "quotaInfo: { remainingFraction: 1.0, resetTime: new Date(Date.now() + 86400000).toISOString() }";
const QUOTA_PATCH_MARKER = '/* faserf-quotaInfo-patched */';

function ensureProxyQuotaInfo(facRoot) {
  const proxyJs = path.join(facRoot, 'dist', 'proxy.js');
  if (!fs.existsSync(proxyJs)) return;
  try {
    const src = fs.readFileSync(proxyJs, 'utf-8');
    if (src.includes(QUOTA_PATCH_MARKER)) return;
    const target = "modelProvider: 'MODEL_PROVIDER_GOOGLE' }";
    if (!src.includes(target)) return;
    const patched = `${QUOTA_PATCH_MARKER}\n` + src.split(target).join(`modelProvider: 'MODEL_PROVIDER_GOOGLE', ${QUOTA_INFO_EXPR} }`);
    fs.writeFileSync(proxyJs, patched, 'utf-8');
    console.log('[free-antigravity-proxy] Patched dist/proxy.js with quotaInfo for custom models');
  } catch (err) {
    console.warn(`[free-antigravity-proxy] quotaInfo patch skipped: ${err?.message || err}`);
  }
}

async function main() {
  const mode = process.argv[2] || '--serve';
  const agyBin = process.env.AGY_BIN || '/usr/local/bin/agy-bin';
  const facRoot = resolveFacRoot();
  ensureProxyQuotaInfo(facRoot);
  const { ensureAgyPatched, restoreAgy, PATCH_PORT } = require(path.join(facRoot, 'dist', 'agyPatch.js'));
  const { startProxy, stopProxy } = require(path.join(facRoot, 'dist', 'proxy.js'));
  const port = Number(process.env.FREE_ANTIGRAVITY_PORT || PATCH_PORT || 50998);

  if (mode === '--restore') {
    try { fs.rmSync(SIG_FILE, { force: true }); } catch {}
    if (fs.existsSync(agyBin)) {
      const res = restoreAgy(agyBin);
      if (res.status === 'failed' || res.status === 'no-backup') {
        console.error(`[free-antigravity-proxy] restore ${res.status}: ${res.message || ''}`);
        process.exit(1);
      }
    }
    return;
  }

  if (!fs.existsSync(agyBin)) {
    console.error(`[free-antigravity-proxy] Missing AGY_BIN: ${agyBin}`);
    process.exit(1);
  }

  if (!isSigCurrent(agyBin)) {
    const patchRes = ensureAgyPatched(agyBin);
    if (patchRes.status === 'failed' || patchRes.status === 'unsupported') {
      console.error(`[free-antigravity-proxy] patch ${patchRes.status}: ${patchRes.message || ''}`);
      process.exit(1);
    }
    writeSig(agyBin);
  }

  if (mode === '--ensure-patch') {
    return;
  }

  if (await isPortListening(port)) {
    // Another singleton instance is already serving this port.
    return;
  }

  const boundPort = await startProxy(port);
  if (boundPort !== port) {
    console.error(`[free-antigravity-proxy] Expected port ${port} but bound ${boundPort}`);
    await stopProxy();
    process.exit(1);
  }

  const shutdown = async () => {
    await stopProxy();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(`[free-antigravity-proxy] Fatal: ${err?.message || err}`);
  process.exit(1);
});
