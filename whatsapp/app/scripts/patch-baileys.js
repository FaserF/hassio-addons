/**
 * Baileys Patch Script (for @whiskeysockets/baileys >= 7.2.2)
 *
 * Upstreamed in 7.2.x (no longer patched here):
 * - Untyped presence pushName guard (Socket/socket.js)
 * - Newsletter media paths, thumbnails, mediatype, and media_id (Defaults/Utils/Socket)
 * - Status stanza handling (Socket/messages-recv.js)
 *
 * Active patches:
 * 1. Deduplicate 1:1 USync devices in Socket/messages-send.js when senderIdentity === jid
 *    (e.g. self-messages or identical PN/LID pairs) to avoid duplicate participant nodes.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BAILEYS_DIR = path.resolve(__dirname, '../node_modules/@whiskeysockets/baileys');

if (!fs.existsSync(BAILEYS_DIR)) {
  console.log('ℹ️ Baileys directory not found in node_modules, skipping patch.');
  process.exit(0);
}

let patchedCount = 0;

const sendFile = path.join(BAILEYS_DIR, 'lib/Socket/messages-send.js');
if (fs.existsSync(sendFile)) {
  let content = fs.readFileSync(sendFile, 'utf8');
  if (
    content.includes('getUSyncDevices([senderIdentity, jid], true, false)') &&
    !content.includes('/* dedup-usync-devices-patched */')
  ) {
    content = content.replace(
      'const sessionDevices = await getUSyncDevices([senderIdentity, jid], true, false);\n                        devices.push(...sessionDevices);',
      '/* dedup-usync-devices-patched */\n                        const usyncJids = [...new Set([senderIdentity, jid])];\n                        const sessionDevices = await getUSyncDevices(usyncJids, true, false);\n                        const seenDeviceJids = new Set(devices.map(d => d.jid));\n                        for (const d of sessionDevices) {\n                            if (!seenDeviceJids.has(d.jid)) {\n                                seenDeviceJids.add(d.jid);\n                                devices.push(d);\n                            }\n                        }'
    );
    fs.writeFileSync(sendFile, content, 'utf8');
    console.log('✅ Patched Socket/messages-send.js (dedup USync devices)');
    patchedCount++;
  }
}

// 2. Fix Uint8Array vs Buffer.toString() hash mismatch in getAggregateVotesInPollMessage (Utils/messages.js)
const messagesUtilFile = path.join(BAILEYS_DIR, 'lib/Utils/messages.js');
if (fs.existsSync(messagesUtilFile)) {
  let content = fs.readFileSync(messagesUtilFile, 'utf8');
  if (
    content.includes("sha256(Buffer.from(opt.optionName || '')).toString()") &&
    content.includes('const hash = option.toString();') &&
    !content.includes('/* poll-hex-hash-patched */')
  ) {
    content = content
      .replace(
        "const hash = sha256(Buffer.from(opt.optionName || '')).toString();",
        "/* poll-hex-hash-patched */\n        const hash = Buffer.from(sha256(Buffer.from(opt.optionName || ''))).toString('hex');"
      )
      .replace(
        'const hash = option.toString();',
        "const hash = Buffer.from(option).toString('hex');"
      );
    fs.writeFileSync(messagesUtilFile, content, 'utf8');
    console.log('✅ Patched Utils/messages.js (hex poll option hash comparison)');
    patchedCount++;
  }
}

// 3. Guard dynamic sharp import in lib/Utils/media-image.js on x86_64 CPUs lacking SSE4.2
// (prevents SIGILL crashes inside libvips-cpp.so on older CPUs such as Intel Atom D2700)
const mediaImageFile = path.join(BAILEYS_DIR, 'lib/Utils/media-image.js');
if (fs.existsSync(mediaImageFile)) {
  let content = fs.readFileSync(mediaImageFile, 'utf8');
  if (
    content.includes("import('sharp')") &&
    !content.includes('/* sharp-cpu-guard-patched */')
  ) {
    content = content.replace(
      "import('sharp')",
      "/* sharp-cpu-guard-patched */ (globalThis.__waAllowSharp === false ? Promise.reject(new Error('sharp disabled on this CPU')) : import('sharp'))"
    );
    fs.writeFileSync(mediaImageFile, content, 'utf8');
    console.log('Patched Utils/media-image.js (sharp CPU compatibility guard)');
    patchedCount++;
  }
}

// 4. Gracefully return an empty thumbnail when no image library is available
const messagesMediaFile = path.join(BAILEYS_DIR, 'lib/Utils/messages-media.js');
if (fs.existsSync(messagesMediaFile)) {
  let content = fs.readFileSync(messagesMediaFile, 'utf8');
  if (
    content.includes('const lib = await getImageProcessingLibrary();') &&
    !content.includes('/* extract-thumb-fallback-patched */')
  ) {
    content = content.replace(
      'const lib = await getImageProcessingLibrary();',
      '/* extract-thumb-fallback-patched */\n    let lib;\n    try { lib = await getImageProcessingLibrary(); } catch { return { buffer: Buffer.alloc(0), original: {} }; }'
    );
    fs.writeFileSync(messagesMediaFile, content, 'utf8');
    console.log('Patched Utils/messages-media.js (empty thumbnail fallback when sharp disabled)');
    patchedCount++;
  }
}

console.log(`🎉 Baileys patch check complete (${patchedCount} patched).`);
