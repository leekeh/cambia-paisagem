// Converts the .png, .jpg and .avif images in src/assets/images to smaller WebP files.
import { readdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const DIRECTORY = path.join(import.meta.dirname, "src/assets/images");
const QUALITY = 95;
const MAX_DIMENSION = 1024;

const files = await readdir(DIRECTORY, { recursive: true });
const written = new Set();

for (const file of files.filter((f) => /\.(png|jpe?g|avif)$/i.test(f))) {
  const source = path.join(DIRECTORY, file);
  const name = path.parse(file).name.toLowerCase().replace(/[ -]/g, "_");
  const target = path.join(path.dirname(source), `${name}.webp`);
  const temporary = `${target}.tmp`;

  try {
    if (written.has(target)) {
      throw new Error(`another image already uses the name ${name}.webp`);
    }
    await sharp(source)
      .autoOrient()
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: QUALITY })
      .toFile(temporary);
    await rename(temporary, target);
    await rm(source);
    written.add(target);
    console.log(`✅ ${file} → ${name}.webp`);
  } catch (error) {
    await rm(temporary, { force: true });
    console.error(`❌ ${file} is not converted, the original is kept:`, error);
    process.exitCode = 1;
  }
}

console.log(`${written.size} image(s) converted.`);
