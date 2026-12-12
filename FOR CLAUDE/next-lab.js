/* Next case study lab. Loaded by bw-nav.js on case study pages only while
   localStorage 'bw-nextlab' is set (open FOR CLAUDE/next-lab.html, or add ?nl=3 / ?nl=off to a case study URL).
   Every version is drawn by render(v); the switcher pill in the corner flips between them live. */
(function () {
  var BASE = 'FOR%20CLAUDE/next-lab/';
  var CASES = [
    { id: 'refinery', url: 'refinery.html', name: 'Refinery', short: 'Refinery', code: 'CS-001', tags: 'Brand Identity, Website, Tooling', img: BASE + 'refinery.jpg', video: 'VIDEO%20ASSETS/Refinery/cover-motion-v3.mp4' },
    { id: 'mec', url: 'mec.html', name: 'MEC Events', short: 'MEC', code: 'CS-002', tags: 'UI/UX Design, Prototype, UX Research', img: BASE + 'mec.jpg', video: 'VIDEO%20ASSETS/MEC/mec-cover-motion-v6.mp4' },
    { id: 'tcs', url: 'tcs.html', name: 'The Creative Solution', short: 'TCS', code: 'CS-003', tags: 'Lessons from an agency', img: BASE + 'tcs.jpg', video: 'VIDEO%20ASSETS/TCS/tcs-cover-motion-v2.mp4' }
  ];
  var path = location.pathname.toLowerCase();
  var cur = -1;
  CASES.forEach(function (c, i) { if (path.indexOf(c.id) >= 0) cur = i; });
  if (cur < 0) return;
  var NEXT = CASES[(cur + 1) % 3], PREV = CASES[(cur + 2) % 3], ME = CASES[cur];
  var H = document.documentElement;

  var NAMES = [
    'Next line', 'Next card', 'Previous and next', 'More work list', 'Three covers',
    'Big next cover', 'Keep scrolling', 'Footer pill', 'Switcher pill', 'Pill near the end',
    'Case pill at the top', 'In the sidebar', 'Thumbnail pill', 'Next in the dock', 'Side arrows and keys'
  ];
  var N = NAMES.length;
  var v = Math.min(N, Math.max(1, parseInt(localStorage.getItem('bw-nextlab'), 10) || 1));

  var ARROW = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9.5M7.5 2.5 12 7l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var LARROW = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M12 7H2.5M6.5 2.5 2 7l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV_L = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M8.5 3 4.5 7l4 4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV_R = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m5.5 3 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var css = document.createElement('style');
  css.textContent = [
    ':root{--nl-ink:rgba(42,38,34,.88);--nl-faint:rgba(42,38,34,.36);--nl-out:cubic-bezier(.23,1,.32,1);--nl-move:cubic-bezier(.77,0,.175,1);--nl-pad:clamp(20px,3.333vw,48px)}',
    '.nl,.nl *{box-sizing:border-box}',
    '.nl{font:400 14px/1.4 "Geist RF","Geist",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.02em;color:var(--nl-ink);-webkit-font-smoothing:antialiased}',
    '.nl a{color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent}',
    '.nl button{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.nl a:active,.nl button:active{scale:.98;transition:scale .18s var(--nl-out)}',
    '.nl .f{color:var(--nl-faint)}',
    '.nl .arw{display:inline-block;vertical-align:-2px;margin-left:6px;transition:transform .22s var(--nl-out)}',
    '.nl .arw svg{display:block}',
    '@media (hover:hover){.nl a:hover .arw{transform:translateX(3px)}}',
    /* end-of-page block, on the case study grid: media column on desktop */
    '.nl-end{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;padding:0 var(--nl-pad)}',
    '.nl-end>.in{grid-column:6 / span 6;min-width:0}',
    '.nl-end>.in.narrow{grid-column:6 / span 5;max-width:421px}',
    '@media (max-width:900px){.nl-end{grid-template-columns:minmax(0,1fr);padding:0 20px}.nl-end>.in,.nl-end>.in.narrow{grid-column:1}}',
    '.nl-media{position:relative;overflow:hidden;background:#f2f2f2;aspect-ratio:16/9}',
    '.nl-media img,.nl-media video{display:block;width:100%;height:100%;object-fit:cover}',
    '@media (max-width:768px){.nl-media{aspect-ratio:4/3}}',
    /* frosted pill, same recipe as the nav */
    '.nl-fx{position:fixed;z-index:900;display:flex;align-items:center;padding:5px;border-radius:10px;background:rgba(241,241,241,.5);-webkit-backdrop-filter:blur(50px);backdrop-filter:blur(50px)}',
    '@media (max-width:640px){.nl-fx{background:rgba(229,229,229,.5)}}',
    '.nl-fx .it{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;color:rgba(0,0,0,.4);border-radius:8px;white-space:nowrap;transition:color .2s var(--nl-out),background-color .2s var(--nl-out)}',
    '.nl-fx .it.on{color:#000}',
    '@media (hover:hover){.nl-fx a.it:hover,.nl-fx button.it:hover{color:rgba(0,0,0,.7)}}',
    '.nl-fx .sq{width:38px;padding:0}',
    '.nl-fx i.ind{position:absolute;z-index:0;top:5px;left:0;height:38px;border-radius:8px;background:#fff;transition:transform .24s var(--nl-out),width .24s var(--nl-out)}',
    '.nl-bc{left:50%;bottom:24px;transform:translateX(-50%)}',
    '@media (max-width:640px){.nl-bc{bottom:calc(84px + env(safe-area-inset-bottom))}}',
    /* lab chrome */
    '.nl-chrome{position:fixed;z-index:4000;left:20px;bottom:20px;display:flex;align-items:center;gap:2px;padding:4px;border-radius:10px;background:rgba(20,20,20,.82);color:#fff;font:400 12px/1 "Geist RF","Geist",-apple-system,sans-serif;letter-spacing:.02em;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}',
    '.nl-chrome button{appearance:none;border:0;background:none;color:rgba(255,255,255,.55);font:inherit;letter-spacing:inherit;height:28px;padding:0 9px;border-radius:7px;cursor:pointer}',
    '.nl-chrome button:hover{color:#fff;background:rgba(255,255,255,.08)}',
    '.nl-chrome .nm{padding:0 8px;color:#fff;min-width:150px}',
    '.nl-chrome .nm b{font-weight:400;color:rgba(255,255,255,.45);margin-right:6px}',
    '@media (max-width:640px){.nl-chrome{left:10px;right:10px;bottom:auto;top:calc(10px + env(safe-area-inset-top));justify-content:space-between}.nl-chrome .nm{min-width:0;flex:1;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── helpers ── */
  var off = [];
  function on(t, ev, fn, o) { t.addEventListener(ev, fn, o); off.push(function () { t.removeEventListener(ev, fn, o); }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; e.setAttribute('data-nl', ''); return e; }
  function link(c, cls, html) { var a = el('a', cls, html); a.href = c.url; on(a, 'click', function () { try { sessionStorage.setItem('nl-from', cur); } catch (e) {} }); return a; }
  function main() { return document.querySelector('main.echo') || document.querySelector('main'); }
  function endBlock(inner, narrow) {
    var wrap = el('section', 'nl nl-end'); wrap.setAttribute('aria-label', 'More work');
    var i = el('div', 'in' + (narrow ? ' narrow' : '')); i.appendChild(inner); wrap.appendChild(i);
    var m = main(); m.parentNode.insertBefore(wrap, m.nextSibling); return wrap;
  }
  function media(c, video) {
    var m = el('div', 'nl-media');
    if (video) m.innerHTML = '<video autoplay loop muted playsinline preload="metadata" poster="' + c.img + '"><source src="' + c.video + '" type="video/mp4"></video>';
    else m.innerHTML = '<img src="' + c.img + '" alt="" loading="lazy">';
    return m;
  }
  function fx(cls, label) {
    var f = el('nav', 'nl nl-fx ' + (cls || '')); f.setAttribute('aria-label', label || 'Case studies'); document.body.appendChild(f);
    if (/nl-bc|nl-n14d/.test(cls || '')) { // sit above the footer (and the phone dock) once they scroll into view
      var lift = function () {
        var ref = (phone() && document.querySelector('.bw-nav.is-dock')) || document.getElementById('bw-footer');
        var base = phone() ? 84 : 24; f.style.bottom = '';
        if (!ref) return;
        var need = innerHeight - ref.getBoundingClientRect().top + 12;
        if (need > base) f.style.bottom = need + 'px';
      };
      on(window, 'scroll', lift, { passive: true }); on(window, 'resize', lift); requestAnimationFrame(lift);
    }
    return f;
  }
  function phone() { return matchMedia('(max-width:640px)').matches; }
  function wide() { return matchMedia('(min-width:901px)').matches; }
  // slide a white indicator to item k; on arrival it starts where you came from
  function indicator(nav, items, k) {
    var ind = el('i', 'ind'); nav.insertBefore(ind, nav.firstChild);
    function place(j, now) {
      var it = items[j]; if (!it) return;
      if (now) ind.style.transition = 'none';
      ind.style.width = it.offsetWidth + 'px'; ind.style.transform = 'translateX(' + it.offsetLeft + 'px)';
      if (now) { void ind.offsetWidth; ind.style.transition = ''; }
    }
    var from = null; try { from = sessionStorage.getItem('nl-from'); sessionStorage.removeItem('nl-from'); } catch (e) {}
    from = from == null ? k : +from;
    place(from, true);
    var t0 = performance.now();
    (function wait() { // let the page transition finish first, it turns transitions off while it runs
      if (H.classList.contains('bw-vt') && performance.now() - t0 < 900) return requestAnimationFrame(wait);
      requestAnimationFrame(function () { place(k); });
    })();
    on(window, 'resize', function () { place(k, true); });
    if (document.fonts) document.fonts.ready.then(function () { place(k, true); });
  }
  function navTo(c) { try { sessionStorage.setItem('nl-from', cur); } catch (e) {} location.href = c.url; }

  /* ── the 15 versions ── */
  var R = {};

  // 1. one quiet line under the last section
  R[1] = function () {
    var a = link(NEXT, 'nl-n1');
    a.innerHTML = '<span class="f" style="display:block">Next case study</span><span style="display:block;margin-top:2px">' + NEXT.name + '<span class="arw">' + ARROW + '</span></span><span class="f" style="display:block;margin-top:2px">' + NEXT.tags + '</span>';
    a.style.display = 'block';
    endBlock(a, true);
  };

  // 2. the next project as a card, like the home page
  R[2] = function () {
    var s = el('style', null, '.nl-n2{display:block;padding:16px;border-radius:8px;background:#f7f7f7;transition:background-color .2s var(--nl-out)}' +
      '@media (hover:hover){.nl-n2:hover{background:#f2f2f2}}' +
      '.nl-n2 .mt{display:flex;justify-content:space-between;margin-bottom:12px}.nl-n2 .nl-media{border-radius:3px}.nl-n2 .tg{margin-top:12px}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var box = el('div');
    box.innerHTML = '<p class="f" style="margin:0 0 12px">Next case study</p>';
    var a = link(NEXT, 'nl-n2');
    a.innerHTML = '<div class="mt"><span>' + NEXT.name + '</span><span class="f">' + NEXT.code + '</span></div>';
    a.appendChild(media(NEXT, true));
    a.appendChild(el('div', 'tg f', NEXT.tags));
    box.appendChild(a);
    endBlock(box);
  };

  // 3. previous on the left, next on the right
  R[3] = function () {
    var g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:24px';
    var p = link(PREV), n = link(NEXT);
    p.innerHTML = '<span class="f" style="display:flex;align-items:center;gap:6px">' + LARROW + 'Previous</span><span style="display:block;margin-top:2px">' + PREV.name + '</span>';
    n.innerHTML = '<span class="f" style="display:flex;align-items:center;justify-content:flex-end;gap:6px">Next' + ARROW + '</span><span style="display:block;margin-top:2px">' + NEXT.name + '</span>';
    n.style.textAlign = 'right'; p.style.display = n.style.display = 'block';
    g.appendChild(p); g.appendChild(n);
    endBlock(g);
  };

  // 4. all three as a list, with the sliding grey pill from the writings page
  R[4] = function () {
    var s = el('style', null, '.nl-n4 h2{font:inherit;letter-spacing:inherit;font-weight:500;color:#000;margin:0 0 12px}' +
      '.nl-n4 .ls{position:relative;margin:0 -12px}.nl-n4 .pl{position:absolute;left:0;right:0;top:0;border-radius:8px;background:#f2f2f2;opacity:0;pointer-events:none;transition:transform .24s var(--nl-move),height .24s var(--nl-move),opacity .18s var(--nl-out)}' +
      '.nl-n4 .rw{position:relative;z-index:1;display:flex;justify-content:space-between;gap:16px;padding:10px 12px;border-radius:8px}.nl-n4 .rw+.rw{margin-top:4px}' +
      '.nl-n4 .rw.here{color:var(--nl-faint)}@media (hover:none){.nl-n4 .pl{display:none}}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var box = el('div', 'nl-n4'); box.innerHTML = '<h2>More work</h2>';
    var ls = el('div', 'ls'), pl = el('span', 'pl'); ls.appendChild(pl); box.appendChild(ls);
    var shown = false;
    function to(r) { if (!shown) pl.style.transition = 'none'; pl.style.transform = 'translateY(' + r.offsetTop + 'px)'; pl.style.height = r.offsetHeight + 'px'; if (!shown) { void pl.offsetWidth; pl.style.transition = ''; shown = true; } pl.style.opacity = 1; }
    function hide() { pl.style.opacity = 0; shown = false; }
    CASES.forEach(function (c, i) {
      var here = i === cur, r = here ? el('div', 'rw here') : link(c, 'rw');
      r.innerHTML = '<span><span style="display:block">' + c.name + '</span><span class="f" style="display:block">' + c.tags + '</span></span><span class="f">' + (here ? 'Reading now' : c.code) + '</span>';
      on(r, 'pointerenter', function () { here ? hide() : to(r); });
      ls.appendChild(r);
    });
    on(ls, 'pointerleave', hide);
    endBlock(box);
  };

  // 5. three small covers in a row, the one you're on faded
  R[5] = function () {
    var s = el('style', null, '.nl-n5 .row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.nl-n5 .c{display:block}.nl-n5 .nl-media{border-radius:3px;aspect-ratio:4/3}' +
      '.nl-n5 .c .nm{margin-top:8px}.nl-n5 .c.here{opacity:.35}.nl-n5 .c .nl-media img{transition:transform .26s var(--nl-out)}@media (hover:hover){.nl-n5 a.c:hover .nl-media img{transform:scale(1.03)}}' +
      '@media (max-width:640px){.nl-n5 .row{gap:8px}.nl-n5 .c .nm span:last-child{display:none}}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var box = el('div', 'nl-n5'); box.innerHTML = '<p style="margin:0 0 12px">More work</p>';
    var row = el('div', 'row'); box.appendChild(row);
    CASES.forEach(function (c, i) {
      var here = i === cur, a = here ? el('div', 'c here') : link(c, 'c');
      a.appendChild(media(c));
      a.appendChild(el('div', 'nm', '<span style="display:block">' + c.short + '</span><span class="f" style="display:block">' + (here ? 'You are here' : c.code) + '</span>'));
      row.appendChild(a);
    });
    endBlock(box);
  };

  // 6. the next cover, big, as wide as the case study media
  R[6] = function () {
    var s = el('style', null, '.nl-n6{display:block}.nl-n6 .hd{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}' +
      '.nl-n6 .nl-media video{transition:transform .4s var(--nl-out)}@media (hover:hover){.nl-n6:hover .nl-media video{transform:scale(1.02)}}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var a = link(NEXT, 'nl-n6');
    a.innerHTML = '<div class="hd"><span><span class="f">Next</span>&nbsp;&nbsp;' + NEXT.name + '</span><span class="f">' + NEXT.code + '</span></div>';
    a.appendChild(media(NEXT, true));
    endBlock(a);
  };

  // 7. keep scrolling at the bottom of the page and the next one opens
  R[7] = function () {
    var s = el('style', null, '.nl-n7 .tr{position:relative;height:1px;margin-top:16px;background:rgba(42,38,34,.12);overflow:hidden}' +
      '.nl-n7 .fl{position:absolute;inset:0;background:var(--nl-ink);transform-origin:left;transform:scaleX(0)}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var box = el('div', 'nl-n7');
    var a = link(NEXT); a.style.display = 'block';
    a.innerHTML = '<span class="f" style="display:block">Next case study</span><span style="display:block;margin-top:2px">' + NEXT.name + '<span class="arw">' + ARROW + '</span></span>';
    var hint = el('p', 'f', 'Keep scrolling to open it'); hint.style.margin = '16px 0 0';
    var tr = el('div', 'tr'), fl = el('div', 'fl'); tr.appendChild(fl);
    box.appendChild(a); box.appendChild(tr); box.appendChild(hint);
    endBlock(box, true);
    var acc = 0, going = false, last = 0;
    function atEnd() { return innerHeight + scrollY >= document.documentElement.scrollHeight - 2; }
    function push(d) {
      if (going || !atEnd() || d <= 0) return;
      acc = Math.min(1, acc + d / 900); last = performance.now(); draw();
      if (acc >= 1) { going = true; hint.textContent = 'Opening ' + NEXT.name; navTo(NEXT); }
    }
    function draw() { fl.style.transform = 'scaleX(' + acc + ')'; }
    on(window, 'wheel', function (e) { push(e.deltaY); }, { passive: true });
    var ty = null;
    on(window, 'touchstart', function (e) { ty = e.touches[0].clientY; }, { passive: true });
    on(window, 'touchmove', function (e) { if (ty == null) return; var y = e.touches[0].clientY; push((ty - y) * 1.6); ty = y; }, { passive: true });
    var iv = setInterval(function () { if (!going && acc > 0 && performance.now() - last > 140) { acc = Math.max(0, acc - .06); draw(); } }, 30);
    off.push(function () { clearInterval(iv); });
  };

  // 8. a full width pill just above the footer, in the footer style
  R[8] = function () {
    var s = el('style', null, '.nl-n8{padding:0 var(--nl-pad);margin-top:120px}.nl-n8 a{display:flex;align-items:center;justify-content:space-between;height:48px;padding:0 16px;border-radius:10px;background:rgba(242,242,242,.5);color:#0a0a0a;transition:background-color .2s var(--nl-out)}' +
      '@media (hover:hover){.nl-n8 a:hover{background:#f2f2f2}}.nl-n8 + .bw-nav.is-dock,.nl-n8 + #bw-footer{margin-top:8px!important}@media (max-width:640px){.nl-n8{padding:0 20px;margin-top:80px}}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var w = el('div', 'nl nl-n8'); var a = link(NEXT);
    a.innerHTML = '<span><span class="f">Next</span>&nbsp;&nbsp;' + NEXT.name + '</span><span class="f" style="display:flex;align-items:center;gap:8px">' + NEXT.code + ARROW + '</span>';
    w.appendChild(a);
    var foot = document.getElementById('bw-footer'), dock = document.querySelector('.bw-nav.is-dock');
    var before = dock || foot; before.parentNode.insertBefore(w, before);
    var fm = foot && foot.style.marginTop; if (foot && !dock) foot.style.setProperty('margin-top', '8px', 'important');
    off.push(function () { if (foot) foot.style.marginTop = fm || ''; });
  };

  // 9. always there: previous, where you are, next
  R[9] = function () {
    var f = fx('nl-bc nl-keep');
    var p = link(PREV, 'it sq', CHEV_L); p.setAttribute('aria-label', 'Previous: ' + PREV.name);
    var mid = el('span', 'it on', ME.short + '<span class="f">' + (cur + 1) + '/3</span>');
    var n = link(NEXT, 'it sq', CHEV_R); n.setAttribute('aria-label', 'Next: ' + NEXT.name);
    f.appendChild(p); f.appendChild(mid); f.appendChild(n);
  };

  // 10. shows up once you're near the end
  R[10] = function () {
    var s = el('style', null, '.nl-n10{opacity:0;translate:0 12px;pointer-events:none;transition:opacity .24s var(--nl-out),translate .24s var(--nl-out)}.nl-n10.show{opacity:1;translate:0 0;pointer-events:auto}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var f = fx('nl-bc nl-n10');
    var a = link(NEXT, 'it on', '<span class="f">Next</span>' + NEXT.name + '<span style="display:flex">' + ARROW + '</span>');
    f.appendChild(a);
    function chk() { var max = document.documentElement.scrollHeight - innerHeight; f.classList.toggle('show', max > 0 && scrollY / max > .78); }
    on(window, 'scroll', chk, { passive: true }); chk();
  };

  // 11. the three case studies in a pill at the top, like the main nav
  R[11] = function () {
    var s = el('style', null, '.nl-n11{left:50%;top:20px;transform:translateX(-50%);view-transition-name:nl-cases}@media (max-width:640px){.nl-n11{top:calc(56px + env(safe-area-inset-top))}.nl-n11 .it{padding:0 14px}}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var f = fx('nl-n11'), items = [];
    CASES.forEach(function (c, i) { var a = i === cur ? el('span', 'it on', c.short) : link(c, 'it', c.short); items.push(a); f.appendChild(a); });
    indicator(f, items, cur);
  };

  // 12. the other case studies under the sections in the sidebar (desktop); phones get the next line
  R[12] = function () {
    var side = document.querySelector('.e-nav');
    if (side && wide()) {
      var s = el('style', null, '.nl-n12{margin:40px 0 0;padding:0 0 0 22px;list-style:none}.nl-n12 li+li{margin-top:8px}.nl-n12 .lb{color:var(--nl-faint);margin:40px 0 0}' +
        '.e-nav .nl-n12 a{display:block;color:rgba(42,38,34,.36)}.e-nav .nl-n12 a:hover{color:rgba(42,38,34,.88)}.nl-n12 .here{color:rgba(42,38,34,.88);position:relative}' +
        '.nl-n12 .here::before{content:"";position:absolute;left:-12px;top:3px;width:2px;height:14px;border-radius:1px;background:rgba(42,38,34,.88)}');
      document.head.appendChild(s); off.push(function () { s.remove(); });
      var lb = el('p', 'lb', 'Work'); lb.style.cssText = 'margin:40px 0 0;color:rgba(42,38,34,.36)';
      var ol = el('ol', 'nl-n12');
      CASES.forEach(function (c, i) { var li = el('li'); li.appendChild(i === cur ? el('span', 'here', c.short) : link(c, null, c.short)); ol.appendChild(li); });
      side.appendChild(lb); side.appendChild(ol);
      ol.style.marginTop = '8px';
    } else R[1]();
  };

  // 13. tiny covers of all three in a pill
  R[13] = function () {
    var s = el('style', null, '.nl-n13{gap:4px;view-transition-name:nl-thumbs}.nl-n13 .t{display:block;width:44px;height:33px;border-radius:6px;overflow:hidden;opacity:.4;transition:opacity .2s var(--nl-out)}' +
      '.nl-n13 .t img{display:block;width:100%;height:100%;object-fit:cover}.nl-n13 .t.on{opacity:1}@media (hover:hover){.nl-n13 a.t:hover{opacity:.8}}' +
      '.nl-n13 .lbl{padding:0 10px 0 8px;color:#000}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var f = fx('nl-bc nl-n13');
    CASES.forEach(function (c, i) {
      var t = i === cur ? el('span', 't on') : link(c, 't'); t.innerHTML = '<img src="' + c.img + '" alt="">'; if (i !== cur) t.setAttribute('aria-label', c.name); f.appendChild(t);
    });
    f.appendChild(el('span', 'lbl', ME.short));
  };

  // 14. phones: a Next button in the case study dock. Desktop: a small pill bottom right
  R[14] = function () {
    if (phone()) {
      var tries = 0;
      (function add() {
        var dock = document.querySelector('.bw-nav.bw-case');
        if (!dock) { if (tries++ < 40) setTimeout(add, 50); return; }
        var s = el('style', null, '.bw-nav.is-dock a.nl-n14{flex:0 0 80px;height:40px;padding:0;border-radius:10px;background:#fff;color:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;gap:6px}');
        document.head.appendChild(s); off.push(function () { s.remove(); });
        var a = link(NEXT, 'nl-n14', 'Next'); a.removeAttribute('data-nl'); a.setAttribute('data-nl', '');
        dock.appendChild(a);
      })();
    } else {
      var s2 = el('style', null, '.nl-n14d{right:var(--nl-pad);bottom:24px}');
      document.head.appendChild(s2); off.push(function () { s2.remove(); });
      var f = fx('nl-n14d');
      f.appendChild(link(NEXT, 'it on', '<span class="f">Next</span>' + NEXT.short + '<span style="display:flex">' + ARROW + '</span>'));
    }
  };

  // 15. arrows on the edges of the screen, and the arrow keys. Phones get previous and next at the end
  R[15] = function () {
    if (!wide()) return R[3]();
    var s = el('style', null, '.nl-n15{top:50%;transform:translateY(-50%);padding:4px}.nl-n15.l{left:12px}.nl-n15.r{right:12px}.nl-n15 .it{width:40px;height:40px;padding:0;color:rgba(0,0,0,.55)}');
    document.head.appendChild(s); off.push(function () { s.remove(); });
    var l = fx('nl-n15 l', 'Previous case study'), r = fx('nl-n15 r', 'Next case study');
    var pa = link(PREV, 'it', CHEV_L), na = link(NEXT, 'it', CHEV_R);
    pa.setAttribute('aria-label', 'Previous: ' + PREV.name); na.setAttribute('aria-label', 'Next: ' + NEXT.name);
    l.appendChild(pa); r.appendChild(na);
    on(window, 'keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test((e.target.tagName || '')) || e.target.isContentEditable) return;
      if (e.key === 'ArrowRight') navTo(NEXT); else if (e.key === 'ArrowLeft') navTo(PREV);
    });
  };

  /* ── render + lab chrome ── */
  function clear() { off.forEach(function (f) { try { f(); } catch (e) {} }); off = []; document.querySelectorAll('[data-nl]').forEach(function (n) { if (!n.closest('.nl-chrome')) n.remove(); }); }
  function render(k) { clear(); v = k; try { localStorage.setItem('bw-nextlab', k); } catch (e) {} R[k](); label(); }

  var chrome = document.createElement('div'); chrome.className = 'nl-chrome';
  chrome.innerHTML = '<button type="button" data-a="p" aria-label="Previous version">‹</button><span class="nm"></span><button type="button" data-a="n" aria-label="Next version">›</button><button type="button" data-a="e">End</button><button type="button" data-a="x">Exit</button>';
  function label() { chrome.querySelector('.nm').innerHTML = '<b>' + (v < 10 ? '0' : '') + v + '</b>' + NAMES[v - 1]; }
  chrome.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var a = b.dataset.a;
    if (a === 'p') render(v === 1 ? N : v - 1);
    if (a === 'n') render(v === N ? 1 : v + 1);
    if (a === 'e') scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    if (a === 'x') { try { localStorage.removeItem('bw-nextlab'); } catch (er) {} clear(); chrome.remove(); }
  });
  addEventListener('keydown', function (e) {
    if (e.key === '[' ) render(v === 1 ? N : v - 1);
    if (e.key === ']') render(v === N ? 1 : v + 1);
  });

  function start() {
    document.body.appendChild(chrome);
    render(v);
    if (location.hash === '#nl-end') setTimeout(function () { scrollTo(0, document.documentElement.scrollHeight); }, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
