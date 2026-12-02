/* Bottom pill nav (Work / About / Playground / Writings), after pedroajo.com.
   Drop <script src="bw-nav.js" defer></script> into a page; it replaces the old floating nav. */
(function () {
  var ITEMS = [
    ['Work', 'index.html', /(^\/$|index|home|foodstash|mec|refinery|tcs|devices)/],
    ['About', 'about.html', /about/],
    ['Playground', 'playground.html', /playground|posters/],
    ['Writings', 'writings.html', /writing/],
  ];
  var path = location.pathname.toLowerCase();
  var active = 0;
  ITEMS.forEach(function (it, i) { if (it[2].test(path)) active = i; });
  if (/^\/?$|\/$/.test(path)) active = 0;

  var css = document.createElement('style');
  css.textContent =
    '.nav-wrapper,.mobile-nav-pill,.mobile-nav-overlay{display:none!important}' +
    '.bw-nav{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:1000;display:flex;padding:5px;border-radius:20px;' +
      'background:rgba(222,222,222,.5);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}' +
    '.bw-nav a{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;height:40px;padding:0 20px;' +
      'font:500 12px/1 "Geist","Geist RF",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.02em;text-transform:uppercase;' +
      'color:rgba(0,0,0,.25);text-decoration:none;transition:color .15s cubic-bezier(.4,0,.2,1);-webkit-tap-highlight-color:transparent}' +
    '.bw-nav a:hover{color:rgba(0,0,0,.55)}' +
    '.bw-nav a.is-on{color:#000}' +
    '.bw-nav i{position:absolute;z-index:0;top:5px;left:0;height:40px;border-radius:15px;background:#fff;' +
      'transition:transform .3s cubic-bezier(.22,1,.36,1),width .3s cubic-bezier(.22,1,.36,1)}' +
    '@media (max-width:480px){.bw-nav{bottom:20px}.bw-nav a{padding:0 14px;font-size:11px}}';
  document.head.appendChild(css);

  function mount() {
    var nav = document.createElement('nav');
    nav.className = 'bw-nav'; nav.setAttribute('aria-label', 'Site');
    var ind = document.createElement('i'); nav.appendChild(ind);
    var links = ITEMS.map(function (it, i) {
      var a = document.createElement('a');
      a.href = it[1]; a.textContent = it[0];
      if (i === active) { a.className = 'is-on'; a.setAttribute('aria-current', 'page'); }
      nav.appendChild(a);
      return a;
    });
    document.body.appendChild(nav);
    function place(i, instant) {
      var a = links[i];
      if (instant) ind.style.transition = 'none';
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
    }
    place(active, true);
    addEventListener('resize', function () { place(active, true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(active, true); });
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (i === active) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
        links[active].classList.remove('is-on'); a.classList.add('is-on'); active = i;
        place(i);
        var href = a.getAttribute('href');
        setTimeout(function () {
          if (typeof window.navigateTo === 'function') { window.navigateTo(href); return; }
          var ov = document.getElementById('page-overlay');
          if (ov) { ov.style.transition = 'opacity .25s'; ov.style.opacity = '1'; ov.style.pointerEvents = 'all'; }
          setTimeout(function () { location.href = href; }, ov ? 200 : 0);
        }, 220);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
