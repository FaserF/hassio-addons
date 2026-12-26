#!/usr/bin/env node
/**
 * Singleton wrapper proxy & binary-patch helper for free-antigravity-cli.
 *
 * - Leaves upstream free-antigravity-cli dist/proxy.js completely unmodified.
 * - Starts upstream proxy on loopback FREE_ANTIGRAVITY_UPSTREAM_PORT (default 50999).
 * - Serves wrapper on FREE_ANTIGRAVITY_PORT (default 50998) that:
 *     1. Injects quotaInfo + sanitized display names + tiered ordering into fetchAvailableModels.
 *     2. Triggers on-demand wake for sleeping Local Qwen4 workers, waits until ready,
 *        and returns explicit HTTP 503 local_qwen_unavailable if wake fails or times out.
 */
import { createRequire } from 'module';
import { execSync } from 'child_process';
import fs from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';
import { normalizeAndSortCatalog } from '../lib/agy-model-proxy/modelCatalog.mjs';
import {
  createOnDemandWakeManager,
  extractModelHintFromRequest,
  isWakeOnDemandModel,
} from '../lib/agy-model-proxy/onDemandWake.mjs';

const require = createRequire(import.meta.url);
const SIG_FILE = '/tmp/.agy-bin-patched.sig';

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

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function forwardRequest(upstreamPort, req, bodyBuf) {
  return new Promise((resolve, reject) => {
    const headers = { ...req.headers };
    headers.host = `127.0.0.1:${upstreamPort}`;
    if (bodyBuf) headers['content-length'] = Buffer.byteLength(bodyBuf);
    const upReq = http.request(
      {
        hostname: '127.0.0.1',
        port: upstreamPort,
        path: req.url,
        method: req.method,
        headers,
      },
      (upRes) => resolve(upRes)
    );
    upReq.on('error', reject);
    if (bodyBuf && bodyBuf.length > 0) upReq.write(bodyBuf);
    upReq.end();
  });
}

function readResponseBody(res) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    res.on('data', (chunk) => chunks.push(chunk));
    res.on('end', () => resolve(Buffer.concat(chunks)));
    res.on('error', reject);
  });
}

function isModelsListRequest(url = '') {
  return url.includes('fetchAvailableModels');
}

