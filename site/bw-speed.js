/* Makes moving around the site feel instant.
   - Fetches the other pages' HTML in the background once this page has settled (tiny, ~50 KB each).
   - When you hover or touch a link or a project card, the page behind it starts loading before you click.
     In Chrome and Edge it is fully pre-rendered, so the click just swaps it in.
   Loaded in <head> right after gate.js on every page. */
(function () {
  // Page changes: the nav stays put while the page under it fades over (after pedroajo.com).
  // Chrome, Edge and Safari 18.2+; other browsers just change page as before.
  var vt = document.createElement('style');
  vt.textContent =
    '@view-transition{navigation:auto}' +
    '::view-transition-old(root){animation:bw-vt-out .18s cubic-bezier(.23,1,.32,1) both}' +
    '::view-transition-new(root){animation:bw-vt-in .26s cubic-bezier(.23,1,.32,1) both}' +
    '::view-transition-group(bw-nav){animation-duration:.26s;animation-timing-function:cubic-bezier(.77,0,.175,1)}' +
    '::view-transition-old(bw-nav){animation:none;opacity:0}' +
    '::view-transition-new(bw-nav){animation:none}' +
    '@keyframes bw-vt-out{to{opacity:0}}' +
    '@keyframes bw-vt-in{from{opacity:0;transform:translateY(4px)}}' +
    '@media (prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}' +
    // arriving from another page: the page fade is the entrance, so what's already on screen skips its own
    // fade-in (otherwise it shows up, then animates in again). The nav keeps its slide.
    'html.bw-vt :not(.bw-nav):not(.bw-nav *){transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important}';
  document.head.appendChild(vt);
  addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    var h = document.documentElement; h.classList.add('bw-vt');
    var off = function () { setTimeout(function () { h.classList.remove('bw-vt'); }, 120); };
    e.viewTransition.finished.then(off, off);
  });

  var PAGES = ['/', '/about.html', '/playground.html', '/writings.html', '/refinery.html', '/mec.html', '/tcs.html'];
  var canSpeculate = !!(window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'));
  var done = {};

  // the font every page uses, so text never waits for it
  var f = document.createElement('link');
  f.rel = 'preload'; f.as = 'font'; f.type = 'font/woff2'; f.href = 'FONT/Geist-Regular.woff2'; f.crossOrigin = 'anonymous';
  document.head.appendChild(f);

  function norm(url) {
    try { var u = new URL(url, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    if (/\.(pdf|png|jpe?g|mp4|mov|zip)$/i.test(u.pathname)) return null;
    if (u.pathname === location.pathname) return null;
    return u.pathname + u.search;
  }
  function rules(type, urls) {
    var s = document.createElement('script');
    s.type = 'speculationrules';
    var r = {}; r[type] = [{ source: 'list', urls: urls }];
    s.textContent = JSON.stringify(r);
    document.head.appendChild(s);
  }
  function prefetch(url) {
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = url; document.head.appendChild(l);
  }
  // hover / touch: get the page ready before the click lands
  function warm(url) {
    url = norm(url); if (!url || done[url] === 'render') return;
    if (canSpeculate) rules('prerender', [url]); else if (!done[url]) prefetch(url);
    done[url] = 'render';
  }
  function target(el) {
    for (; el && el !== document; el = el.parentNode) {
      if (el.tagName === 'A' && el.href && el.target !== '_blank' && !el.hasAttribute('download')) return el.href;
      var oc = el.getAttribute && el.getAttribute('onclick');
      var m = oc && oc.match(/navigateTo\(\s*['"]([^'"]+)['"]/);
      if (m) return m[1];
    }
    return null;
  }
  var timer;
  document.addEventListener('pointerover', function (e) {
    var url = target(e.target); if (!url) return;
    clearTimeout(timer); timer = setTimeout(function () { warm(url); }, 60);
  }, { passive: true });
  document.addEventListener('pointerout', function () { clearTimeout(timer); }, { passive: true });
  document.addEventListener('touchstart', function (e) { var url = target(e.target); if (url) warm(url); }, { passive: true });

  // once this page has finished loading, quietly fetch the other pages' HTML
  function idle() {
    var urls = PAGES.map(norm).filter(Boolean);
    if (canSpeculate) rules('prefetch', urls); else urls.forEach(function (u) { if (!done[u]) { prefetch(u); done[u] = 'fetch'; } });
  }
  var go = function () { setTimeout(function () { window.requestIdleCallback ? requestIdleCallback(idle, { timeout: 3000 }) : idle(); }, 800); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
