import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function processLogo() {
  const inputPath = path.join(process.cwd(), 'public/assets/aistudio/WhatsApp_Image_2026-09-30_at_16.14.43_5eaba6d5.jpeg');
  
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const channels = info.channels; // 4 (RGBA)

  // 1. Transparent with original black text + red O
  const transparentOriginal = Buffer.from(data);
  // 2. Transparent with white text + red O (for dark theme)
  const transparentDarkTheme = Buffer.from(data);

  let minX = width, minY = height, maxX = 0, maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Calculate brightness / distance from white
      // Background is off-white ~ 230-255
      const isRed = (r > 150 && g < 80 && b < 80);
      const isBlackOrGray = (r < 180 && g < 180 && b < 180 && !isRed);
      const isWhiteBg = (r > 220 && g > 220 && b > 220);

      // Continuous alpha ramp for antialiasing
      const grayVal = 0.299 * r + 0.587 * g + 0.114 * b;
      
      let alpha = 255;
      if (grayVal > 245) {
        alpha = 0;
      } else if (grayVal > 210) {
        alpha = Math.round(255 * (1 - (grayVal - 210) / (245 - 210)));
      }

      if (alpha > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }

      // 1. Original (black text + red O)
      transparentOriginal[idx] = r;
      transparentOriginal[idx + 1] = g;
      transparentOriginal[idx + 2] = b;
      transparentOriginal[idx + 3] = alpha;

      // 2. Dark theme (white text + red O)
      if (isRed) {
        transparentDarkTheme[idx] = 255; // vivid red
        transparentDarkTheme[idx + 1] = 0;
        transparentDarkTheme[idx + 2] = 0;
      } else {
        // Text is white
        transparentDarkTheme[idx] = 255;
        transparentDarkTheme[idx + 1] = 255;
        transparentDarkTheme[idx + 2] = 255;
      }
      transparentDarkTheme[idx + 3] = alpha;
    }
  }

  // Add small padding to bounding box
  const pad = 20;
  const cropLeft = Math.max(0, minX - pad);
  const cropTop = Math.max(0, minY - pad);
  const cropWidth = Math.min(width - cropLeft, (maxX - minX) + pad * 2);
  const cropHeight = Math.min(height - cropTop, (maxY - minY) + pad * 2);

  // Save full-size transparent (original and dark-mode)
  await sharp(transparentDarkTheme, { raw: { width, height, channels: 4 } })
    .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
    .png({ quality: 100 })
    .toFile(path.join(process.cwd(), 'public/drova-logo-white-transparent.png'));

  await sharp(transparentOriginal, { raw: { width, height, channels: 4 } })
    .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
    .png({ quality: 100 })
    .toFile(path.join(process.cwd(), 'public/drova-logo-transparent.png'));

  console.log('Successfully generated transparent logos:');
  console.log('- /public/drova-logo-white-transparent.png (for dark backgrounds)');
  console.log('- /public/drova-logo-transparent.png (original black text on transparent)');
}

processLogo().catch(console.error);