function createWrapperServer({ upstreamPort, loadCustomModels, wakeManager }) {
  return http.createServer(async (req, res) => {
    try {
      const url = req.url || '/';
      if (isModelsListRequest(url)) {
        const bodyBuf = await readRequestBody(req);
        const upRes = await forwardRequest(upstreamPort, req, bodyBuf);
        const resBuf = await readResponseBody(upRes);
        const contentType = String(upRes.headers['content-type'] || '');
        if ((upRes.statusCode || 200) < 400 && (contentType.includes('json') || resBuf.toString('utf8').trim().startsWith('{'))) {
          try {
            const parsed = JSON.parse(resBuf.toString('utf8'));
            const normalized = normalizeAndSortCatalog(parsed, loadCustomModels());
            const out = Buffer.from(JSON.stringify(normalized), 'utf8');
            res.writeHead(upRes.statusCode || 200, {
              'Content-Type': 'application/json',
              'Content-Length': out.length,
            });
            res.end(out);
            return;
          } catch {
            // Fall through to raw upstream payload if JSON parse fails
          }
        }
        res.writeHead(upRes.statusCode || 502, upRes.headers);
        res.end(resBuf);
        return;
      }

      const customModels = loadCustomModels();
      const shouldBuffer = req.method === 'POST' && wakeManager.isConfigured();
      if (shouldBuffer) {
        const bodyBuf = await readRequestBody(req);
        const bodyText = bodyBuf.toString('utf8');
        const isLocalQwen = isWakeOnDemandModel(extractModelHintFromRequest(url, bodyText), customModels);
        if (isLocalQwen) {
          let upRes;
          try {
            upRes = await forwardRequest(upstreamPort, req, bodyBuf);
          } catch (err) {
            upRes = { statusCode: 502, error: err };
          }
          if (upRes.statusCode === 502 || upRes.statusCode === 503) {
            if (typeof upRes.resume === 'function') upRes.resume();
            const wakeResult = await wakeManager.ensureAwake();
            if (!wakeResult.ok) {
              const errBody = Buffer.from(
                JSON.stringify({
                  error: {
                    code: wakeResult.code || 'local_qwen_unavailable',
                    message: wakeResult.message || 'Local Qwen worker unavailable.',
                  },
                }),
                'utf8'
              );
              res.writeHead(wakeResult.status || 503, {
                'Content-Type': 'application/json',
                'Content-Length': errBody.length,
              });
              res.end(errBody);
              return;
            }
            const retryRes = await forwardRequest(upstreamPort, req, bodyBuf);
            res.writeHead(retryRes.statusCode || 502, retryRes.headers);
            retryRes.pipe(res);
            return;
          }
          res.writeHead(upRes.statusCode || 502, upRes.headers);
          upRes.pipe(res);
          return;
        }
        const upRes = await forwardRequest(upstreamPort, req, bodyBuf);
        res.writeHead(upRes.statusCode || 502, upRes.headers);
        upRes.pipe(res);
        return;
      }

      // Streaming passthrough for all other requests
      const headers = { ...req.headers, host: `127.0.0.1:${upstreamPort}` };
      const upReq = http.request(
        { hostname: '127.0.0.1', port: upstreamPort, path: url, method: req.method, headers },
        (upRes) => {
          res.writeHead(upRes.statusCode || 502, upRes.headers);
          upRes.pipe(res);
        }
      );
      upReq.on('error', (err) => {
        if (!res.headersSent) {
          const out = Buffer.from(JSON.stringify({ error: { code: 'proxy_upstream_error', message: String(err?.message || err) } }), 'utf8');
          res.writeHead(502, { 'Content-Type': 'application/json', 'Content-Length': out.length });
          res.end(out);
        }
      });
      req.pipe(upReq);
    } catch (err) {
      if (!res.headersSent) {
        const out = Buffer.from(JSON.stringify({ error: { code: 'proxy_error', message: String(err?.message || err) } }), 'utf8');
        res.writeHead(502, { 'Content-Type': 'application/json', 'Content-Length': out.length });
        res.end(out);
      }
    }
  });
}

async function main() {
  const mode = process.argv[2] || '--serve';
  const agyBin = process.env.AGY_BIN || '/usr/local/bin/agy-bin';
  const facRoot = resolveFacRoot();
  const { ensureAgyPatched, restoreAgy, PATCH_PORT } = require(path.join(facRoot, 'dist', 'agyPatch.js'));
  const { startProxy, stopProxy, loadCustomModels } = require(path.join(facRoot, 'dist', 'proxy.js'));
  const port = Number(process.env.FREE_ANTIGRAVITY_PORT || PATCH_PORT || 50998);
  const upstreamPort = Number(process.env.FREE_ANTIGRAVITY_UPSTREAM_PORT || port + 1);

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
    return;
  }

  const boundUpstream = await startProxy(upstreamPort);
  if (boundUpstream !== upstreamPort) {
    console.error(`[free-antigravity-proxy] Expected upstream port ${upstreamPort} but bound ${boundUpstream}`);
    await stopProxy();
    process.exit(1);
  }

  const wakeManager = createOnDemandWakeManager();
  const wrapper = createWrapperServer({ upstreamPort, loadCustomModels, wakeManager });
  await new Promise((resolve, reject) => {
    wrapper.once('error', reject);
    wrapper.listen(port, '127.0.0.1', resolve);
  });
  console.log(`[free-antigravity-proxy] Wrapper listening on 127.0.0.1:${port} -> upstream 127.0.0.1:${upstreamPort}`);

  const shutdown = async () => {
    await new Promise((resolve) => wrapper.close(() => resolve()));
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
