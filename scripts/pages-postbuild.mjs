// After a GitHub Pages export (out/), prefix the public asset paths written as plain strings in
// content (/images/, /videos/, /data/) with the Pages base path. Next only prefixes its own files.
import { copyFile, mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { availableParallelism } from "node:os";
import sharp from "sharp";

const base = process.env.PAGES_BASE_PATH ?? "/Somabay";
const root = "out";
const textFile = /\.(html|js|css|txt|json|rsc)$/;
const pattern = /(["'`(])\/(images|videos|data)\//g;

let changed = 0;
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path === join(root, "images") || path === join(root, "videos")) continue;
      await walk(path);
    } else if (textFile.test(entry.name)) {
      const text = await readFile(path, "utf8");
      const next = text.replace(pattern, `$1${base}/$2/`);
      if (next !== text) {
        await writeFile(path, next);
        changed++;
      }
    }
  }
}
await walk(root);
await writeFile(join(root, ".nojekyll"), "");
console.log(`Prefixed asset paths with ${base} in ${changed} files.`);

// Responsive copies of every photo for the custom image loader (src/lib/pages-image-loader.ts):
// out/_img/<width>/images/… as AVIF at every width (about a third smaller than WebP at the same
// look), plus WebP at a few widths for browsers without AVIF. A width at or above the original
// keeps the original pixels (never upscaled). The originals in public/ are untouched.
const avifWidths = [256, 384, 640, 828, 1080, 1280, 1600, 1920, 2400];
const webpWidths = [640, 1280, 1920];
const raster = /\.(webp|jpe?g|png)$/i;
async function photos(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await photos(path)));
    else if (raster.test(entry.name)) found.push(path);
  }
  return found;
}
const sources = await photos("public/images");
let written = 0;
const queue = [...sources];
async function worker() {
  for (let file = queue.shift(); file; file = queue.shift()) {
    const relative = file.slice("public".length);
    const { width: original = 0 } = await sharp(file).metadata();
    for (const width of avifWidths) {
      const target = join(root, "_img", String(width), relative.replace(raster, ".avif"));
      await mkdir(dirname(target), { recursive: true });
      // Effort 2 is as small as the slower settings for these photos and several times faster.
      await sharp(file)
        .resize({ width, withoutEnlargement: true })
        .avif({ quality: 55, effort: 2 })
        .toFile(target);
      written++;
    }
    for (const width of webpWidths) {
      const target = join(root, "_img", String(width), relative.replace(raster, ".webp"));
      await mkdir(dirname(target), { recursive: true });
      if (original && width >= original && file.endsWith(".webp")) {
        await copyFile(file, target);
      } else {
        await sharp(file)
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: 74, effort: 4 })
          .toFile(target);
      }
      written++;
    }
  }
}
await Promise.all(Array.from({ length: Math.max(2, availableParallelism()) }, worker));
console.log(`Wrote ${written} responsive images for ${sources.length} photos.`);

// Every photo on the site is served from those resized copies, so the large originals that the
// export copied into out/images/ are never downloaded. Leaving them out keeps the published site
// well under GitHub Pages' 1 GB limit. Small files stay (logos, the journey map pictures and other
// images some components show as they are), as do SVGs and anything that isn't a photo.
const keepUnder = 400 * 1024;
let pruned = 0;
let prunedBytes = 0;
for (const file of await photos(join(root, "images"))) {
  const { size } = await stat(file);
  if (size < keepUnder) continue;
  await unlink(file);
  pruned++;
  prunedBytes += size;
}
console.log(
  `Left out ${pruned} full-size originals (${Math.round(prunedBytes / 1048576)} MB) served as resized copies.`,
);
