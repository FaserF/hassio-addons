// SPDX-License-Identifier: MIT
/** Zero-dependency pure-TS ISO/IEC 18004 Byte-mode QR encoder (Versions 1-6, ECC L). */

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
}

function rsGeneratorPoly(ecLen: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecLen; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const buf = new Array(data.length + ecLen).fill(0);
  for (let i = 0; i < data.length; i += 1) buf[i] = data[i];
  for (let i = 0; i < data.length; i += 1) {
    const coef = buf[i];
    if (coef === 0) continue;
    for (let j = 1; j < gen.length; j += 1) {
      buf[i + j] ^= gfMul(gen[j], coef);
    }
  }
  return buf.slice(data.length);
}

interface QrVersionSpec {
  version: number;
  dataCodewords: number;
  ecCodewords: number;
  blocks: number;
  align: number[];
}

// Byte-mode capacity table for ECC-L (covers URLs up to 134 bytes cleanly).
const VERSION_SPECS: QrVersionSpec[] = [
  { version: 1, dataCodewords: 19, ecCodewords: 7, blocks: 1, align: [] },
  { version: 2, dataCodewords: 34, ecCodewords: 10, blocks: 1, align: [6, 18] },
  { version: 3, dataCodewords: 55, ecCodewords: 15, blocks: 1, align: [6, 22] },
  { version: 4, dataCodewords: 80, ecCodewords: 20, blocks: 1, align: [6, 26] },
  { version: 5, dataCodewords: 108, ecCodewords: 26, blocks: 1, align: [6, 30] },
  { version: 6, dataCodewords: 136, ecCodewords: 18, blocks: 2, align: [6, 34] },
];

// Precomputed BCH format info strings for ECC-L (01) and masks 0..7.
const FORMAT_BITS_L = [0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976];

function encodeBytes(payload: string): Uint8Array {
  return new TextEncoder().encode(payload);
}

function chooseSpec(byteLen: number): QrVersionSpec {
  for (const spec of VERSION_SPECS) {
    // 4 mode bits + 8 count bits + byteLen*8
    if (byteLen + 2 <= spec.dataCodewords) return spec;
  }
  return VERSION_SPECS[VERSION_SPECS.length - 1];
}

function buildCodewords(bytes: Uint8Array, spec: QrVersionSpec): number[] {
  const maxBytes = spec.dataCodewords - 2;
  const clipped = bytes.slice(0, maxBytes);
  const bits: number[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
  };
  push(0b0100, 4); // Byte mode
  push(clipped.length, 8);
  for (const b of clipped) push(b, 8);
  const targetBits = spec.dataCodewords * 8;
  push(0, Math.min(4, targetBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let k = 0; k < 8; k += 1) v = (v << 1) | bits[i + k];
    data.push(v);
  }
  const pads = [0xec, 0x11];
  let pi = 0;
  while (data.length < spec.dataCodewords) {
    data.push(pads[pi % 2]);
    pi += 1;
  }
  const blockSize = Math.floor(data.length / spec.blocks);
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  for (let b = 0; b < spec.blocks; b += 1) {
    const slice = data.slice(b * blockSize, (b + 1) * blockSize);
    dataBlocks.push(slice);
    ecBlocks.push(rsEncode(slice, spec.ecCodewords));
  }
  const out: number[] = [];
  for (let i = 0; i < blockSize; i += 1) {
    for (const blk of dataBlocks) out.push(blk[i]);
  }
  for (let i = 0; i < spec.ecCodewords; i += 1) {
    for (const blk of ecBlocks) out.push(blk[i]);
  }
  return out;
}

function createGrid(size: number): { mat: boolean[][]; used: boolean[][] } {
  return {
    mat: Array.from({ length: size }, () => new Array<boolean>(size).fill(false)),
    used: Array.from({ length: size }, () => new Array<boolean>(size).fill(false)),
  };
}

function placeFinder(mat: boolean[][], used: boolean[][], row: number, col: number): void {
  const size = mat.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = row + dr;
      const c = col + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      mat[r][c] = inside && (onBorder || inCenter);
      used[r][c] = true;
    }
  }
}

function placeAlignment(mat: boolean[][], used: boolean[][], cy: number, cx: number): void {
  if (used[cy][cx]) return;
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      mat[cy + dr][cx + dc] = dark;
      used[cy + dr][cx + dc] = true;
    }
  }
}

function placeFormat(mat: boolean[][], used: boolean[][], mask: number): void {
  const size = mat.length;
  const bits = FORMAT_BITS_L[mask];
  const bitAt = (i: number) => ((bits >> i) & 1) === 1;
  for (let i = 0; i <= 5; i += 1) {
    mat[8][i] = bitAt(i);
    used[8][i] = true;
  }
  mat[8][7] = bitAt(6); used[8][7] = true;
  mat[8][8] = bitAt(7); used[8][8] = true;
  mat[7][8] = bitAt(8); used[7][8] = true;
  for (let i = 9; i < 15; i += 1) {
    mat[14 - i][8] = bitAt(i);
    used[14 - i][8] = true;
  }
  for (let i = 0; i < 8; i += 1) {
    mat[8][size - 1 - i] = bitAt(i);
    used[8][size - 1 - i] = true;
  }
  for (let i = 8; i < 15; i += 1) {
    mat[size - 15 + i][8] = bitAt(i);
    used[size - 15 + i][8] = true;
  }
  mat[size - 8][8] = true;
  used[size - 8][8] = true;
}

/** Generate a deterministic boolean QR matrix (true = dark module, without quiet zone). */
export function encodeQrMatrix(text: string): boolean[][] {
  const spec = chooseSpec(encodeBytes(text).length);
  const size = spec.version * 4 + 17;
  const { mat, used } = createGrid(size);

  placeFinder(mat, used, 0, 0);
  placeFinder(mat, used, 0, size - 7);
  placeFinder(mat, used, size - 7, 0);
  for (const r of spec.align) {
    for (const c of spec.align) placeAlignment(mat, used, r, c);
  }
  for (let i = 8; i < size - 8; i += 1) {
    mat[6][i] = i % 2 === 0; used[6][i] = true;
    mat[i][6] = i % 2 === 0; used[i][6] = true;
  }
  placeFormat(mat, used, 0);

  const codewords = buildCodewords(encodeBytes(text), spec);
  const bitStream: boolean[] = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i -= 1) bitStream.push(((cw >> i) & 1) === 1);
  }
  let idx = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = col - dc;
        if (used[r][c]) continue;
        const bit = idx < bitStream.length ? bitStream[idx] : false;
        idx += 1;
        // Mask 0: (r + c) % 2 == 0
        mat[r][c] = (r + c) % 2 === 0 ? !bit : bit;
      }
    }
    upward = !upward;
  }
  return mat;
}
