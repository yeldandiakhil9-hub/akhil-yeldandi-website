/**
 * AKHIL YELDANDI — Gallery Server
 * ─────────────────────────────────────────────────────────────
 * Serves the website and auto-scans the Images/ folder so new
 * photos appear in the gallery on refresh — no code changes needed.
 *
 * Start:   npm start
 * URL:     http://localhost:3000
 * ─────────────────────────────────────────────────────────────
 */

'use strict';

const express = require('express');
const fs      = require('fs');
const path    = require('path');

const app  = express();
const PORT = 3000;

// Root of the project (same folder as this file)
const ROOT = __dirname;

// Folder that holds all gallery images
const IMAGES_DIR = path.join(ROOT, 'Images');

// File extensions recognised as photos
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.JPG', '.JPEG', '.PNG', '.WEBP', '.GIF']);

// NOTE: express.static is registered AFTER all API routes below,
// so /api/* requests are never intercepted by the static file handler.

// ── Category display names and icons ────────────────────────────────
// When a folder name matches a key here, that label and icon are used.
// Any folder NOT listed gets a clean title-cased name and a 📷 icon.
const CATEGORY_META = {
    'wedding':            { title: 'Wedding Photography',    icon: '📸' },
    'weddings':           { title: 'Wedding Photography',    icon: '📸' },
    'pre wedding':        { title: 'Pre Wedding Shoots',     icon: '❤️' },
    'pre-wedding':        { title: 'Pre Wedding Shoots',     icon: '❤️' },
    'prewedding':         { title: 'Pre Wedding Shoots',     icon: '❤️' },
    'preweddings':        { title: 'Pre Wedding Shoots',     icon: '❤️' },
    'portrait':           { title: 'Portrait Photography',   icon: '👤' },
    'portrait photography': { title: 'Portrait Photography', icon: '👤' },
    'portraits':          { title: 'Portrait Photography',   icon: '👤' },
    'kids':               { title: 'Kids Photography',       icon: '🧒' },
    'kids photography':   { title: 'Kids Photography',       icon: '🧒' },
    'event':              { title: 'Event Photography',      icon: '🎉' },
    'events':             { title: 'Event Photography',      icon: '🎉' },
    'birthday':           { title: 'Birthday Photography',   icon: '🎂' },
    'birthdays':          { title: 'Birthday Photography',   icon: '🎂' },
    'documentary':        { title: 'Documentary Photography', icon: '🎥' },
    'commercial':         { title: 'Commercial Photography', icon: '🎬' },
    'bride':              { title: 'Bride',                  icon: '👰' },
    'groom':              { title: 'Groom',                  icon: '🤵' },
    'reception':          { title: 'Reception',              icon: '🥂' },
    'outdoor':            { title: 'Outdoor',                icon: '🌳' },
    'studio':             { title: 'Studio',                 icon: '🎨' },
    'candid':             { title: 'Candid',                 icon: '😊' },
    'traditional':        { title: 'Traditional',            icon: '🪔' },
};

function getMeta(folderName) {
    const key = folderName.toLowerCase();
    if (CATEGORY_META[key]) return CATEGORY_META[key];
    // Title-case the folder name as fallback
    const title = folderName
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());
    return { title, icon: '📷' };
}

// ── Check if a filename is a supported image ─────────────────────────
function isImage(filename) {
    return IMAGE_EXTS.has(path.extname(filename));
}

// ── Skip hidden/system files ─────────────────────────────────────────
function isVisible(name) {
    return !name.startsWith('.') && name !== 'Thumbs.db' && name !== 'desktop.ini';
}

/**
 * scanFolder(absPath, relPath)
 * Recursively scans a directory and returns:
 * {
 *   photos:    [ { src, alt }, … ]   — images directly in this folder
 *   subfolders: [ { title, icon, cover, photos, subfolders }, … ]
 * }
 * relPath is the URL-safe path relative to project root (e.g. "Images/wedding")
 */
