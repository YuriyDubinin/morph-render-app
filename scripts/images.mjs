/*
 * Prepares photos for the app: `npm run images`.
 *
 * Originals live in assets-src/images (not in git), one file per photo, the file name is the id.
 * Every photo must have a record in app/mocks/image-credits.json with an allowed license.
 * The result goes to public/images (AVIF and WebP) and app/mocks/images.json (sizes and colors).
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { cpus } from "node:os";
import path from "node:path";

import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const SOURCE_DIR = path.join(root, "assets-src/images");
const OUTPUT_DIR = path.join(root, "public/images");
const CACHE_FILE = path.join(root, "assets-src/images.cache.json");
const MANIFEST_FILE = path.join(root, "app/mocks/images.json");
const CREDITS_FILE = path.join(root, "app/mocks/image-credits.json");

const WIDTHS = [320, 640, 1280];
/** Dishes are never shown wider than a dialog, so the largest size would only waste space. */
const MAX_WIDTH_BY_PREFIX = { "dish-": 640 };
const FORMATS = { avif: { quality: 50 }, webp: { quality: 74 } };
const ALLOWED_LICENSES = /^(CC0|Public domain|CC BY \d|Pexels License|Unsplash License)/i;
const REQUIRED_FIELDS = ["title", "author", "page", "license", "downloadedAt"];

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") {
      return fallback;
    }
    throw error;
  }
}

function checkCredits(credits, ids) {
  const known = new Map(credits.map((credit) => [credit.id, credit]));
  const problems = ids.filter((id) => !known.has(id)).map((id) => `${id}: no credits record`);

  for (const credit of credits) {
    const missing = REQUIRED_FIELDS.filter((field) => !credit[field]);
    if (missing.length > 0) {
      problems.push(`${credit.id}: empty fields: ${missing.join(", ")}`);
    }
    if (!ALLOWED_LICENSES.test(credit.license)) {
      problems.push(`${credit.id}: license is not allowed: ${credit.license}`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Fix app/mocks/image-credits.json:\n  ${problems.join("\n  ")}`);
  }
}

function widthsFor(id, sourceWidth) {
  const prefix = Object.keys(MAX_WIDTH_BY_PREFIX).find((item) => id.startsWith(item));
  const limit = Math.min(MAX_WIDTH_BY_PREFIX[prefix] ?? Number.POSITIVE_INFINITY, sourceWidth);
  const widths = WIDTHS.filter((width) => width <= limit);
  // A small original keeps its own size instead of being stretched.
  return widths.length > 0 ? widths : [sourceWidth];
}

async function processPhoto(id, buffer) {
  // rotate() applies the EXIF orientation; the metadata itself is dropped by sharp.
  const image = sharp(buffer).rotate();
  const { info } = await image.clone().toBuffer({ resolveWithObject: true });
  const { channels } = await image.clone().stats();
  const color = channels
    .slice(0, 3)
    .map(({ mean }) => Math.round(mean).toString(16).padStart(2, "0"))
    .join("");
  const widths = widthsFor(id, info.width);

  for (const width of widths) {
    for (const [format, options] of Object.entries(FORMATS)) {
      await image
        .clone()
        .resize({ width })
        .toFormat(format, options)
        .toFile(path.join(OUTPUT_DIR, `${id}-${width}.${format}`));
    }
  }

  const width = widths.at(-1);
  return {
    width,
    height: Math.round((info.height * width) / info.width),
    widths,
    color: `#${color}`,
  };
}

async function inParallel(items, limit, task) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        await task(item);
      }
    }),
  );
}

await mkdir(SOURCE_DIR, { recursive: true });
await mkdir(OUTPUT_DIR, { recursive: true });

const sources = (await readdir(SOURCE_DIR))
  .filter((name) => /\.(jpe?g|png|webp|tiff?)$/i.test(name))
  .map((name) => ({ id: path.parse(name).name, file: path.join(SOURCE_DIR, name) }));
const credits = await readJson(CREDITS_FILE, []);
const manifest = await readJson(MANIFEST_FILE, {});
const cache = await readJson(CACHE_FILE, {});

// Generated files count too: nothing may be published without a record.
checkCredits(credits, [...new Set([...sources.map(({ id }) => id), ...Object.keys(manifest)])]);

const settings = JSON.stringify([WIDTHS, MAX_WIDTH_BY_PREFIX, FORMATS]);
let processed = 0;

await inParallel(sources, Math.max(1, Math.floor(cpus().length / 2)), async ({ id, file }) => {
  const buffer = await readFile(file);
  const hash = createHash("sha1").update(settings).update(buffer).digest("hex");
  if (cache[id] === hash && manifest[id]) {
    return;
  }
  manifest[id] = await processPhoto(id, buffer);
  cache[id] = hash;
  processed += 1;
});

// Sizes that are no longer produced must not stay in public/.
const expected = new Set(
  Object.entries(manifest).flatMap(([id, { widths }]) =>
    widths.flatMap((width) => Object.keys(FORMATS).map((format) => `${id}-${width}.${format}`)),
  ),
);
const existing = await readdir(OUTPUT_DIR);
const stale = existing.filter((name) => /\.(avif|webp)$/.test(name) && !expected.has(name));
await Promise.all(stale.map((name) => rm(path.join(OUTPUT_DIR, name))));

const lost = [...expected].filter((name) => !existing.includes(name) && processed === 0);
if (lost.length > 0) {
  throw new Error(`Missing in public/images: ${lost.slice(0, 5).join(", ")}`);
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => (a < b ? -1 : 1)));
const lines = Object.entries(sorted).map(([id, item]) => `  "${id}": ${formatEntry(item)}`);
await writeFile(MANIFEST_FILE, `{\n${lines.join(",\n")}\n}\n`);
await writeFile(CACHE_FILE, JSON.stringify(cache));

console.log(
  `Photos: ${lines.length}, processed: ${processed}, stale files removed: ${stale.length}`,
);

/** One photo per line keeps the diffs readable. */
function formatEntry({ width, height, widths, color }) {
  return `{ "width": ${width}, "height": ${height}, "widths": [${widths.join(", ")}], "color": "${color}" }`;
}
