/* Serves every local <img> on the pages through Next's image optimizer, so each screen gets a sharp file at
   the size it actually shows: retina screens get 2x, phones don't download desktop sizes, and browsers get
   AVIF or WebP. The files in public/ stay the untouched masters.
   How wide each image shows comes from tools/image-sizes.json (measured from the pages at 320 to 2560px wide).
   An image that isn't in it still works, with a generous default. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(here, '..', 'public');
// must match images.deviceSizes + images.imageSizes and images.qualities in next.config.mjs
export const WIDTHS = [32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1440, 1680, 1920, 2048, 2560, 3840];
export const QUALITY = 90;
const FALLBACK = { sizes: '(max-width: 900px) 100vw, 1220px', min: 320, max: 1220 };
const MEASURED = JSON.parse(fs.readFileSync(path.join(here, 'image-sizes.json'), 'utf8'));

// pixel width straight from the file header (PNG, JPEG, WebP, AVIF), no dependencies
function sourceWidth(file) {
  let b;
  try { b = fs.readFileSync(file); } catch { return 0; }
  if (b.readUInt32BE(0) === 0x89504e47) return b.readUInt32BE(16);
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return b.readUInt16BE(i + 7);
      i += 2 + b.readUInt16BE(i + 2);
    }
    return 0;
  }
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const t = b.toString('ascii', 12, 16);
    if (t === 'VP8X') return 1 + b.readUIntLE(24, 3);
    if (t === 'VP8L') return 1 + (b.readUInt16LE(21) & 0x3fff);
    if (t === 'VP8 ') return b.readUInt16LE(26) & 0x3fff;
  }
  const ispe = b.indexOf('ispe');
  if (ispe > 0) return b.readUInt32BE(ispe + 8);
  return 0;
}

const widthCache = new Map();
function widthOf(rel) {
  if (!widthCache.has(rel)) widthCache.set(rel, sourceWidth(path.join(PUBLIC, rel)));
  return widthCache.get(rel);
}

const optimized = (rel, w) => '/_next/image?url=' + encodeURIComponent('/' + rel) + '&amp;w=' + w + '&amp;q=' + QUALITY;

// Some pages build image slots in their script (Foodstash's IMAGE_MAP). Those can't take a srcset, so the
// paths listed under "__script" in image-sizes.json get one optimized size: 2x the widest the slot shows.
export function scriptImages(code, route) {
  const rules = (MEASURED[route] || {}).__script;
  if (!rules) return code;
  return code.replace(/(['"])([^'"\n]+\.(?:jpe?g|png|webp|avif))\1/gi, (all, q, src) => {
    let rel;
    try { rel = decodeURIComponent(src); } catch { return all; }
    const rule = rules.find(r => rel.startsWith(r.prefix));
    if (!rule || !widthOf(rel)) return all;
    return q + optimized(rel, rule.width).replace(/&amp;/g, '&') + q;
  });
}

export function responsiveImages(html, route) {
  const measured = MEASURED[route] || {};
  return html.replace(/<img\b[^>]*>/g, tag => {
    const m = tag.match(/\ssrc="([^"]+)"/);
    if (!m || /\ssrcset=/.test(tag)) return tag;
    const src = m[1];
    if (/^(?:[a-z]+:|\/\/|\/_next\/)/i.test(src) || !/\.(?:jpe?g|png|webp|avif)$/i.test(src)) return tag;
    let rel;
    try { rel = decodeURIComponent(src.replace(/^\.?\//, '')); } catch { return tag; }
    const natural = widthOf(rel);
    if (!natural) return tag; // not in public/: leave it exactly as written
    const fit = measured[src] || FALLBACK;
    // smallest file a 1x screen needs, up to what a 2x screen needs at the widest, never past the master
    const top = Math.min(fit.max * 2, natural);
    let list = WIDTHS.filter(w => w >= fit.min && w < top);
    const cap = WIDTHS.find(w => w >= top) || WIDTHS[WIDTHS.length - 1];
    list.push(cap);
    list = [...new Set(list)];
    const fallback = list.find(w => w >= Math.min(fit.max, natural)) || cap;
    const srcset = list.map(w => optimized(rel, w) + ' ' + w + 'w').join(', ');
    let out = tag.replace(m[0], ' src="' + optimized(rel, fallback) + '" srcset="' + srcset + '" sizes="' + fit.sizes + '"');
    if (fit.above) {
      // first screen: start loading right away
      out = out.replace(/\sloading="lazy"/, '');
      if (!/\sfetchpriority=/.test(out)) out = out.replace(/^<img/, '<img fetchpriority="high"');
    }
    return out;
  });
}