function scanFolder(absPath, relPath) {
    let entries;
    try {
        entries = fs.readdirSync(absPath, { withFileTypes: true });
    } catch {
        return { photos: [], subfolders: [] };
    }

    const photos    = [];
    const subfolders = [];

    for (const entry of entries) {
        if (!isVisible(entry.name)) continue;

        if (entry.isDirectory()) {
            const subAbs = path.join(absPath, entry.name);
            const subRel = `${relPath}/${entry.name}`;
            const meta   = getMeta(entry.name);
            const inner  = scanFolder(subAbs, subRel);

            // Cover = first direct photo, or first photo from first subfolder
            const cover = inner.photos[0]?.src
                || inner.subfolders[0]?.cover
                || null;

            subfolders.push({
                title:      meta.title,
                icon:       meta.icon,
                cover,
                photos:     inner.photos,
                subfolders: inner.subfolders,
            });

        } else if (entry.isFile() && isImage(entry.name)) {
            // Build a forward-slash URL path
            const src = `${relPath}/${entry.name}`;
            photos.push({ src, alt: entry.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ') });
        }
    }

    return { photos, subfolders };
}

// ── /api/gallery ─────────────────────────────────────────────────────
// Returns the top-level gallery structure as JSON.
// Each top-level folder in Images/ becomes one category card.
app.get('/api/gallery', (req, res) => {

    // System/ignored folders at the top level
    const SKIP_TOP = new Set(['kids']); // 'kids' is empty placeholder; remove if you add photos

    let topEntries;
    try {
        topEntries = fs.readdirSync(IMAGES_DIR, { withFileTypes: true });
    } catch {
        return res.status(500).json({ error: 'Images directory not found' });
    }

    const categories = [];

    for (const entry of topEntries) {
        if (!entry.isDirectory()) continue;
        if (!isVisible(entry.name)) continue;
        if (SKIP_TOP.has(entry.name.toLowerCase())) continue;

        const absPath = path.join(IMAGES_DIR, entry.name);
        const relPath = `Images/${entry.name}`;
        const meta    = getMeta(entry.name);
        const inner   = scanFolder(absPath, relPath);

        // Cover = first direct photo, or first photo from first subfolder
        const cover = inner.photos[0]?.src
            || inner.subfolders[0]?.cover
            || null;

        // Only include folders that actually contain images
        const hasContent = inner.photos.length > 0
            || inner.subfolders.some(s => s.photos.length > 0 || s.subfolders.length > 0);

        if (!hasContent) continue;

        categories.push({
            key:        entry.name.toLowerCase().replace(/\s+/g, '-'),
            title:      meta.title,
            icon:       meta.icon,
            cover,
            photos:     inner.photos,
            subfolders: inner.subfolders,
        });
    }

    res.json(categories);
});

// ── /api/videos ──────────────────────────────────────────────────────
// Recursively scans the videos/ folder.
// Each top-level subfolder becomes a video category.
// A video placed directly in videos/ (no subfolder) goes into "General".
//
// Response shape (array of categories):
// [
//   {
//     key:   "wedding-videos",
//     title: "Wedding Videos",
//     icon:  "🎬",
//     videos: [
//       { src: "videos/weddings/clip.mp4", name: "clip" },
//       …
//     ],
//     subfolders: [ … ]   // nested sub-categories if present
//   },
//   …
// ]

const VIDEOS_DIR  = path.join(ROOT, 'videos');
const VIDEO_EXTS  = new Set(['.mp4', '.webm', '.mov', '.m4v', '.MP4', '.WEBM', '.MOV', '.M4V']);

const VIDEO_META = {
    'wedding':         { title: 'Wedding Videos',      icon: '💍' },
    'weddings':        { title: 'Wedding Videos',      icon: '💍' },
    'pre wedding':     { title: 'Pre Wedding Videos',  icon: '❤️' },
    'prewedding':      { title: 'Pre Wedding Videos',  icon: '❤️' },
    'portrait':        { title: 'Portrait Videos',     icon: '👤' },
    'kids':            { title: 'Kids Videos',         icon: '🧒' },
    'event':           { title: 'Event Videos',        icon: '🎉' },
    'events':          { title: 'Event Videos',        icon: '🎉' },
    'birthday':        { title: 'Birthday Videos',     icon: '🎂' },
    'birthdays':       { title: 'Birthday Videos',     icon: '🎂' },
    'documentary':     { title: 'Documentary Videos',  icon: '🎥' },
    'commercial':      { title: 'Commercial Films',    icon: '🎬' },
    'commercial films':{ title: 'Commercial Films',    icon: '🎬' },
};

function getVideoMeta(folderName) {
    const key = folderName.toLowerCase();
    if (VIDEO_META[key]) return VIDEO_META[key];
    const title = folderName
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());
    return { title, icon: '🎬' };
}

function isVideo(filename) {
    return VIDEO_EXTS.has(path.extname(filename));
}

function scanVideoFolder(absPath, relPath) {
    let entries;
    try {
        entries = fs.readdirSync(absPath, { withFileTypes: true });
    } catch {
        return { videos: [], subfolders: [] };
    }

    const videos     = [];
    const subfolders = [];

    for (const entry of entries) {
        if (!isVisible(entry.name)) continue;

        if (entry.isDirectory()) {
            const subAbs  = path.join(absPath, entry.name);
            const subRel  = `${relPath}/${entry.name}`;
            const meta    = getVideoMeta(entry.name);
            const inner   = scanVideoFolder(subAbs, subRel);

            const hasContent = inner.videos.length > 0
                || inner.subfolders.some(s => s.videos.length > 0);
            if (!hasContent) continue;

            subfolders.push({
                key:        entry.name.toLowerCase().replace(/\s+/g, '-'),
                title:      meta.title,
                icon:       meta.icon,
                videos:     inner.videos,
                subfolders: inner.subfolders,
            });

        } else if (entry.isFile() && isVideo(entry.name)) {
            const src  = `${relPath}/${entry.name}`;
            const name = entry.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
            videos.push({ src, name });
        }
    }

    return { videos, subfolders };
}

app.get('/api/videos', (req, res) => {
    let topEntries;
    try {
        topEntries = fs.readdirSync(VIDEOS_DIR, { withFileTypes: true });
    } catch {
        return res.json([]); // videos folder doesn't exist yet — return empty
    }

    const categories = [];

    // Collect any videos sitting directly inside videos/ (no subfolder)
    const rootVideos = [];
    for (const entry of topEntries) {
        if (!isVisible(entry.name)) continue;
        if (entry.isFile() && isVideo(entry.name)) {
            rootVideos.push({
                src:  `videos/${entry.name}`,
                name: entry.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
            });
        }
    }
    if (rootVideos.length > 0) {
        categories.push({
            key: 'general', title: 'Videos', icon: '🎬',
            videos: rootVideos, subfolders: [],
        });
    }

    // Scan each subfolder
    for (const entry of topEntries) {
        if (!entry.isDirectory()) continue;
        if (!isVisible(entry.name)) continue;

        const absPath = path.join(VIDEOS_DIR, entry.name);
        const relPath = `videos/${entry.name}`;
        const meta    = getVideoMeta(entry.name);
        const inner   = scanVideoFolder(absPath, relPath);

        const hasContent = inner.videos.length > 0
            || inner.subfolders.some(s => s.videos.length > 0);
        if (!hasContent) continue;

        categories.push({
            key:        entry.name.toLowerCase().replace(/\s+/g, '-'),
            title:      meta.title,
            icon:       meta.icon,
            videos:     inner.videos,
            subfolders: inner.subfolders,
        });
    }

    // Debug log — shows detected videos in terminal
    const allSrcs = [];
    function collectSrcs(cats) {
        cats.forEach(c => {
            c.videos.forEach(v => allSrcs.push(v.src));
            if (c.subfolders) collectSrcs(c.subfolders);
        });
    }
    collectSrcs(categories);
    console.log('\n  Detected videos:');
    if (allSrcs.length === 0) {
        console.log('  (none found — add .mp4/.webm/.mov files to videos/<folder>/)');
    } else {
        allSrcs.forEach(s => console.log(`    ${s}`));
    }
    console.log('');

    res.json(categories);
});

// ── Start ─────────────────────────────────────────────────────────────
// Static files registered HERE — after all API routes, so /api/* is never
// intercepted by the file server even when a matching folder exists on disk.
app.use(express.static(ROOT));

app.listen(PORT, () => {
    console.log('');
    console.log('  ╔═══════════════════════════════════════════════╗');
    console.log('  ║   AKHIL YELDANDI — Photography Website        ║');
    console.log(`  ║   Running at → http://localhost:${PORT}          ║`);
    console.log('  ║                                               ║');
    console.log('  ║   Drop photos into  Images/<folder>/          ║');
    console.log('  ║   Drop videos into  videos/<folder>/          ║');
    console.log('  ║   Refresh browser  → media appears            ║');
    console.log('  ║                                               ║');
    console.log('  ║   Press Ctrl+C to stop                        ║');
    console.log('  ╚═══════════════════════════════════════════════╝');
    console.log('');
});
