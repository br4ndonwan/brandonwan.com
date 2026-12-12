/* Reading settings lab: 15 ways to fit theme / font / size into the article without hanging a control on the right.
   Each version is drawn by R[n](); the dark pill bottom-left (or [ and ]) switches versions. */
(function () {
  var H = document.documentElement;
  var OPTS = { theme: [['light', 'Light'], ['dark', 'Dark']], font: [['sans', 'Sans'], ['serif', 'Serif'], ['mono', 'Mono']], size: [['S', 'S'], ['M', 'M'], ['L', 'L']] };
  var LONG = { S: 'Small', M: 'Medium', L: 'Large', light: 'Light', dark: 'Dark', sans: 'Sans', serif: 'Serif', mono: 'Mono' };
  var KEYS = { theme: 'Theme', font: 'Font', size: 'Size' };
  var st = { theme: 'light', font: 'sans', size: 'M' };
  var subs = [];
  function set(k, v) { st[k] = v; paint(); }
  function cycle(k) { var o = OPTS[k], i = o.findIndex(function (x) { return x[0] === st[k]; }); set(k, o[(i + 1) % o.length][0]); }
  function paint() {
    H.classList.toggle('rd-dark', st.theme === 'dark'); H.dataset.f = st.font; H.dataset.s = st.size;
    subs.forEach(function (f) { f(); });
    if (window.bwMark) requestAnimationFrame(window.bwMark);
  }

  var css = document.createElement('style');
  css.textContent = [
    '.rl{font:400 14px/1.4 "Geist RF","Geist",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.02em;color:var(--ink)}',
    '.rl button{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.rl button:active{scale:.98}',
    '.rl .f{color:var(--faint)}',
    /* text segments: faint, the one that is on in ink */
    '.rl .tseg{display:flex;gap:12px}.rl .tseg button{color:var(--faint);transition:color .2s var(--out)}.rl .tseg button:hover{color:var(--ink)}.rl .tseg button.on{color:var(--ink)}',
    '.rl .trow{display:grid;grid-template-columns:64px minmax(0,1fr);align-items:baseline}.rl .trow+.trow{margin-top:8px}.rl .trow>span{color:var(--faint)}',
    /* frosted pill segments with a sliding white piece, the nav recipe */
    '.rl .fx{display:inline-flex;position:relative;padding:4px;border-radius:10px;background:rgba(241,241,241,.5);-webkit-backdrop-filter:blur(50px);backdrop-filter:blur(50px)}',
    'html.rd-dark .rl .fx{background:rgba(255,255,255,.08)}',
    '.rl .fx button{position:relative;z-index:1;height:32px;padding:0 12px;border-radius:7px;color:rgba(0,0,0,.4);transition:color .2s var(--out)}',
    'html.rd-dark .rl .fx button{color:rgba(255,255,255,.4)}',
    '.rl .fx button.on{color:#000}html.rd-dark .rl .fx button.on{color:#000}',
    '.rl .fx i{position:absolute;z-index:0;top:4px;left:0;height:32px;border-radius:7px;background:#fff;transition:transform .24s var(--out),width .24s var(--out)}',
    /* grey card, the home card recipe */
    '.rl .card{padding:10px 16px;border-radius:6px;background:rgba(242,242,242,.5);font-size:12px;letter-spacing:normal;color:#a4a7ae}',
    'html.rd-dark .rl .card{background:rgba(255,255,255,.05);color:rgba(255,255,255,.4)}',
    '.rl .card .tseg button{color:#a4a7ae}.rl .card .tseg button.on,.rl .card .tseg button:hover{color:#000}html.rd-dark .rl .card .tseg button.on,html.rd-dark .rl .card .tseg button:hover{color:#fff}',
    /* opening in place: grid rows 0fr -> 1fr */
    '.rl .grow{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--out)}.rl .grow>div{min-height:0;overflow:hidden;opacity:0;translate:0 -4px;transition:opacity .2s var(--out),translate .32s var(--out)}',
    '.rl .grow.open{grid-template-rows:1fr}.rl .grow.open>div{opacity:1;translate:0 0;transition-delay:.04s,0s}',
    '.rl .ico{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;color:var(--faint);transition:color .2s var(--out),background-color .2s var(--out)}',
    '.rl .ico:hover{color:var(--ink);background:rgba(127,127,127,.1)}.rl .ico svg{display:block}',
    /* lab chrome */
    '.rl-chrome{position:fixed;z-index:4000;right:20px;bottom:20px;display:flex;align-items:center;gap:2px;padding:4px;border-radius:10px;background:rgba(20,20,20,.84);color:#fff;font:400 12px/1 "Geist RF","Geist",-apple-system,sans-serif;letter-spacing:.02em}',
    '.rl-chrome button{appearance:none;border:0;background:none;color:rgba(255,255,255,.55);font:inherit;height:28px;padding:0 9px;border-radius:7px;cursor:pointer}.rl-chrome button:hover{color:#fff;background:rgba(255,255,255,.08)}',
    '.rl-chrome .nm{padding:0 8px;min-width:190px}.rl-chrome .nm b{font-weight:400;color:rgba(255,255,255,.45);margin-right:6px}',
    '.rl-note{position:fixed;z-index:4000;right:20px;bottom:64px;width:300px;padding:10px 12px;border-radius:10px;background:rgba(20,20,20,.84);color:rgba(255,255,255,.75);font:400 12px/1.45 "Geist RF","Geist",-apple-system,sans-serif;letter-spacing:.02em}',
    '@media (max-width:640px){.rl-note{display:none}}',
    '@media (max-width:640px){.rl-chrome{left:10px;right:10px;bottom:auto;top:10px;justify-content:space-between}.rl-chrome .nm{min-width:0;flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── helpers ── */
  var off = [];
  function on(t, e, f, o) { t.addEventListener(e, f, o); off.push(function () { t.removeEventListener(e, f, o); }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; e.setAttribute('data-rl', ''); return e; }
  function style(t) { var s = el('style', null, t); document.head.appendChild(s); }
  function phone() { return matchMedia('(max-width:900px)').matches; }
  // faint text options, the one that is on in ink
  function tseg(k, long) {
    var w = el('span', 'tseg');
    OPTS[k].forEach(function (o) { var b = el('button', null, long ? LONG[o[0]] : o[1]); b.type = 'button'; b.onclick = function (e) { e.stopPropagation(); set(k, o[0]); }; b.dataset.v = o[0]; w.appendChild(b); });
    subs.push(function () { w.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === st[k]); }); });
    return w;
  }
  function trows(long) { var w = el('div'); ['theme', 'font', 'size'].forEach(function (k) { var r = el('div', 'trow'); r.appendChild(el('span', null, KEYS[k])); r.appendChild(tseg(k, long)); w.appendChild(r); }); return w; }
  // frosted pill with a sliding white piece
  function fx(k) {
    var w = el('span', 'fx'), ind = el('i'); w.appendChild(ind);
    var bs = OPTS[k].map(function (o) { var b = el('button', null, LONG[o[0]] === 'Small' ? 'S' : LONG[o[0]] === 'Medium' ? 'M' : LONG[o[0]] === 'Large' ? 'L' : o[1]); b.type = 'button'; b.dataset.v = o[0]; b.onclick = function (e) { e.stopPropagation(); set(k, o[0]); }; w.appendChild(b); return b; });
    function place() { var b = bs.find(function (x) { return x.dataset.v === st[k]; }); if (!b || !b.offsetWidth) return; ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + (b.offsetLeft) + 'px)'; bs.forEach(function (x) { x.classList.toggle('on', x === b); }); }
    subs.push(place); requestAnimationFrame(place); setTimeout(place, 300);
    return w;
  }
  function cyc(k, label) { var b = el('button'); b.type = 'button'; function d() { b.innerHTML = (label ? '<span class="f">' + KEYS[k] + '</span> ' : '') + LONG[st[k]]; } subs.push(d); b.onclick = function (e) { e.stopPropagation(); cycle(k); }; return b; }
  function grow(inner) { var g = el('div', 'grow'), d = el('div'); d.appendChild(inner); g.appendChild(d); return g; }
  function sideEnd(node, gap) { var s = document.querySelector('.side'); if (!s) return false; node.style.marginTop = (gap == null ? 40 : gap) + 'px'; s.appendChild(node); return true; }
  function afterTitle(node) { var h = document.querySelector('.head h1'); h.parentNode.insertBefore(node, h.nextSibling); }
  function dateLine(node) { var d = document.querySelector('.head .date'); d.style.display = 'flex'; d.style.alignItems = 'center'; d.style.gap = '10px'; d.appendChild(node); off.push(function () { d.style.display = d.style.alignItems = d.style.gap = ''; }); }
  function outside(box, close) { on(document, 'pointerdown', function (e) { if (!box.contains(e.target)) close(); }); on(document, 'keydown', function (e) { if (e.key === 'Escape') close(); }); }
  var AA = '<span style="font-size:13px;letter-spacing:0">Aa</span>';
  var SUN = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.3M8 13.2v1.3M1.5 8h1.3M13.2 8h1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M3.4 12.6l.9-.9M11.7 4.3l.9-.9"/></svg>';
  var MOON = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M13.2 10.1A5.6 5.6 0 0 1 5.9 2.8a5.6 5.6 0 1 0 7.3 7.3z"/></svg>';

  var NAMES = ['In the sidebar', 'Sidebar, opens in place', 'Aa by the date', 'Aa by the date, frosted pills', 'Pill that grows from the corner',
    'Three small icons by the date', 'Card at the end', 'Footer pills', 'Aa on the Back row', 'Keyboard only',
    'Theme and Aa in the sidebar', 'Sidebar card', 'Bar along the bottom', 'One quiet line under the title', 'Top pill that widens'];
  var NOTES = [
    'Theme, Font and Size sit under the sections in the sidebar, faint like the rest of it. Click a word to switch. Phones get them under the title.',
    'A faint Reading settings link at the bottom of the sidebar. Click it and the options open underneath, nothing floats.',
    'A small Aa after the date. Click it and the options open under the title, pushing the text down a little.',
    'Same Aa by the date, but the options are frosted pills with the sliding white piece from your nav.',
    'A small frosted Aa pill bottom left. It grows up into the full panel like your old nav, and shrinks back when you click away.',
    'A sun or moon, an Aa and a size letter after the date. Each click steps to the next option.',
    'Nothing at the top. A grey card at the end of the piece, like your project cards, holds the settings.',
    'Three pills above the footer in the footer style: Light, Sans, Medium. Click one to step through.',
    'A tiny Aa at the end of the Back row in the sidebar opens a grey card under it.',
    'No buttons at all. One faint line in the sidebar: T for theme, F for font, + and - for size.',
    'Just a sun/moon and an Aa under the sidebar. Aa opens font and size in place.',
    'The sidebar ends with a small grey card holding all three settings, always visible but quiet.',
    'Aa by the date opens a frosted bar along the bottom of the screen with all three groups in a row.',
    'Light · Sans · Medium in faint text under the title. Each word steps to the next option when clicked.',
    'The empty spot where the top nav usually sits gets a small Aa pill. Click it and it widens into the three options.'
  ];

  var R = {};
  R[1] = function () { var w = el('div', 'rl'); w.appendChild(trows()); if (phone() || !sideEnd(w)) { w.style.marginTop = '24px'; afterTitle(w); } };
  R[2] = function () {
    var w = el('div', 'rl'), b = el('button', 'f', 'Reading settings'); b.type = 'button'; var g = grow(trows()); g.firstChild.firstChild.style.paddingTop = '12px';
    b.onclick = function () { g.classList.toggle('open'); }; w.appendChild(b); w.appendChild(g);
    if (phone() || !sideEnd(w)) { w.style.marginTop = '16px'; afterTitle(w); }
  };
  R[3] = function () {
    var b = el('button', 'rl ico', AA); b.type = 'button'; b.setAttribute('aria-label', 'Reading settings'); dateLine(b);
    var inner = trows(true); inner.style.paddingTop = '20px'; var g = grow(inner); g.classList.add('rl'); afterTitle(g);
    b.onclick = function () { g.classList.toggle('open'); };
  };
  R[4] = function () {
    var b = el('button', 'rl ico', AA); b.type = 'button'; dateLine(b);
    var box = el('div'); box.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding-top:20px';
    ['theme', 'font', 'size'].forEach(function (k) { box.appendChild(fx(k)); });
    var g = grow(box); g.classList.add('rl'); afterTitle(g);
    b.onclick = function () { g.classList.toggle('open'); subs.forEach(function (f) { f(); }); };
  };
  R[5] = function () {
    style('.rl5{position:fixed;z-index:40;left:var(--pad);bottom:24px;width:44px;height:44px;border-radius:10px;overflow:hidden;background:rgba(241,241,241,.5);-webkit-backdrop-filter:blur(50px);backdrop-filter:blur(50px);transition:width .34s cubic-bezier(.77,0,.175,1),height .34s cubic-bezier(.77,0,.175,1),border-radius .34s cubic-bezier(.77,0,.175,1)}' +
      'html.rd-dark .rl5{background:rgba(255,255,255,.08)}.rl5.open{width:236px;height:104px;border-radius:12px}' +
      '.rl5 .tg{position:absolute;left:0;bottom:0;width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:var(--faint);transition:opacity .2s var(--out)}.rl5.open .tg{opacity:0;pointer-events:none}' +
      '.rl5 .pn{position:absolute;left:16px;top:16px;width:204px;opacity:0;translate:0 6px;pointer-events:none;transition:opacity .16s var(--out),translate .3s var(--out)}.rl5.open .pn{opacity:1;translate:0 0;pointer-events:auto;transition-delay:.12s,.08s}' +
      '@media (max-width:640px){.rl5{bottom:calc(92px + env(safe-area-inset-bottom));left:20px}}');
    var w = el('div', 'rl rl5'), t = el('button', 'tg', AA), p = el('div', 'pn'); t.type = 'button'; p.appendChild(trows()); w.appendChild(t); w.appendChild(p); document.body.appendChild(w);
    t.onclick = function () { w.classList.add('open'); }; outside(w, function () { w.classList.remove('open'); });
  };
  R[6] = function () {
    var w = el('span', 'rl'); w.style.cssText = 'display:inline-flex;gap:2px;margin-left:2px';
    var th = el('button', 'ico'), fo = el('button', 'ico', AA), sz = el('button', 'ico'); [th, fo, sz].forEach(function (b) { b.type = 'button'; w.appendChild(b); });
    th.onclick = function () { cycle('theme'); }; fo.onclick = function () { cycle('font'); }; sz.onclick = function () { cycle('size'); };
    subs.push(function () { th.innerHTML = st.theme === 'dark' ? MOON : SUN; fo.title = LONG[st.font]; fo.querySelector('span').style.fontFamily = st.font === 'serif' ? "'IM Fell DW Pica',serif" : st.font === 'mono' ? "'Geist Mono RF',monospace" : ''; sz.innerHTML = '<span style="font-size:12px;letter-spacing:0">' + st.size + '</span>'; });
    dateLine(w);
  };
  R[7] = function () {
    var c = el('div', 'rl card'); c.innerHTML = '<div style="margin-bottom:8px">Reading settings</div>';
    var rows = trows(true); rows.querySelectorAll('.trow>span').forEach(function (s) { s.style.color = 'inherit'; }); c.appendChild(rows);
    var t = document.querySelector('.txt'); c.style.marginTop = '96px'; t.appendChild(c);
  };
  R[8] = function () {
    style('.rl8{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:0 var(--pad);margin-top:120px}.rl8 button{display:flex;justify-content:space-between;align-items:center;height:32px;padding:0 12px;border-radius:10px;background:rgba(242,242,242,.5);color:#0a0a0a}' +
      '.rl8 button:hover{background:#f2f2f2}html.rd-dark .rl8 button{background:#181818;color:rgba(255,255,255,.88)}.rl8 + #bw-footer, .rl8 + .bw-footer{margin-top:8px!important}@media (max-width:640px){.rl8{padding:0 20px}.rl8 button{height:40px}}');
    var w = el('div', 'rl rl8'); ['theme', 'font', 'size'].forEach(function (k) { w.appendChild(cyc(k, true)); });
    var foot = document.getElementById('bw-footer') || document.querySelector('.bw-footer'), dock = document.querySelector('.bw-nav.is-dock');
    var ref = dock || foot; ref.parentNode.insertBefore(w, ref);
  };
  R[9] = function () {
    var back = document.querySelector('.side .back');
    if (!back || phone()) return R[3]();
    var row = el('div', 'rl'); row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;width:204px';
    back.parentNode.insertBefore(row, back); row.appendChild(back); off.push(function () { row.parentNode.insertBefore(back, row); });
    style('.rl9.card{background:#f7f7f7;padding:12px 16px}html.rd-dark .rl9.card{background:#181818}');
    var b = el('button', 'ico', AA); b.type = 'button'; row.appendChild(b);
    var c = el('div', 'rl card rl9'); c.style.cssText = 'position:absolute;z-index:5;top:30px;left:-16px;width:236px;opacity:0;translate:0 -4px;pointer-events:none;transition:opacity .2s var(--out),translate .24s var(--out)';
    var rows = trows(); rows.querySelectorAll('.trow>span').forEach(function (s) { s.style.color = 'inherit'; }); c.appendChild(rows); document.querySelector('.side').appendChild(c);
    function tog(o) { c.style.opacity = o ? 1 : 0; c.style.translate = o ? '0 0' : '0 -4px'; c.style.pointerEvents = o ? 'auto' : 'none'; }
    var open = false; b.onclick = function () { open = !open; tog(open); }; outside(document.querySelector('.side'), function () { open = false; tog(false); });
  };
  R[10] = function () {
    var w = el('p', 'rl f', 'T theme · F font · + − size'); w.style.fontSize = '12px';
    if (phone() || !sideEnd(w)) { w.style.marginTop = '16px'; afterTitle(w); }
    on(document, 'keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
      var k = e.key.toLowerCase();
      if (k === 't') cycle('theme'); if (k === 'f') cycle('font');
      if (k === '+' || k === '=') set('size', st.size === 'S' ? 'M' : 'L'); if (k === '-' || k === '_') set('size', st.size === 'L' ? 'M' : 'S');
    });
  };
  R[11] = function () {
    var w = el('div', 'rl'), row = el('div'); row.style.cssText = 'display:flex;gap:4px;margin-left:-4px';
    var th = el('button', 'ico'), aa = el('button', 'ico', AA); th.type = aa.type = 'button'; row.appendChild(th); row.appendChild(aa); w.appendChild(row);
    subs.push(function () { th.innerHTML = st.theme === 'dark' ? MOON : SUN; });
    th.onclick = function () { cycle('theme'); };
    var box = el('div'); box.style.paddingTop = '12px'; ['font', 'size'].forEach(function (k) { var r = el('div', 'trow'); r.appendChild(el('span', null, KEYS[k])); r.appendChild(tseg(k)); box.appendChild(r); });
    var g = grow(box); w.appendChild(g); aa.onclick = function () { g.classList.toggle('open'); };
    if (phone() || !sideEnd(w)) { w.style.marginTop = '16px'; afterTitle(w); }
  };
  R[12] = function () {
    var c = el('div', 'rl card'); c.style.width = '204px';
    var rows = trows(); rows.querySelectorAll('.trow>span').forEach(function (s) { s.style.color = 'inherit'; }); c.appendChild(rows);
    if (phone() || !sideEnd(c)) { c.style.width = 'auto'; c.style.marginTop = '24px'; afterTitle(c); }
  };
  R[13] = function () {
    var b = el('button', 'rl ico', AA); b.type = 'button'; dateLine(b);
    style('.rl13{position:fixed;z-index:60;left:50%;bottom:24px;display:flex;gap:24px;align-items:center;padding:6px 6px 6px 16px;border-radius:12px;background:rgba(241,241,241,.6);-webkit-backdrop-filter:blur(50px);backdrop-filter:blur(50px);' +
      'translate:-50% 16px;opacity:0;pointer-events:none;transition:translate .26s var(--out),opacity .2s var(--out)}.rl13.open{translate:-50% 0;opacity:1;pointer-events:auto}html.rd-dark .rl13{background:rgba(40,40,40,.6)}' +
      '.rl13 .fx{background:transparent;padding:0}.rl13 .fx i{top:0}html.rd-dark .rl13 .fx{background:transparent}@media (max-width:640px){.rl13{left:10px;right:10px;translate:0 16px;bottom:calc(92px + env(safe-area-inset-bottom));flex-wrap:wrap;gap:4px;justify-content:space-between;padding:6px}.rl13.open{translate:0 0}}');
    var bar = el('div', 'rl rl13'); ['theme', 'font', 'size'].forEach(function (k) { bar.appendChild(fx(k)); }); document.body.appendChild(bar);
    b.onclick = function (e) { e.stopPropagation(); bar.classList.toggle('open'); subs.forEach(function (f) { f(); }); };
    outside(bar, function () { bar.classList.remove('open'); });
  };
  R[14] = function () {
    var w = el('div', 'rl'); w.style.cssText = 'margin-top:10px;display:flex;gap:8px;color:var(--faint)';
    ['theme', 'font', 'size'].forEach(function (k, i) { if (i) w.appendChild(el('span', 'f', '·')); var b = cyc(k); b.style.color = 'var(--faint)'; b.onmouseenter = function () { b.style.color = 'var(--ink)'; }; b.onmouseleave = function () { b.style.color = 'var(--faint)'; }; w.appendChild(b); });
    afterTitle(w);
  };
  R[15] = function () {
    style('.rl15{position:fixed;z-index:40;left:50%;top:20px;translate:-50% 0;display:flex;align-items:center;height:48px;padding:5px;border-radius:10px;background:rgba(241,241,241,.5);-webkit-backdrop-filter:blur(50px);backdrop-filter:blur(50px);overflow:hidden;' +
      'width:48px;transition:width .34s cubic-bezier(.77,0,.175,1)}.rl15.open{width:var(--w)}html.rd-dark .rl15{background:rgba(40,40,40,.55)}' +
      '.rl15 .tg{flex:none;width:38px;height:38px;display:flex;align-items:center;justify-content:center;color:rgba(0,0,0,.45);border-radius:8px}html.rd-dark .rl15 .tg{color:rgba(255,255,255,.5)}' +
      '.rl15 .in{display:flex;gap:4px;opacity:0;transition:opacity .16s var(--out)}.rl15.open .in{opacity:1;transition-delay:.14s}.rl15 .fx{background:transparent;padding:0}.rl15 .fx i{top:0;height:38px}.rl15 .fx button{height:38px}' +
      'html.rd-dark .rl15 .fx{background:transparent}@media (max-width:640px){.rl15{top:calc(58px + env(safe-area-inset-top))}}');
    var w = el('div', 'rl rl15'), t = el('button', 'tg', AA), inn = el('div', 'in'); t.type = 'button';
    ['theme', 'font', 'size'].forEach(function (k) { inn.appendChild(fx(k)); }); w.appendChild(t); w.appendChild(inn); document.body.appendChild(w);
    t.onclick = function () { if (w.classList.contains('open')) return w.classList.remove('open'); w.style.setProperty('--w', Math.min(innerWidth - 20, 48 + inn.scrollWidth + 4) + 'px'); w.classList.add('open'); subs.forEach(function (f) { f(); }); };
    outside(w, function () { w.classList.remove('open'); });
  };

  /* ── render + chrome ── */
  var N = 15, v = Math.min(N, Math.max(1, parseInt(location.hash.slice(2), 10) || parseInt(localStorage.getItem('bw-rlab'), 10) || 1));
  function clear() { off.forEach(function (f) { try { f(); } catch (e) {} }); off = []; subs = []; document.querySelectorAll('[data-rl]').forEach(function (n) { n.remove(); }); }
  function render(k) {
    clear(); v = k; label();
    try { localStorage.setItem('bw-rlab', k); } catch (e) {}
    try { history.replaceState(null, '', location.pathname + location.search + '#v' + k); } catch (e) {} // the page has <base href="../">, so give the full path
    try { R[k](); paint(); } catch (e) { note.textContent = 'Version ' + k + ' hit an error: ' + e.message; if (window.console) console.error(e); }
  }
  var chrome = document.createElement('div'); chrome.className = 'rl-chrome';
  chrome.innerHTML = '<button type="button" data-a="p">‹</button><span class="nm"></span><button type="button" data-a="n">›</button><button type="button" data-a="r">Reset</button>';
  var note = document.createElement('div'); note.className = 'rl-note';
  function label() { chrome.querySelector('.nm').innerHTML = '<b>' + (v < 10 ? '0' : '') + v + '</b>' + NAMES[v - 1]; note.textContent = NOTES[v - 1]; }
  chrome.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a;
    if (a === 'p') render(v === 1 ? N : v - 1); if (a === 'n') render(v === N ? 1 : v + 1); if (a === 'r') { st = { theme: 'light', font: 'sans', size: 'M' }; render(v); } });
  addEventListener('keydown', function (e) { if (v === 10) return; if (e.key === '[') render(v === 1 ? N : v - 1); if (e.key === ']') render(v === N ? 1 : v + 1); });
  window.RL_NOTES = NOTES; window.RL_NAMES = NAMES;
  function start() { document.body.appendChild(note); document.body.appendChild(chrome); render(v); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
