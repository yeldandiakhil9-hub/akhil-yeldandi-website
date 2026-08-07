'use strict';

/**
 * Backs up and optimizes gallery images for web delivery.
 * - Originals → Images-backup/ (mirrored paths)
 * - Outputs WebP at max 2048px long edge, quality 85
 * - Removes replaced originals from gallery folders only
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const IMAGES_DIR = path.join(ROOT, 'Images');
const BACKUP_DIR = path.join(ROOT, 'Images-backup');

const GALLERY_DIRS = [
  'wedding',
  'pre wedding',
  'Portrait Photography',
  'Kids Photography',
];

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.JPG', '.JPEG', '.PNG', '.WEBP', '.GIF']);
const MAX_LONG_EDGE = 2048;
const WEBP_QUALITY = 85;

function fmt(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function collectGalleryImages() {
  const files = [];
  for (const dir of GALLERY_DIRS) {
    const abs = path.join(IMAGES_DIR, dir);
    if (!fs.existsSync(abs)) continue;
    walk(abs, (full) => {
      const ext = path.extname(full);
      if (IMAGE_EXTS.has(ext)) files.push(full);
    });
  }
  return files.sort();
}

function walk(dir, onFile) {
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, onFile);
    else onFile(full);
  }
}

function backupPath(sourceFile) {
  const rel = path.relative(IMAGES_DIR, sourceFile);
  return path.join(BACKUP_DIR, rel);
}

async function optimizeOne(sourceFile) {
  const relFromImages = path.relative(IMAGES_DIR, sourceFile);
  const destBackup = backupPath(sourceFile);
  const ext = path.extname(sourceFile);
  const base = path.basename(sourceFile, ext);
  const destDir = path.dirname(sourceFile);
  const destWebp = path.join(destDir, `${base}.webp`);

  fs.mkdirSync(path.dirname(destBackup), { recursive: true });
  if (!fs.existsSync(destBackup)) {
    fs.copyFileSync(sourceFile, destBackup);
  }

  const originalSize = fs.statSync(sourceFile).size;
  const input = sharp(sourceFile, { failOn: 'none' }).rotate();
  const meta = await input.metadata();
  const longEdge = Math.max(meta.width || 0, meta.height || 0);
  const needsResize = longEdge > MAX_LONG_EDGE;

  let pipeline = sharp(sourceFile, { failOn: 'none' }).rotate();
  if (needsResize) {
    pipeline = pipeline.resize({
      width: meta.width >= meta.height ? MAX_LONG_EDGE : undefined,
      height: meta.height > meta.width ? MAX_LONG_EDGE : undefined,
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  await pipeline
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toFile(destWebp);

  const newSize = fs.statSync(destWebp).size;
  const newMeta = await sharp(destWebp).metadata();

  // Remove original only after WebP is written successfully
  if (path.resolve(sourceFile) !== path.resolve(destWebp)) {
    fs.unlinkSync(sourceFile);
  }

  return {
    rel: relFromImages,
    originalSize,
    newSize,
    from: `${meta.width}x${meta.height}`,
    to: `${newMeta.width}x${newMeta.height}`,
    resized: needsResize,
  };
}

async function main() {
  const files = collectGalleryImages();
  console.log(`Found ${files.length} gallery images to optimize.\n`);

  const results = [];
  const failures = [];
  let originalTotal = 0;
  let newTotal = 0;

  for (const file of files) {
    try {
      const result = await optimizeOne(file);
      results.push(result);
      originalTotal += result.originalSize;
      newTotal += result.newSize;
      const pct = ((1 - result.newSize / result.originalSize) * 100).toFixed(1);
      console.log(`OK  ${result.rel}`);
      console.log(`    ${fmt(result.originalSize)} → ${fmt(result.newSize)} (${pct}% smaller)  ${result.from} → ${result.to}${result.resized ? ' [resized]' : ''}`);
    } catch (err) {
      failures.push({ file: path.relative(IMAGES_DIR, file), error: err.message });
      console.error(`FAIL  ${path.relative(IMAGES_DIR, file)}: ${err.message}`);
    }
  }

  console.log('\n========== SUMMARY ==========');
  console.log(`Optimized: ${results.length}`);
  console.log(`Failed:    ${failures.length}`);
  console.log(`Original:  ${fmt(originalTotal)}`);
  console.log(`New:       ${fmt(newTotal)}`);
  if (originalTotal > 0) {
    console.log(`Saved:     ${fmt(originalTotal - newTotal)} (${((1 - newTotal / originalTotal) * 100).toFixed(1)}%)`);
  }
  console.log(`Backup at: ${BACKUP_DIR}`);

  if (failures.length) {
    console.log('\nFailures:');
    failures.forEach((f) => console.log(`  - ${f.file}: ${f.error}`));
    process.exitCode = 1;
  }
}

main();
