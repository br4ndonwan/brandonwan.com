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

  var me = document.currentScript;
  var mobileOnly = !!(me && me.hasAttribute('data-mobile-only'));
  // Case studies: on phones the dock becomes Back + the section you're in (data-case on the script tag).
  var caseNav = !!(me && me.hasAttribute('data-case'));
  var CSV = parseInt(new URLSearchParams(location.search).get('csnav'), 10) || 2; /* jump interaction, see FOR CLAUDE/case-nav-lab.html */
  var MOVE = 'cubic-bezier(.77,0,.175,1)', OUT = 'cubic-bezier(.23,1,.32,1)';
  var css = document.createElement('style');
  css.textContent =
    '.nav-wrapper,.mobile-nav-pill,.mobile-nav-overlay{display:none!important}' +
    '.bw-nav{position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:1000;display:flex;padding:5px;border-radius:10px;' +
      'background:rgba(241,241,241,.5);backdrop-filter:blur(50px);-webkit-backdrop-filter:blur(50px)}' +
    '.bw-nav:not(.bw-case){view-transition-name:bw-nav}' +
    '.bw-nav a{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;height:38px;padding:0 20px;' +
      'font:400 14px/1 "Geist","Geist RF",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.02em;' +
      'color:rgba(0,0,0,.25);text-decoration:none;transition:color .15s cubic-bezier(.4,0,.2,1);-webkit-tap-highlight-color:transparent}' +
    '.bw-nav a:hover{color:rgba(0,0,0,.55)}' +
    '.bw-nav a.is-on{color:#000}' +
    '.bw-nav i{position:absolute;z-index:0;top:5px;left:0;height:38px;border-radius:10px;background:#fff;' +
      'transition:transform .24s cubic-bezier(.23,1,.32,1),width .24s cubic-bezier(.23,1,.32,1)}' +
    /* Phones: the same nav as desktop (one frosted bar, white pill that slides), but as wide as the footer.
       It sits in the page right above the footer, sticks to the bottom of the screen while you scroll,
       and settles flush onto the footer stack at the end (after pdepablo.com). 40px tall like the footer pills. */
    '.bw-nav.bw-mobile-only:not(.is-dock){display:none}' +
    '@media (max-width:640px){' +
      'html,body{overflow-x:clip}' + /* nothing may widen the page, or the phone zooms out and the dock drifts */
      '.bw-nav.is-dock{position:sticky;left:auto;top:auto;bottom:calc(24px + env(safe-area-inset-bottom));transform:none;' +
        'margin:80px clamp(20px,3.333vw,48px) 0;padding:4px;border-radius:10px;' +
        'background:rgba(229,229,229,.5);backdrop-filter:blur(50px);-webkit-backdrop-filter:blur(50px)}' +
      '.bw-nav.is-dock a{flex:1 1 0;min-width:0;height:40px;padding:0 4px;color:rgba(0,0,0,.4);transition:color .2s cubic-bezier(.23,1,.32,1),transform .15s cubic-bezier(.23,1,.32,1)}' +
      '.bw-nav.is-dock a:hover{color:rgba(0,0,0,.4)}' +
      '.bw-nav.is-dock a.is-on{color:#000}' +
      '.bw-nav.is-dock a:active{transform:scale(.98)}' +
      '.bw-nav.is-dock i{top:4px;height:40px;border-radius:7px;box-shadow:0 1px 2px rgba(0,0,0,.05)}' +
      /* case study dock: Back + current section */
      '.bw-case.is-dock{height:48px;align-items:center}' +
      '.bw-case.is-dock.cs-solo{width:max-content;margin-right:auto}' +
      '.bw-case button{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '.bw-nav.is-dock a.cs-back{flex:0 0 95px;height:40px;padding:0;border-radius:10px;background:#fff;color:rgba(0,0,0,.4)}' +
      '.cs-sec{position:relative;flex:1 1 0;min-width:0;height:32px;display:flex;align-items:center;justify-content:center;border-radius:10px;' +
        'font:400 14px/1 "Geist","Geist RF",-apple-system,BlinkMacSystemFont,sans-serif!important;letter-spacing:.02em!important;color:rgba(0,0,0,.4)!important;' +
        'transition:background-color .2s ' + OUT + ',color .2s ' + OUT + ',transform .15s ' + OUT + '}' +
      '.cs-sec:active{transform:scale(.98)}' +
      '.cs-label{display:block;max-width:calc(100% - 40px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 0}' +
      /* 1: list opens above the bar */
      '.cs-caret{position:absolute;right:14px;top:50%;width:0;height:0;margin-top:-2px;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:5px solid currentColor;opacity:.7;transition:transform .22s ' + OUT + '}' +
      '.cs-open .cs-caret{transform:rotate(180deg)}' +
      '.cs-open .cs-sec{color:#000!important}' +
      '.cs-panel{position:fixed;z-index:999;padding:4px;border-radius:10px;max-height:62vh;overflow-y:auto;overscroll-behavior:contain;' +
        'background:rgba(229,229,229,.5);backdrop-filter:blur(50px);-webkit-backdrop-filter:blur(50px);' +
        'opacity:0;transform:translateY(8px) scale(.98);transform-origin:50% 100%;pointer-events:none;' +
        'transition:opacity .18s ' + OUT + ',transform .18s ' + OUT + '}' +
      '.cs-panel.is-open{opacity:1;transform:none;pointer-events:auto;transition-duration:.24s}' +
      '.cs-panel .cs-list{position:relative}' +
      '.cs-panel button{appearance:none;border:0;background:none;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;position:relative;z-index:1;display:flex;align-items:center;width:100%;height:40px;padding:0 12px;text-align:left;' +
        'font:400 14px/1 "Geist","Geist RF",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.02em;color:rgba(0,0,0,.4);transition:color .2s ' + OUT + '}' +
      '.cs-panel button.is-on{color:#000}' +
      '.cs-panel i{position:absolute;z-index:0;left:0;right:0;top:0;height:40px;border-radius:7px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05);transition:transform .22s ' + MOVE + '}' +
      /* 2: step back and forward */
      '.cs-step{position:absolute;top:0;bottom:0;width:44px;display:flex;align-items:center;justify-content:center;transition:opacity .2s ' + OUT + '}' +
      '.cs-step.l{left:0}.cs-step.r{right:0}.cs-step[disabled]{opacity:.25;pointer-events:none}' +
      /* 3: drag across to scrub */
      '.cs-v3 .cs-sec{touch-action:pan-y;user-select:none;-webkit-user-select:none}' +
      '.cs-v3 .cs-label{transform:translateY(-3px)}' +
      '.cs-dots{position:absolute;left:0;right:0;bottom:5px;display:flex;justify-content:center;gap:4px;pointer-events:none}' +
      '.cs-dots b{width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.35;transition:opacity .2s ' + OUT + ',background-color .2s ' + OUT + '}' +
      '.cs-dots b.is-on{opacity:1;background:#000}' +
      '.cs-v3 .cs-sec.is-scrub{background:#fff;color:#000!important}' +
      /* 4: every section in a row */
      '.cs-v4 .cs-sec{justify-content:flex-start;overflow-x:auto;scrollbar-width:none;' +
        '-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)}' +
      '.cs-v4 .cs-sec::-webkit-scrollbar{display:none}' +
      '.cs-v4 .cs-sec:active{transform:none}' +
      '.cs-track{position:relative;display:flex;padding:0 6px}' +
      '.cs-track button{position:relative;z-index:1;flex:none;height:32px;padding:0 12px;white-space:nowrap;color:rgba(0,0,0,.4);transition:color .2s ' + OUT + '}' +
      '.cs-track button.is-on{color:#000}' +
      '.cs-track i{position:absolute;z-index:0;top:0;left:0;height:32px;border-radius:10px;background:#fff;transition:transform .24s ' + MOVE + ',width .24s ' + MOVE + '}' +
      '.bw-nav.is-dock + .bw-footer,.bw-nav.is-dock + #bw-footer{margin-top:8px!important}' +
      '.bw-docked body::after{display:none!important}' + /* no white fade at the bottom: the dock reads on its own */
    '}' +
    '@media (max-width:360px){.bw-nav.is-dock a{font-size:13px}}' +
    '';
  /* the same small press as the Writings rows, on anything that takes you somewhere: links, buttons, cards.
     :where() keeps it at zero weight, so a component's own press style still wins */
  css.textContent += ':where(a[href],button,[role="button"],[onclick],.project-card,.cs-next-card,.box,.dropdown-item,.mobile-nav-link):not(:disabled):active' +
    '{scale:.98;transition:scale .18s ' + OUT + '}';
  document.head.appendChild(css);

  function mount() {
    var nav = document.createElement('nav');
    nav.className = 'bw-nav' + (mobileOnly || caseNav ? ' bw-mobile-only' : '') + (caseNav ? ' bw-case cs-v' + CSV : ''); nav.setAttribute('aria-label', caseNav ? 'Case study' : 'Site');
    var ind = document.createElement('i'); if (!caseNav) nav.appendChild(ind);
    var links = caseNav ? [] : ITEMS.map(function (it, i) {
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
    if (caseNav) { buildCase(nav); return; }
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
      // pick up exactly where the last page left the pill and finish the slide in this same frame,
      // so it never sits still (no waiting on fonts or an extra frame)
      ind.style.transition = 'none';
      ind.style.width = from.w + 'px';
      ind.style.transform = 'translateX(' + from.x + 'px)';
      void ind.offsetWidth; ind.style.transition = '';
      place(active);
    } else place(active, true);
    // once the font is in, settle on the exact spot without animating again
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () {
      var done = function () { place(active, true); };
      if (getComputedStyle(ind).transitionDuration !== '0s') setTimeout(done, 260); else done();
    });
    }
    // run right before this page is first shown (also when a page that was pre-rendered on hover is
    // swapped in), so the slide starts on the very first frame
    if ('onpagereveal' in window) { place(active, true); addEventListener('pagereveal', arrive, { once: true }); }
    else if (document.prerendering) { place(active, true); document.addEventListener('prerenderingchange', arrive, { once: true }); }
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
  // ── Case study dock: Back, plus the section you're reading. Four ways to jump (?csnav=1..4) ──
  function buildCase(nav) {
    var grouped = !!document.querySelector('.echo section[data-group]');
    var secs = [{ el: document.querySelector('.echo > header'), name: 'Intro' }];
    [].forEach.call(document.querySelectorAll(grouped ? '.echo section[data-group]' : '.echo section[data-nav]'), function (el) {
      var n = grouped ? el.dataset.group : el.dataset.nav;
      if (n && secs[secs.length - 1].name !== n) secs.push({ el: el, name: n });
    });
    if (!secs[0].el) { // writings: the article header, then each heading in the piece
      secs = [{ el: document.querySelector('.page > .head') || document.querySelector('main'), name: 'Intro' }];
      [].forEach.call(document.querySelectorAll('.prose h3[id]'), function (el) { secs.push({ el: el, name: el.textContent.replace(/\.\s*$/, '') }); });
    }
    secs = secs.filter(function (s) { return s.el; });
    var N = secs.length, on = -1;

    var backTo = (me && me.getAttribute('data-back')) || '/'; // where Back goes: home for case studies, Writings for articles
    var back = document.createElement('a'); back.className = 'cs-back'; back.href = backTo; back.textContent = 'Back';
    back.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); location.href = backTo; });
    // an article with no sections to move between: just the Back button
    if (N < 2) { nav.append(back); nav.classList.add('cs-solo'); return; }
    var sec = document.createElement(CSV === 4 ? 'div' : 'button'); sec.className = 'cs-sec';
    if (CSV !== 4) sec.type = 'button';
    var label = document.createElement('span'); label.className = 'cs-label';
    nav.append(back, sec);

    function jump(i) {
      var y = i ? Math.max(0, secs[i].el.getBoundingClientRect().top + scrollY - 24) : 0;
      scrollTo({ top: y, behavior: 'smooth' });
    }
    function swap(i, dx, dy) {
      label.textContent = secs[i].name;
      if (label.animate) label.animate([{ opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: OUT });
    }
    var onChange = function () {};

    if (CSV === 1) {
      sec.append(label); var caret = document.createElement('span'); caret.className = 'cs-caret'; sec.append(caret);
      sec.setAttribute('aria-expanded', 'false');
      var panel = document.createElement('div'); panel.className = 'cs-panel'; panel.setAttribute('role', 'menu');
      var list = document.createElement('div'); list.className = 'cs-list'; panel.append(list);
      var pin = document.createElement('i'); list.append(pin);
      var rows = secs.map(function (s, i) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; b.setAttribute('role', 'menuitem');
        b.addEventListener('click', function () {
          rows.forEach(function (r, k) { r.classList.toggle('is-on', k === i); }); pin.style.transform = 'translateY(' + b.offsetTop + 'px)';
          setOpen(false); set(i); jump(i);   // act on the click; the menu fades out while the page moves
        });
        list.append(b); return b;
      });
      document.body.append(panel);
      var open = false;
      function fit() {
        var r = nav.getBoundingClientRect();
        panel.style.left = r.left + 'px'; panel.style.width = r.width + 'px';
        panel.style.bottom = (innerHeight - r.top + 8) + 'px';
      }
      function setOpen(o) {
        open = o; nav.classList.toggle('cs-open', o); sec.setAttribute('aria-expanded', o);
        if (o) {
          fit(); rows.forEach(function (r, k) { r.classList.toggle('is-on', k === on); });
          pin.style.transition = 'none'; pin.style.transform = 'translateY(' + rows[on].offsetTop + 'px)'; void pin.offsetWidth; pin.style.transition = '';
        }
        panel.classList.toggle('is-open', o);
      }
      sec.addEventListener('click', function () { setOpen(!open); });
      document.addEventListener('click', function (e) { if (open && !nav.contains(e.target) && !panel.contains(e.target)) setOpen(false); });
      addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) setOpen(false); });
      addEventListener('scroll', function () { if (open) fit(); }, { passive: true });
      addEventListener('resize', function () { if (open) fit(); });
      onChange = function (i, prev) { swap(i, 0, i > prev ? 6 : -6); };
    }

    if (CSV === 2) {
      var chev = function (d) { return '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="' + (d < 0 ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6l-3.5 3.5') + '" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
      var prev = document.createElement('button'); prev.type = 'button'; prev.className = 'cs-step l'; prev.innerHTML = chev(-1); prev.setAttribute('aria-label', 'Previous section');
      var next = document.createElement('button'); next.type = 'button'; next.className = 'cs-step r'; next.innerHTML = chev(1); next.setAttribute('aria-label', 'Next section');
      sec = (function (old) { var d = document.createElement('div'); d.className = 'cs-sec'; old.replaceWith(d); return d; })(sec);
      sec.append(prev, label, next);
      prev.addEventListener('click', function () { if (on > 0) { set(on - 1); jump(on); } });
      next.addEventListener('click', function () { if (on < N - 1) { set(on + 1); jump(on); } });
      onChange = function (i, p) { swap(i, i > p ? 10 : -10, 0); prev.disabled = i === 0; next.disabled = i === N - 1; };
    }

    if (CSV === 3) {
      var dots = document.createElement('span'); dots.className = 'cs-dots';
      var ds = secs.map(function () { var b = document.createElement('b'); dots.append(b); return b; });
      sec.append(label, dots); sec.setAttribute('aria-label', 'Next section, or drag to scrub');
      var start = null, moved = false, pick = 0;
      var at = function (x) { var r = sec.getBoundingClientRect(); return Math.max(0, Math.min(N - 1, Math.floor((x - r.left) / r.width * N))); };
      sec.addEventListener('pointerdown', function (e) { start = e.clientX; moved = false; pick = on; try { sec.setPointerCapture(e.pointerId); } catch (_) {} });
      sec.addEventListener('pointermove', function (e) {
        if (start === null) return;
        if (!moved && Math.abs(e.clientX - start) < 6) return;
        if (!moved) { moved = true; sec.classList.add('is-scrub'); }
        var i = at(e.clientX);
        if (i !== pick) { var p = pick; pick = i; showing(i, p); if (navigator.vibrate) try { navigator.vibrate(6); } catch (_) {} }
      });
      var end = function (cancel) {
        if (start === null) return; start = null; sec.classList.remove('is-scrub');
        if (moved && !cancel) { set(pick); jump(pick); }
        else if (moved) { showing(on, pick); }
      };
      sec.addEventListener('pointerup', function () { end(false); });
      sec.addEventListener('pointercancel', function () { end(true); });
      sec.addEventListener('click', function () { if (moved) return; var i = on < N - 1 ? on + 1 : 0; set(i); jump(i); });
      var showing = function (i, p) { swap(i, i > p ? 8 : -8, 0); ds.forEach(function (d, k) { d.classList.toggle('is-on', k === i); }); };
      onChange = function (i, p) { if (start === null) showing(i, p); };
    }

    if (CSV === 4) {
      var track = document.createElement('div'); track.className = 'cs-track';
      var bar = document.createElement('i'); track.append(bar);
      var items = secs.map(function (s, i) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = s.name;
        b.addEventListener('click', function () { set(i); jump(i); });
        track.append(b); return b;
      });
      sec.append(track);
      var touched = 0;
      sec.addEventListener('scroll', function () { touched = Date.now(); }, { passive: true });
      sec.addEventListener('touchstart', function () { touched = Date.now(); }, { passive: true });
      var first = true;
      onChange = function (i) {
        items.forEach(function (b, k) { b.classList.toggle('is-on', k === i); });
        var b = items[i];
        if (first) bar.style.transition = 'none';
        bar.style.width = b.offsetWidth + 'px'; bar.style.transform = 'translateX(' + b.offsetLeft + 'px)';
        if (first) { void bar.offsetWidth; bar.style.transition = ''; }
        if (Date.now() - touched > 1200 || first) sec.scrollTo({ left: b.offsetLeft - (sec.clientWidth - b.offsetWidth) / 2, behavior: first ? 'auto' : 'smooth' });
        first = false;
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { first = true; onChange(on); });
    }

    var lock = 0; // after a jump, hold the chosen section until the scroll settles
    function set(i) { if (i === on) return; var p = on < 0 ? i : on; on = i; lock = Date.now(); onChange(i, p); }
    function mark() {
      if (Date.now() - lock < 900) return;
      var i = 0;
      secs.forEach(function (s, k) { if (s.el.getBoundingClientRect().top < innerHeight * 0.4) i = k; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = N - 1;
      if (i !== on) { var p = on < 0 ? i : on; on = i; onChange(i, p); }
    }
    var raf = 0;
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; mark(); }); }, { passive: true });
    addEventListener('scrollend', function () { lock = 0; mark(); });
    addEventListener('resize', mark);
    mark();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
