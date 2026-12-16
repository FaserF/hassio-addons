import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  incomingPolicy,
  receiveMedia,
  removeTemporary,
  expireTemporary,
} from '../src/whatsapp/incomingMedia.js';

const dir = await mkdtemp(path.join(os.tmpdir(), 'wa-media-'));
const chat = '123456@g.us';
const pdf = Buffer.from('%PDF-1.7\n');
const policy = incomingPolicy({
  INCOMING_MEDIA_CHATS: '111@g.us, 123456@g.us',
  INCOMING_MEDIA_TYPES: 'application/PDF',
  INCOMING_MEDIA_TTL_MINUTES: '15',
});
const forbidden = () => assert.fail('Rejected media must not start a download');
try {
  for (const [jid, type] of [
    ['1234567@g.us', 'application/pdf'],
    ['123456@s.whatsapp.net', 'application/pdf'],
    [chat, 'image/jpeg'],
    [chat, 'application/pdfx'],
    [chat, undefined],
  ]) {
    assert.equal(await receiveMedia(policy, dir, jid, type, forbidden), null);
  }
  assert.equal(
    await receiveMedia(policy, dir, chat, 'application/pdf', () => Buffer.from('fake')),
    null
  );
  assert.deepEqual(await readdir(dir), []);
  assert.throws(() => incomingPolicy({ INCOMING_MEDIA_TTL_MINUTES: '-1' }));
  const ordinary = await receiveMedia(incomingPolicy({}), dir, 'other', 'image/png', () => pdf);
  assert.equal(path.dirname(ordinary.file), dir);
  const save = () => receiveMedia(policy, dir, chat, 'application/pdf; version=1.7', () => pdf);
  const first = await save();
  const second = await save();
  const name = path.basename(first.url);
  assert.equal(first.file, path.join(dir, '.incoming', name));
  assert.deepEqual(await readFile(first.file), pdf);
  for (const invalid of ['../' + name, first.file, path.basename(ordinary.file), null]) {
    assert.equal(await removeTemporary(dir, invalid), false);
  }
  assert.equal(await removeTemporary(dir, name), true);
  assert.equal(await removeTemporary(dir, name), true);
  await assert.rejects(readFile(first.file), { code: 'ENOENT' });
  await expireTemporary(dir);
  assert.deepEqual(await readFile(second.file), pdf);
  await expireTemporary(dir, Date.now() + 16 * 60000);
  await assert.rejects(readFile(second.file), { code: 'ENOENT' });
  assert.deepEqual(await readFile(ordinary.file), pdf);
  // MIME registry extensions may contain hyphens or underscores.
  const temporary = incomingPolicy({ INCOMING_MEDIA_TTL_MINUTES: '15' });
  for (const [type, ext] of [
    ['application/x-virtualbox-vbox-extpack', '.vbox-extpack'],
    ['model/vnd.parasolid.transmit.binary', '.x_b'],
  ]) {
    const saveMedia = () => receiveMedia(temporary, dir, chat, type, () => pdf);
    const manual = await saveMedia();
    assert.equal(path.extname(manual.file), ext);
    assert.equal(await removeTemporary(dir, path.basename(manual.url)), true);
    await assert.rejects(readFile(manual.file), { code: 'ENOENT' });
    const automatic = await saveMedia();
    await expireTemporary(dir, Date.now() + 16 * 60000);
    await assert.rejects(readFile(automatic.file), { code: 'ENOENT' });
  }
  console.log('Incoming media privacy checks passed');
} finally {
  await rm(dir, { recursive: true, force: true });
}
