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

  var mobileOnly = !!(document.currentScript && document.currentScript.hasAttribute('data-mobile-only'));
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
    /* Phones: the same nav as desktop (one frosted bar, white pill that slides), but as wide as the footer.
       It sits in the page right above the footer, sticks to the bottom of the screen while you scroll,
       and settles flush onto the footer stack at the end (after pdepablo.com). 40px tall like the footer pills. */
    '.bw-nav.bw-mobile-only:not(.is-dock){display:none}' +
    '@media (max-width:640px){' +
      'html,body{overflow-x:clip}' + /* nothing may widen the page, or the phone zooms out and the dock drifts */
      '.bw-nav.is-dock{position:sticky;left:auto;top:auto;bottom:calc(24px + env(safe-area-inset-bottom));transform:none;' +
        'margin:80px clamp(20px,3.333vw,48px) 0;padding:4px;border-radius:10px;' +
        'background:rgba(242,242,242,.94);backdrop-filter:blur(24px) saturate(1.4);-webkit-backdrop-filter:blur(24px) saturate(1.4)}' +
      '.bw-nav.is-dock a{flex:1 1 0;min-width:0;height:32px;padding:0 4px;color:rgba(0,0,0,.4);transition:color .2s cubic-bezier(.23,1,.32,1),transform .15s cubic-bezier(.23,1,.32,1)}' +
      '.bw-nav.is-dock a:hover{color:rgba(0,0,0,.4)}' +
      '.bw-nav.is-dock a.is-on{color:#000}' +
      '.bw-nav.is-dock a:active{transform:scale(.98)}' +
      '.bw-nav.is-dock i{top:4px;border-radius:7px;box-shadow:0 1px 2px rgba(0,0,0,.05)}' +
      '.bw-nav.is-dock + .bw-footer,.bw-nav.is-dock + #bw-footer{margin-top:8px!important}' +
      '.bw-docked body::after{display:none!important}' + /* no white fade at the bottom: the dock reads on its own */
    '}' +
    '@media (max-width:360px){.bw-nav.is-dock a{font-size:13px}}' +
    '';
  document.head.appendChild(css);

  function mount() {
    var nav = document.createElement('nav');
    nav.className = 'bw-nav' + (mobileOnly ? ' bw-mobile-only' : ''); nav.setAttribute('aria-label', 'Site');
    var ind = document.createElement('i'); nav.appendChild(ind);
    var links = ITEMS.map(function (it, i) {
      var a = document.createElement('a');
      a.href = it[1]; a.textContent = it[0];
      if (i === active) { a.className = 'is-on'; a.setAttribute('aria-current', 'page'); }
      nav.appendChild(a);
      return a;
    });
    document.body.appendChild(nav);
    // On phones the nav moves into the page, just above the footer, so it can rest on the footer stack.
    var phone = matchMedia('(max-width:640px)');
    function dock() {
      var foot = document.getElementById('bw-footer');
      if (!foot && document.querySelector('script[src*="bw-footer"]')) {
        foot = document.createElement('footer'); foot.id = 'bw-footer'; document.body.appendChild(foot);
      }
      if (phone.matches && foot) {
        if (nav.nextElementSibling !== foot) foot.parentNode.insertBefore(nav, foot);
        nav.classList.add('is-dock'); document.documentElement.classList.add('bw-docked');
        // pages that push the footer to the bottom (margin-top:auto) push the dock down with it
        var pd = getComputedStyle(foot.parentNode).display;
        nav.style.marginTop = /flex|grid/.test(pd) && /auto/.test(foot.getAttribute('style') + [].map.call(document.querySelectorAll('style'), function (t) { return /#bw-footer\s*\{[^}]*margin-top:\s*auto/.test(t.textContent) ? 'auto' : ''; }).join('')) ? 'auto' : '';
      } else {
        nav.classList.remove('is-dock'); document.documentElement.classList.remove('bw-docked'); nav.style.marginTop = '';
        if (nav.parentNode !== document.body || nav.nextElementSibling) document.body.appendChild(nav);
      }
    }
    dock();
    if (phone.addEventListener) phone.addEventListener('change', dock); else phone.addListener(dock);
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
        var here = location.pathname.replace(/index(\.html)?$/, '').replace(/\.html$/, '');
        var there = new URL(a.href).pathname.replace(/index(\.html)?$/, '').replace(/\.html$/, '');
        if (i === active && here === there) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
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
