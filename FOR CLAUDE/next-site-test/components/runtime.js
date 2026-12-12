/* Runs a page's own scripts as if the page had just loaded, and cleans up after them when you leave.

   The pages were written as separate HTML documents, so their scripts assume a fresh page: they add
   listeners to window and document, start timers and observers, and wait for "load". In an app the
   document never reloads, so everything a page's code starts is recorded and stopped when you move on.
   Only the page's own code is followed (its scripts, and anything they schedule or listen for), so the
   app shell and Next.js itself are never touched. */

let current = null;          // the page on screen
let installed = false;
const wrapped = new WeakMap(); // page listener -> the wrapper actually registered

const live = ctx => ctx && !ctx.dead;
const inside = () => current && current.inside > 0 ? current : null;

// call a page callback "inside" its page, so whatever it starts is recorded too
function within(ctx, fn, self, args) {
  if (!live(ctx)) return;
  ctx.inside++;
  try { return fn.apply(self, args); } finally { ctx.inside--; }
}

function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const P = EventTarget.prototype, add = P.addEventListener, rm = P.removeEventListener;

  P.addEventListener = function (type, fn, opts) {
    const ctx = inside();
    if (!ctx || !fn) return add.call(this, type, fn, opts);
    // the page is already loaded: "DOMContentLoaded" and a late "load" fire straight away
    if ((type === 'DOMContentLoaded' && document.readyState !== 'loading') ||
        (type === 'load' && this === window && document.readyState === 'complete')) {
      const call = typeof fn === 'function' ? fn : fn.handleEvent.bind(fn), self = this;
      setTimeout(() => within(ctx, call, self, [new Event(type)]), 0);
      return;
    }
    const call = typeof fn === 'function' ? fn : (e) => fn.handleEvent(e);
    const w = function (...a) { return within(ctx, call, this, a); };
    let byType = wrapped.get(fn); if (!byType) wrapped.set(fn, byType = new Map());
    byType.set(type + '|' + (opts === true || (opts && opts.capture) ? 1 : 0), w);
    if (!(this instanceof Node && ctx.root && ctx.root.contains(this))) ctx.listeners.push([this, type, w, opts]);
    return add.call(this, type, w, opts);
  };
  P.removeEventListener = function (type, fn, opts) {
    const byType = fn && wrapped.get(fn);
    const w = byType && byType.get(type + '|' + (opts === true || (opts && opts.capture) ? 1 : 0));
    return rm.call(this, type, w || fn, opts);
  };

  // timers started by page code: intervals stop when you leave, and a timeout or frame that comes due
  // after you've left does nothing
  const si = window.setInterval, st = window.setTimeout, raf = window.requestAnimationFrame;
  window.setInterval = function (fn, ms, ...a) {
    const ctx = inside();
    if (!ctx || typeof fn !== 'function') return si.call(window, fn, ms, ...a);
    const id = si.call(window, (...x) => within(ctx, fn, window, x), ms, ...a);
    ctx.intervals.push(id); return id;
  };
  window.setTimeout = function (fn, ms, ...a) {
    const ctx = inside();
    if (!ctx || typeof fn !== 'function') return st.call(window, fn, ms, ...a);
    return st.call(window, (...x) => within(ctx, fn, window, x), ms, ...a);
  };
  window.requestAnimationFrame = function (fn) {
    const ctx = inside();
    if (!ctx) return raf.call(window, fn);
    return raf.call(window, t => within(ctx, fn, window, [t]));
  };

  // observers a page makes are disconnected when you leave
  for (const name of ['IntersectionObserver', 'ResizeObserver', 'MutationObserver']) {
    const C = window[name]; if (!C) continue;
    const W = function (cb, ...a) {
      const ctx = inside();
      if (!ctx) return new C(cb, ...a);
      const o = new C(function (...x) { return within(ctx, cb, this, x); }, ...a);
      ctx.observers.push(o); return o;
    };
    W.prototype = C.prototype; Object.setPrototypeOf(W, C);
    window[name] = W;
  }

  // sounds a page makes (new Audio) are paused when you leave
  const A = window.Audio;
  if (A) {
    const W = function (...a) { const o = new A(...a); const ctx = inside(); if (ctx) ctx.media.push(o); return o; };
    W.prototype = A.prototype; Object.setPrototypeOf(W, A);
    window.Audio = W;
  }
}

