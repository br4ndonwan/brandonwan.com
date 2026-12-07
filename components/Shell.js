'use client';
/* The part of the site that never reloads: the nav, the footer, and the page change itself.
   Clicking anything that goes to another page (links, project cards, Back) swaps just the page in the
   middle. Pages are fetched ahead of time when you point at a link, and the swap is the same quick fade
   as before, with the nav staying put. */
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import Nav from './Nav';
import Footer from './Footer';
import ROUTES from '../content/routes.json';
import { asApp } from './runtime';
import { initClickSound } from './clickSound';
import { initVideoPause } from './videoPause';
import './hoverPill';

const NAMES = new Set(Object.keys(ROUTES).filter(r => r !== 'index'));
const MAIN = ['/', '/about', '/playground', '/writings', '/refinery', '/mec', '/tcs'];

// "about.html?x", "/about", "index.html" -> "/about?x" or "/"; null for anything that isn't a page here
export function toRoute(url) {
  let u; try { u = new URL(url, location.href); } catch (_) { return null; }
  if (u.origin !== location.origin) return null;
  let p = u.pathname.replace(/\/+$/, '') || '/';
  p = p.replace(/\.html$/, '');
  if (p === '/index') p = '/';
  if (p === '/posters') p = '/playground';
  if (p !== '/' && !NAMES.has(p.slice(1))) return null;
  return p + u.search + u.hash;
}
const routeOf = (path) => { const k = (path.replace(/^\//, '') || 'index'); return ROUTES[k] || ROUTES.index; };

// the cover used for page changes (part of the shell, so a page swap never removes it)
function cover() {
  let c = document.getElementById('bw-cover');
  if (!c.style.background) {
    const bg = getComputedStyle(document.body).backgroundColor;
    c.style.background = !bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent' ? '#fff' : bg;
  }
  return c;
}

export default function Shell({ children }) {
  const router = useRouter();
  const path = usePathname();
  const meta = routeOf(path);
  const ready = useRef(null);
  const seqRef = useRef(0);
  const arrive = useRef(null); // where to land on the next page: its top, or the #section in the link

  // go to a page: the old one fades out, the new one fades in, the nav doesn't move
  useEffect(() => { initClickSound(); initVideoPause(); }, []);

  const go = useCallback((url) => asApp(() => {
    const to = toRoute(url);
    if (!to) { location.href = url; return; }
    const here = location.pathname + location.search;
    const [tp] = to.split('#');
    if (tp === here) { if (to.includes('#')) location.hash = to.split('#')[1]; else scrollTo({ top: 0, behavior: 'smooth' }); return; }
    arrive.current = to;
    // Every browser (Safari included) gets the same simple, glitch-proof change: a cover in the page's own
    // colour fades over the old page (the nav stays above it), the new page is swapped and settled behind
    // it (scrolled to the top, first images decoded, layout done), then the cover fades away. Clicking
    // again mid-change just swaps the page behind the cover; only the last one fades in.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = cover(), seq = ++seqRef.current, wasUp = c.classList.contains('on');
    c.style.transitionDuration = reduce ? '0s' : '.16s';
    c.classList.add('on');
    const lift = () => {
      if (seq !== seqRef.current) return;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (seq !== seqRef.current) return;
        c.style.transitionDuration = reduce ? '0s' : '.3s'; c.classList.remove('on');
      }));
    };
    setTimeout(() => {
      if (seq !== seqRef.current) return;
      ready.current = lift;
      router.push(to, { scroll: false });
      setTimeout(lift, 1600); // never hold the cover longer than this
    }, wasUp || reduce ? 0 : 170);
  }), [router]);

  // pages tell the shell when they're on screen (ends the fade)
  useEffect(() => {
    window.__bwGo = go;
    window.__bwPageReady = () => {
      // a new page always opens at the top (or at the section the link points to); back and forward keep
      // the browser's own spot
      const to = arrive.current; arrive.current = null;
      if (to) {
        const id = to.includes('#') ? decodeURIComponent(to.split('#')[1]) : '';
        const el = id && document.getElementById(id);
        window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : 0, left: 0, behavior: 'instant' });
      }
      const r = ready.current; ready.current = null;
      if (!r) return;
      // hold the fade a moment (never more than 450ms) until the images on the first screen are ready,
      // so the new page comes in whole instead of popping in piece by piece
      const page = document.getElementById('bw-page');
      // Safari can take a moment to paint a video's poster, showing black or grey first; painting the same
      // (already loaded) poster as the video's background means the frame is never empty
      if (page) page.querySelectorAll('video[poster]').forEach(v => {
        if (v.style.backgroundImage) return;
        v.style.backgroundImage = 'url("' + v.getAttribute('poster') + '")';
        v.style.backgroundSize = 'cover'; v.style.backgroundPosition = 'center'; v.style.backgroundRepeat = 'no-repeat';
      });
      const first = page ? [...page.querySelectorAll('img, video[poster]')].filter(el => {
        const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && b.width > 0;
      }).slice(0, 8) : [];
      const decode = el => {
        if (el.tagName === 'VIDEO') { const i = new Image(); i.src = el.poster; return i.decode().catch(() => {}); }
        if (el.loading === 'lazy') el.loading = 'eager';
        return el.decode ? el.decode().catch(() => {}) : Promise.resolve();
      };
      Promise.race([Promise.all(first.map(decode)), new Promise(res => setTimeout(res, 700))]).then(() => r());
    };
  }, [go]);

  // any click on a link or a card that leads to another page here becomes a page swap
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      const to = toRoute(a.href);
      if (!to) return;
      e.preventDefault();
      go(to);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [go]);

  // get the next page ready before the click: when you point at a link, and quietly after load
  useEffect(() => {
    const seen = new Set();
    const warm = (url) => { const to = url && toRoute(url); if (!to) return; const p = to.split(/[?#]/)[0]; if (seen.has(p)) return; seen.add(p); router.prefetch(p); };
    const target = (el) => {
      for (; el && el !== document; el = el.parentNode) {
        if (el.tagName === 'A' && el.href && el.target !== '_blank') return el.href;
        const oc = el.getAttribute && el.getAttribute('onclick');
        const m = oc && oc.match(/(?:navigateTo|mobileNavigate)\(\s*['"]([^'"]+)['"]/);
        if (m) return m[1];
      }
      return null;
    };
    let t;
    const over = (e) => { const u = target(e.target); if (!u) return; clearTimeout(t); t = setTimeout(() => warm(u), 60); };
    const touch = (e) => warm(target(e.target));
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('touchstart', touch, { passive: true });
    const idle = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => MAIN.forEach(warm)), 1500);
    return () => { document.removeEventListener('pointerover', over); document.removeEventListener('touchstart', touch); clearTimeout(idle); };
  }, [router]);

  // one wrapper that lays out like it isn't there, so each page still sits straight in <body> for its CSS
  return (
    <div id="bw-app" style={{ display: 'contents' }}>
      {children}
      <Nav path={path} hidden={meta.caseNav} footAuto={meta.footAuto} go={go} />
      <Footer />
      <div id="bw-cover" aria-hidden="true" data-bw-keep="" />
    </div>
  );
}
