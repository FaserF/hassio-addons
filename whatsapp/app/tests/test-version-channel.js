import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyReleaseChannel,
  compareVersions,
  isNewerSemver,
} from '../src/utils/versionChannel.js';
import { BAILEYS_VERSION, BAILEYS_CHANNEL } from '../src/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BAILEYS_DIR = path.resolve(__dirname, '../node_modules/@whiskeysockets/baileys');

console.log('\n🧪 Running Version Channel & Baileys Patch Tests\n' + '='.repeat(50));

// 1. Release channel classification
assert.strictEqual(classifyReleaseChannel('7.0.0'), 'stable');
assert.strictEqual(classifyReleaseChannel('v7.0.0'), 'stable');
assert.strictEqual(classifyReleaseChannel('7.0.0-rc14'), 'rc');
assert.strictEqual(classifyReleaseChannel('7.0.0-rc.9'), 'rc');
assert.strictEqual(classifyReleaseChannel('v7.0.0rc1'), 'rc');
assert.strictEqual(classifyReleaseChannel('7.0.0-alpha.1'), 'prerelease');
assert.strictEqual(classifyReleaseChannel('7.0.0-beta.2'), 'prerelease');
assert.strictEqual(classifyReleaseChannel('2.1.11-dev0'), 'prerelease');
assert.strictEqual(classifyReleaseChannel('2.2.0b1'), 'prerelease');
assert.strictEqual(classifyReleaseChannel('Unknown'), 'unknown');
assert.strictEqual(classifyReleaseChannel(''), 'unknown');
assert.strictEqual(classifyReleaseChannel(null), 'unknown');
console.log('✅ PASSED: classifyReleaseChannel classifies stable, rc, prerelease, and unknown');

const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../package.json'), 'utf8'));
const expectedBaileysVersion = pkg.dependencies['@whiskeysockets/baileys'].replace(/^[^0-9]*/, '');

// 2. Installed Baileys version must resolve to stable version declared in package.json
assert.strictEqual(BAILEYS_VERSION, expectedBaileysVersion);
assert.strictEqual(BAILEYS_CHANNEL, 'stable');
console.log(`✅ PASSED: Installed Baileys is stable ${expectedBaileysVersion}`);

// 3. SemVer & pre-release comparison
assert.strictEqual(compareVersions('7.0.0-rc14', '7.0.0'), -1);
assert.strictEqual(compareVersions('7.0.0', '7.0.0-rc14'), 1);
assert.strictEqual(compareVersions('7.0.0-rc.9', '7.0.0-rc14'), -1);
assert.strictEqual(compareVersions('7.0.0-beta.1', '7.0.0-rc.1'), -1);
assert.strictEqual(compareVersions('7.0.0-alpha.5', '7.0.0-beta.1'), -1);
assert.strictEqual(compareVersions('2.1.11-dev0', '2.1.11'), -1);
assert.strictEqual(compareVersions('v7.0.0', '7.0.0'), 0);
assert.strictEqual(isNewerSemver('7.0.0-rc14', '7.0.0'), true);
assert.strictEqual(isNewerSemver('7.0.0', '7.0.0-rc14'), false);
console.log('✅ PASSED: SemVer pre-release & RC ordering works properly');

// 4. Verify upstreamed Baileys 7.2.2 fixes and active postinstall patches in node_modules
const requiredMarkers = [
  ['lib/Socket/socket.js', 'if (name && creds.me?.name !== name) {'],
  ['lib/Utils/messages.js', 'registerNewsletterMediaHandle'],
  ['lib/Utils/messages-media.js', 'NEWSLETTER_MEDIA_PATHS'],
  [
    'lib/Utils/messages-media.js',
    'thumbnailDirectPath: result.thumbnail_info.thumbnail_direct_path',
  ],
  [
    'lib/Socket/messages-send.js',
    [
      '/* dedup-usync-devices-patched */',
      // Upstreamed in Baileys 7.4.0 (sendToMissedDevices deduplicates by device.jid)
      'new Map(current.map(device => [device.jid, device])).values()',
    ],
  ],
  ['lib/Utils/media-image.js', '/* sharp-cpu-guard-patched */'],
  ['lib/Utils/messages-media.js', '/* extract-thumb-fallback-patched */'],
  ['lib/Socket/messages-recv.js', 'handleStatus'],
  ['lib/Socket/messages-recv.js', "ws.on('CB:status'"],
];

for (const [relPath, marker] of requiredMarkers) {
  const fullPath = path.join(BAILEYS_DIR, relPath);
  assert.ok(fs.existsSync(fullPath), `Missing Baileys file: ${relPath}`);
  const content = fs.readFileSync(fullPath, 'utf8');
  const markers = Array.isArray(marker) ? marker : [marker];
  assert.ok(
    markers.some((m) => content.includes(m)),
    `Missing Baileys marker in ${relPath}: ${markers.join(' OR ')}`
  );
}

const sendContent = fs.readFileSync(path.join(BAILEYS_DIR, 'lib/Socket/messages-send.js'), 'utf8');
assert.ok(
  !sendContent.includes(
    'type: getMessageType(message),\n                    ...(additionalAttributes || {}),\n                        ...(extraAttrs || {})'
  ),
  'Regular 1:1/group stanza must not include extraAttrs (causes smax-invalid 479)'
);
console.log('✅ PASSED: Baileys 7.2.2 upstream fixes + USync dedup patch verified');
