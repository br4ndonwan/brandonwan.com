/* Makes moving around the site feel instant.
   - Fetches the other pages' HTML in the background once this page has settled (tiny, ~50 KB each).
   - When you hover or touch a link or a project card, the page behind it starts loading before you click.
     In Chrome and Edge it is fully pre-rendered, so the click just swaps it in.
   Loaded in <head> right after gate.js on every page. */
(function () {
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