const APP_CLASS = /^bw-/;  // classes the app sets on <html> (bw-docked, bw-vt, bw-locked)

export function startPage({ root, code, htmlAttrs, bodyClass }) {
  install();
  const html = document.documentElement, body = document.body;
  const ctx = {
    root, listeners: [], intervals: [], observers: [], media: [], dead: false, inside: 0,
    htmlClass: html.className, bodyClass: body.className, htmlStyle: html.getAttribute('style'), bodyStyle: body.getAttribute('style'),
    bodyKids: new Set(body.children), htmlAttrs: htmlAttrs || {},
  };
  current = ctx;
  for (const [k, v] of Object.entries(ctx.htmlAttrs)) html.setAttribute(k, v);
  if (bodyClass) bodyClass.split(/\s+/).forEach(c => c && body.classList.add(c));

  if (code && code.trim()) {
    // the page's scripts run in one block, so their names stay to themselves and a second visit
    // doesn't trip over the first, while their functions are still reachable from onclick="..."
    const s = document.createElement('script');
    s.textContent = '{\n' + code + '\n}';
    ctx.inside++;
    try { document.head.appendChild(s); } finally { ctx.inside--; s.remove(); }
  }
  return ctx;
}

// app code (a page change) that a page's handler happens to call runs as the app, not as the page
export function asApp(fn) {
  const was = current; current = null;
  try { return fn(); } finally { current = was; }
}

// run app-side code (like the case study dock) as part of the page, so it's cleaned up with it
export function asPage(ctx, fn) { return within(ctx, fn, null, []); }

export function endPage(ctx) {
  if (!ctx || ctx.dead) return;
  ctx.dead = true;
  if (current === ctx) current = null;
  const rm = EventTarget.prototype.removeEventListener;
  for (const [t, type, w, opts] of ctx.listeners) { try { rm.call(t, type, w, opts); } catch (_) {} }
  ctx.intervals.forEach(id => clearInterval(id));
  ctx.observers.forEach(o => { try { o.disconnect(); } catch (_) {} });
  ctx.media.forEach(m => { try { m.pause(); } catch (_) {} });
  if (ctx.root) ctx.root.querySelectorAll('video, audio').forEach(m => { try { m.pause(); } catch (_) {} });

  const html = document.documentElement, body = document.body;
  // anything the page hung on <body> (a menu, a panel, the case study dock) goes with it
  [...body.children].forEach(el => {
    if (ctx.bodyKids.has(el) || el.tagName === 'SCRIPT' || el.tagName.includes('-') || el.hasAttribute('data-bw-keep')) return;
    if (Object.keys(el).some(k => k.startsWith('__react'))) return; // React's own (Next.js parts), never ours to remove
    el.remove();
  });
  // <html> and <body> go back to how they were, keeping what the app itself has set since
  const appNow = [...html.classList].filter(c => APP_CLASS.test(c));
  const base = (ctx.htmlClass || '').split(/\s+/).filter(c => c && !APP_CLASS.test(c));
  html.className = [...base, ...appNow].join(' ');
  body.className = ctx.bodyClass;
  ctx.htmlStyle == null ? html.removeAttribute('style') : html.setAttribute('style', ctx.htmlStyle);
  ctx.bodyStyle == null ? body.removeAttribute('style') : body.setAttribute('style', ctx.bodyStyle);
  for (const k of Object.keys(ctx.htmlAttrs)) html.removeAttribute(k);
}
