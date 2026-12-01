import path from 'path';
import sharp from 'sharp';

async function generatePngIcons() {
  const sizes = [16, 32, 48, 72, 96, 128, 144, 152, 180, 192, 384, 512];
  const uiDir = path.resolve('src/routes/ui');

  for (const size of sizes) {
    const raw = Buffer.alloc(size * size * 4);
    const cx = Math.floor(size / 2);
    const cy = Math.floor(size / 2);
    const r = Math.floor(size * 0.35);
    const minRing = r - Math.max(1, Math.floor(size * 0.08));

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const cornerDist = Math.max(
          Math.abs(x - cx) - (size / 2 - size * 0.2),
          Math.abs(y - cy) - (size / 2 - size * 0.2),
          0
        );
        if (cornerDist > size * 0.2) {
          // Transparent corner
          raw[idx] = 0;
          raw[idx + 1] = 0;
          raw[idx + 2] = 0;
          raw[idx + 3] = 0;
          continue;
        }
        const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
        if (dist <= r && dist >= minRing) {
          // White ring
          raw[idx] = 255;
          raw[idx + 1] = 255;
          raw[idx + 2] = 255;
          raw[idx + 3] = 255;
        } else {
          // WhatsApp green (#00a884)
          raw[idx] = 0x00;
          raw[idx + 1] = 0xa8;
          raw[idx + 2] = 0x84;
          raw[idx + 3] = 0xff;
        }
      }
    }

    const outPath = path.join(uiDir, `icon-${size}.png`);
    await sharp(raw, { raw: { width: size, height: size, channels: 4 } })
      .png()
      .toFile(outPath);
  }
  console.log('✅ Generated PNG icon set successfully');
}

generatePngIcons().catch((err) => {
  console.error(err);
  process.exit(1);
});
