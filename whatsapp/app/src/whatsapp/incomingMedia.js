import { randomUUID } from 'node:crypto';
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import mime from 'mime-types';

const temporaryName = /^wa-tmp-(\d{13})-[a-f0-9]{32}\.[a-z0-9_-]+$/;
const pdfHeader = Buffer.from('%PDF-');

function allowlist(value = '') {
  // Only an absent or empty option means unrestricted. Malformed lists fail closed.
  return value === ''
    ? null
    : new Set(
        value
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean)
      );
}

export function incomingPolicy(env) {
  const minutes = Number(env.INCOMING_MEDIA_TTL_MINUTES || 0);
  if (!Number.isInteger(minutes) || minutes < 0 || minutes > 10080) {
    throw new Error('INCOMING_MEDIA_TTL_MINUTES must be 0–10080');
  }
  return {
    chats: allowlist(env.INCOMING_MEDIA_CHATS),
    types: allowlist(env.INCOMING_MEDIA_TYPES?.toLowerCase()),
    minutes,
  };
}

// Keep download lazy: rejected media must never be fetched from WhatsApp.
export async function receiveMedia(policy, directory, chat, mimeType, download) {
  const type = (mimeType || '').split(';')[0].trim().toLowerCase();
  if (policy.chats && !policy.chats.has(chat)) return null;
  if (policy.types && !policy.types.has(type)) return null;

  const data = await download();
  if (!data) return null;
  if (policy.types && type === 'application/pdf' && !data.subarray(0, 5).equals(pdfHeader)) {
    return null;
  }
  const ext = mime.extension(type) || 'bin';
  const id = randomUUID().replaceAll('-', '');
  const filename = policy.minutes
    ? `wa-tmp-${Date.now() + policy.minutes * 60000}-${id}.${ext}`
    : `${Date.now()}_${id.slice(0, 8)}.${ext}`;
  if (policy.minutes) directory = path.join(directory, '.incoming');
  const file = path.join(directory, filename);
  await mkdir(directory, { recursive: true });
  await writeFile(file, data, { flag: 'wx', mode: policy.minutes ? 0o600 : 0o666 });
  return { file, url: `/media/${filename}` };
}

export function isTemporary(filename) {
  return typeof filename === 'string' && temporaryName.test(filename);
}

export async function removeTemporary(directory, filename) {
  if (!isTemporary(filename)) return false;
  try {
    await unlink(path.join(directory, '.incoming', filename));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  return true;
}

export async function expireTemporary(directory, now = Date.now()) {
  let files;
  try {
    files = await readdir(path.join(directory, '.incoming'), { withFileTypes: true });
  } catch (err) {
    if (err.code === 'ENOENT') return;
    throw err;
  }
  for (const file of files) {
    const match = temporaryName.exec(file.name);
    if (file.isFile() && match && Number(match[1]) <= now) {
      await removeTemporary(directory, file.name);
    }
  }
}
