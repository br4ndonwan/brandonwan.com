/* Turns the hand-made HTML pages into the data the app renders.
   Each page keeps its own markup, styles and scripts exactly as written; only the shared pieces
   (password gate, nav, footer, page changes) move into the app itself.
   Runs before every build:  node tools/convert.mjs <folder with the .html pages> */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { responsiveImages, scriptImages } from './images.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(process.argv[2] || path.join(here, '..', 'site'));
const OUT = path.join(here, '..', 'content');
fs.mkdirSync(OUT, { recursive: true });

// route -> source file
const PAGES = {
  index: 'index.html', about: 'about.html', playground: 'playground.html', writings: 'writings.html',
  'writing-tcs': 'writing-tcs.html', 'writing-hurricane': 'writing-hurricane.html',
  'writing-design-twitter': 'writing-design-twitter.html', 'writing-polar-express': 'writing-polar-express.html',
  refinery: 'refinery.html', mec: 'mec.html', veritas: 'veritas.html', tcs: 'tcs.html', yeezy: 'yeezy.html', maestro: 'maestro.html',
  foodstash: 'foodstash.html', devices: 'devices.html',
};
const ROUTES = new Set(Object.keys(PAGES).filter(r => r !== 'index'));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const unescape = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

// about.html?x -> /about?x, index.html -> /, everything else (assets, other sites) stays as it is
function cleanUrl(u) {
  const m = u.match(/^(?:\.\/)?([a-z0-9-]+)\.html([?#].*)?$/);
  if (!m) return u;
  const [, name, rest = ''] = m;
  if (name === 'index') return '/' + rest;
  if (name === 'posters') return '/playground' + rest;
  if (ROUTES.has(name)) return '/' + name + rest;
  return u;
}
function fixLinks(s) {
  s = s.replace(/href="([a-z0-9-]+\.html[^"]*)"/g, (_, u) => 'href="' + cleanUrl(u) + '"');
  s = s.replace(/(navigateTo|mobileNavigate)\((['"])([a-z0-9-]+\.html[^'"]*)\2\)/g, (_, f, q, u) => f + '(' + q + cleanUrl(u) + q + ')');
  s = s.replace(/url:\s*'([a-z0-9-]+\.html[^']*)'/g, (_, u) => "url: '" + cleanUrl(u) + "'");
  return s;
}
function attr(tag, name) {
  const m = tag.match(new RegExp('\\s' + esc(name) + '(?:="([^"]*)")?(?=[\\s>/])'));
  if (!m) return null;
  return m[1] !== undefined ? m[1] : '';
}

const routes = {};
for (const [route, file] of Object.entries(PAGES)) {
  const src = fs.readFileSync(path.join(SRC, file), 'utf8');
  const head = src.slice(0, src.indexOf('<body'));
  const bodyTag = src.match(/<body[^>]*>/)[0];
  const body = src.slice(src.indexOf(bodyTag) + bodyTag.length, src.lastIndexOf('</body>'));
  const htmlTag = src.match(/<html[^>]*>/)[0];

  const title = unescape(head.match(/<title>([\s\S]*?)<\/title>/)[1].trim());
  const metas = {};
  for (const m of head.matchAll(/<meta\s+(name|property)="([^"]+)"\s+content="([^"]*)"/g)) metas[m[2]] = unescape(m[3]);

  // styles: every <style> in the head and body, in order
  let css = [...(head + body).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  // selectors hanging off <body class> or <html data-*> become plain body/html: the CSS only exists while its page is shown
  const bodyClass = attr(bodyTag, 'class') || '';
  for (const c of bodyClass.split(/\s+/).filter(Boolean)) css = css.replace(new RegExp('body\\.' + esc(c) + '(?![\\w-])', 'g'), 'body');
  const htmlAttrs = Object.fromEntries([...htmlTag.matchAll(/\s(data-[\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
  for (const [k, v] of Object.entries(htmlAttrs)) {
    css = css.replace(new RegExp('html\\[' + esc(k) + '=["\']?' + esc(v) + '["\']?\\]', 'g'), 'html');
    css = css.replace(new RegExp('(?<![\\w\\]-])\\[' + esc(k) + '=["\']?' + esc(v) + '["\']?\\]', 'g'), ':root');
  }
  css = fixLinks(css);

  // the nav script tag says how the page's nav behaves
  const navTag = (src.match(/<script[^>]*src="bw-nav\.js"[^>]*>/) || [''])[0];
  const caseNav = attr(navTag, 'data-case') !== null;
  const mobileOnly = attr(navTag, 'data-mobile-only') !== null;
  const back = cleanUrl(attr(navTag, 'data-back') || '/');

  // inline scripts run on the client each time the page is shown
  const scripts = [];
  for (const m of body.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const a = m[1] || '';
    if (a.includes('src=')) continue;
    const t = attr('<x' + a + '>', 'type');
    if (t && t !== 'text/javascript' && t !== 'module') continue;
    scripts.push(m[2]);
  }
  let code = scripts.join('\n;\n').split('window.location.href = url;').join('window.__bwGo(url);');
  code = fixLinks(code);
  code = scriptImages(code, route);

  // markup: the body without scripts, styles, comments or the footer slot (the app draws the footer)
  let html = body
    .replace(/<script(\s[^>]*)?>[\s\S]*?<\/script>/g, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
    .replace(/<footer id="bw-footer"><\/footer>/g, '')
    .replace(/<!--(?!\[)[\s\S]*?-->/g, '');
  html = fixLinks(html).replace(/\n\s*\n+/g, '\n').trim();
  html = responsiveImages(html, route);
  // the old nav, menu and footer are still in the markup for the pages' scripts but never shown; keep
  // search engines from quoting them in results
  html = html.replace(/<(div|span|nav|footer)(\s[^>]*class="(?:nav-wrapper|mobile-nav-pill|mobile-nav-overlay|site-footer)[" ])/g, '<$1 data-nosnippet$2');

  const footAuto = /#bw-footer\s*\{[^}]*margin-top:\s*auto/.test(css);
  fs.writeFileSync(path.join(OUT, route + '.json'), JSON.stringify({ route, title, metas, css, html, code, bodyClass, htmlAttrs, caseNav, mobileOnly, back, footAuto }));
  routes[route] = { caseNav, mobileOnly, footAuto, back };
  console.log(route.padEnd(18), 'css', (css.length / 1024 | 0) + 'KB', ' html', (html.length / 1024 | 0) + 'KB', ' js', (code.length / 1024 | 0) + 'KB');
}
fs.writeFileSync(path.join(OUT, 'routes.json'), JSON.stringify(routes, null, 1));
