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

export default function Shell({ children }) {
  const router = useRouter();
  const path = usePathname();
  const meta = routeOf(path);
  const ready = useRef(null);
  const vtNow = useRef(null), lastGo = useRef(0), fadeIn = useRef(false);
  const arrive = useRef(null); // where to land on the next page: its top, or the #section in the link

  // go to a page: the old one fades out, the new one fades in, the nav doesn't move
  useEffect(() => { initClickSound(); }, []);

  const go = useCallback((url) => asApp(() => {
    const to = toRoute(url);
    if (!to) { location.href = url; return; }
    const here = location.pathname + location.search;
    const [tp] = to.split('#');
    if (tp === here) { if (to.includes('#')) location.hash = to.split('#')[1]; else scrollTo({ top: 0, behavior: 'smooth' }); return; }
    arrive.current = to;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // a page change already running (clicking quickly between pages): finish it on the spot and swap
    // straight to the new page with no second fade, so nothing stacks up, flashes or replays half-way
    const busy = vtNow.current;
    if (busy) {
      const r = ready.current; ready.current = null; if (r) r();
      try { busy.skipTransition(); } catch (_) {}
    }
    // Safari's page fade flickers, so it gets the plain fade-in instead
    const safari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
    if (!document.startViewTransition || safari || reduce || busy || Date.now() - lastGo.current < 350) {
      lastGo.current = Date.now(); fadeIn.current = !reduce && !busy; router.push(to, { scroll: false }); return;
    }
    lastGo.current = Date.now();
    const html = document.documentElement;
    const vt = document.startViewTransition(() => new Promise((res) => {
      ready.current = res;
      router.push(to, { scroll: false });
      setTimeout(res, 1200); // never hold the page change longer than this
    }));
    vtNow.current = vt;
    vt.ready.then(() => { if (vtNow.current === vt) html.classList.add('bw-vt'); }, () => {});
    const off = () => { if (vtNow.current === vt) { vtNow.current = null; setTimeout(() => { if (!vtNow.current) html.classList.remove('bw-vt'); }, 120); } };
    vt.finished.then(off, off);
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
      if (fadeIn.current) {
        fadeIn.current = false;
        const pg = document.getElementById('bw-page');
        if (pg) { pg.classList.remove('bw-enter'); void pg.offsetWidth; pg.classList.add('bw-enter'); setTimeout(() => pg.classList.remove('bw-enter'), 300); }
      }
      const r = ready.current; ready.current = null;
      if (!r) return;
      // hold the fade a moment (never more than 450ms) until the images on the first screen are ready,
      // so the new page comes in whole instead of popping in piece by piece
      const page = document.getElementById('bw-page');
      const first = page ? [...page.querySelectorAll('img, video[poster]')].filter(el => {
        const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && b.width > 0;
      }).slice(0, 8) : [];
      const decode = el => {
        if (el.tagName === 'VIDEO') { const i = new Image(); i.src = el.poster; return i.decode().catch(() => {}); }
        if (el.loading === 'lazy') el.loading = 'eager';
        return el.decode ? el.decode().catch(() => {}) : Promise.resolve();
      };
      Promise.race([Promise.all(first.map(decode)), new Promise(res => setTimeout(res, 450))]).then(() => r());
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
    </div>
  );
}
