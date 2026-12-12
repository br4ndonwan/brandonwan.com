/* Top pill nav (Work / About / Playground / Writings), after pedroajo.com.
   Drop <script src="bw-nav.js" defer></script> into a page; it replaces the old floating nav. */
(function () {
  var ITEMS = [
    ['Work', '/', /(^\/$|index|home|foodstash|mec|refinery|tcs|devices)/],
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
    '.bw-nav{position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:1000;display:flex;padding:5px;border-radius:10px;' +
      'background:rgba(242,242,242,.5);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}' +
    '.bw-nav a{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;height:32px;padding:0 20px;' +
      'font:400 14px/1 "Geist","Geist RF",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.02em;' +
      'color:rgba(0,0,0,.25);text-decoration:none;transition:color .15s cubic-bezier(.4,0,.2,1);-webkit-tap-highlight-color:transparent}' +
    '.bw-nav a:hover{color:rgba(0,0,0,.55)}' +
    '.bw-nav a.is-on{color:#000}' +
    '.bw-nav i{position:absolute;z-index:0;top:5px;left:0;height:32px;border-radius:10px;background:#fff;' +
      'transition:transform .3s cubic-bezier(.22,1,.36,1),width .3s cubic-bezier(.22,1,.36,1)}' +
    /* Phones: the nav becomes a dock of separate frosted pills at the bottom, in thumb reach (after pdepablo.com). */
    '@media (max-width:640px){' +
      'html,body{overflow-x:clip}' + /* nothing may widen the page, or the phone zooms out and the dock drifts */
      '.bw-nav{top:auto;bottom:calc(14px + env(safe-area-inset-bottom));gap:6px;padding:0;border-radius:0;background:none;backdrop-filter:none;-webkit-backdrop-filter:none}' +
      '.bw-nav i{display:none}' +
      '.bw-nav a{height:44px;padding:0 16px;border-radius:22px;font-size:15px;color:rgba(0,0,0,.42);' +
        'background:rgba(238,238,238,.8);backdrop-filter:blur(20px) saturate(1.4);-webkit-backdrop-filter:blur(20px) saturate(1.4);' +
        'box-shadow:inset 0 0 0 .5px rgba(0,0,0,.06),0 6px 20px rgba(0,0,0,.06);' +
        'transition:background-color .2s cubic-bezier(.23,1,.32,1),color .2s cubic-bezier(.23,1,.32,1),box-shadow .2s cubic-bezier(.23,1,.32,1),transform .15s cubic-bezier(.23,1,.32,1)}' +
      '.bw-nav a:hover{color:rgba(0,0,0,.42)}' +
      '.bw-nav a.is-on{color:#000;background:rgba(255,255,255,.94);box-shadow:inset 0 0 0 .5px rgba(0,0,0,.08),0 6px 20px rgba(0,0,0,.08)}' +
      '.bw-nav a:active{transform:scale(.98)}' +
      '.bw-nav-space{display:block;height:calc(76px + env(safe-area-inset-bottom))}' +
    '}' +
    '@media (max-width:370px){.bw-nav{gap:4px}.bw-nav a{padding:0 12px;font-size:14px}}' +
    '.bw-nav-space{display:none}';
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
    var space = document.createElement('div'); space.className = 'bw-nav-space'; space.setAttribute('aria-hidden', 'true'); document.body.appendChild(space);
    function place(i, instant) {
      var a = links[i];
      if (instant) ind.style.transition = 'none';
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
    }
    // The indicator carries over between pages: the last page saves where it was,
    // this page starts it there and slides it home, so the nav reads as one continuous piece.
    var KEY = 'bw-nav-from';
    function arrive() {
    var from = null;
    try { from = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (_) {}
    if (from && Date.now() - from.t < 4000 && from.i !== active && links[from.i]) {
      ind.style.transition = 'none';
      ind.style.width = from.w + 'px';
      ind.style.transform = 'translateX(' + from.x + 'px)';
      links[active].classList.remove('is-on'); links[from.i].classList.add('is-on');
      void ind.offsetWidth; ind.style.transition = '';
      var go = function () { requestAnimationFrame(function () {
        links[from.i].classList.remove('is-on'); links[active].classList.add('is-on'); place(active);
      }); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
    } else {
      place(active, true);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(active, true); });
    }
    }
    // a page that was pre-rendered on hover is shown the moment you click, so start the slide then
    if (document.prerendering) { place(active, true); document.addEventListener('prerenderingchange', arrive, { once: true }); }
    else arrive();
    addEventListener('resize', function () { place(active, true); });

    var leaving = -1;
    function save() {
      if (leaving < 0) return;
      var m = new DOMMatrixReadOnly(getComputedStyle(ind).transform);
      try { sessionStorage.setItem(KEY, JSON.stringify({ i: leaving, x: m.m41, w: ind.getBoundingClientRect().width, t: Date.now() })); } catch (_) {}
    }
    addEventListener('pagehide', save);
    // coming back with the back button: put the indicator where this page belongs
    addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      links.forEach(function (a) { a.classList.remove('is-on'); });
      active = home; leaving = -1; links[active].classList.add('is-on'); place(active, true);
    });
    var home = active;

    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (i === active) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
        leaving = home;
        links[active].classList.remove('is-on'); a.classList.add('is-on'); active = i;
        place(i);
        save(); location.href = a.getAttribute('href');
      });
    });
    // other links on the page (cards, back links) also leave straight away, with no white fade
    window.navigateTo = (function (orig) {
      return function (url) {
        if (url === 'foodstash.html' && orig) return orig(url);
        location.href = url;
      };
    })(window.navigateTo);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
