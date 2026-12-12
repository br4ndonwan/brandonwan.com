/* Top bar nav (after yuriroga.com and gentle.systems): a row of grey boxes across the top.
   Drop <script src="bw-topnav.js" defer></script> into a page. Style: <html data-nav="gentle"> (default) or "yuri". */
(function () {
  var ITEMS = [
    ['Work', 'index.html', /(^\/$|index|home|foodstash|mec|refinery|tcs|devices)/],
    ['About', 'about.html', /about/],
    ['Playground', 'playground.html', /playground|posters/],
    ['Writings', 'writings.html', /writing/]
  ];
  var WORK = [
    ['Food Stash', 'foodstash.html', 'CS-001'],
    ['MEC', 'mec.html', 'CS-002'],
    ['Refinery', 'refinery.html', 'CS-003'],
    ['The Creative Solution', 'tcs.html', 'CS-004'],
    ['Yeezy', '', 'Soon']
  ];
  var path = location.pathname.toLowerCase(), active = 0;
  ITEMS.forEach(function (it, i) { if (it[2].test(path)) active = i; });
  if (/\/$/.test(path)) active = 0;

  var css = document.createElement('style');
  css.textContent =
    '.nav-wrapper,.mobile-nav-pill,.mobile-nav-overlay,.bw-nav{display:none!important}' +
    '.bw-top{position:fixed;left:0;right:0;top:0;z-index:1000;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:8px;' +
      'padding:10px clamp(10px,1.4vw,20px);font:400 13px/1 "Geist","Geist RF",-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.02em;color:rgba(42,38,34,.88);' +
      '-webkit-font-smoothing:antialiased;pointer-events:none}' +
    '.bw-top::before{content:"";position:absolute;inset:0 0 -40px;z-index:-1;pointer-events:none;' +
      'background:linear-gradient(rgba(255,255,255,.92) 0%,rgba(255,255,255,.75) 55%,rgba(255,255,255,0) 100%)}' +
    '.bw-top>*{pointer-events:auto}' +
    '.bw-top .t-box{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;height:32px;padding:0 12px;border-radius:6px;' +
      'background:rgba(240,240,240,.88);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:inherit;text-decoration:none;white-space:nowrap;min-width:0;' +
      'transition:background-color .15s ease-out,scale .15s ease-out;-webkit-tap-highlight-color:transparent;border:0;font:inherit;letter-spacing:inherit;cursor:pointer;text-align:left}' +
    '.bw-top .t-name{grid-column:1/span 4;cursor:default}' +
    '.bw-top .t-name b{font-weight:400;color:#000}' +
    '.bw-top .t-name span{color:rgba(42,38,34,.4);overflow:hidden;text-overflow:ellipsis}' +
    '.bw-top .t-item{grid-column:span 2}' +
    '.bw-top a.t-box:hover,.bw-top button.t-box:hover{background:rgba(228,228,228,.92)}' +
    '.bw-top a.t-box:active,.bw-top button.t-box:active{scale:.98}' +
    '.bw-top .t-item.is-on{color:#000}' +
    '.bw-top .t-item.is-on i{width:5px;height:5px;border-radius:50%;background:#000;flex:none}' +
    '.bw-top .t-item svg{flex:none;color:rgba(42,38,34,.45);transition:transform .3s cubic-bezier(.22,1,.36,1)}' +
    '.bw-top .t-drop{grid-column:span 2;position:relative}' +
    '.bw-top .t-drop>.t-box{width:100%}' +
    '.bw-top .t-drop.open>.t-box svg{transform:rotate(180deg)}' +
    '.bw-top .t-menu{position:absolute;left:0;right:0;top:calc(100% + 6px);border-radius:6px;background:rgba(240,240,240,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);' +
      'padding:4px;opacity:0;transform:translateY(-4px);pointer-events:none;transition:opacity .2s,transform .35s cubic-bezier(.22,1,.36,1)}' +
    '.bw-top .t-drop.open .t-menu{opacity:1;transform:none;pointer-events:auto}' +
    '.bw-top .t-menu a{display:flex;justify-content:space-between;gap:12px;padding:9px 8px;border-radius:4px;color:inherit;text-decoration:none;white-space:nowrap}' +
    '.bw-top .t-menu a span{color:rgba(42,38,34,.4)}' +
    '.bw-top .t-menu a:hover{background:rgba(0,0,0,.05)}' +
    '.bw-top .t-menu a.soon{pointer-events:none;color:rgba(42,38,34,.4)}' +
    /* Yuri: thinner, smaller, the name set wide in caps */
    'html[data-nav="yuri"] .bw-top{font-size:11px;gap:10px;padding:10px}' +
    'html[data-nav="yuri"] .bw-top .t-box{height:28px;border-radius:6px;padding:0 14px;background:rgba(243,243,243,.9)}' +
    'html[data-nav="yuri"] .bw-top .t-name b{font-weight:500;letter-spacing:.14em;text-transform:uppercase}' +
    'html[data-nav="yuri"] .bw-top .t-name{grid-column:1/span 6}' +
    'html[data-nav="yuri"] .bw-top .t-item,html[data-nav="yuri"] .bw-top .t-drop{grid-column:span 2}' +
    'html[data-nav="yuri"] .bw-top .t-item[data-i="2"],html[data-nav="yuri"] .bw-top .t-item[data-i="3"]{display:none}' +
    'html[data-nav="yuri"] .bw-top .t-more{display:flex}' +
    '.bw-top .t-more{display:none}' +
    /* Phone: name on its own row, the four boxes below */
    '@media (max-width:760px){.bw-top{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:8px 10px}' +
      '.bw-top .t-name,html[data-nav="yuri"] .bw-top .t-name{grid-column:1/-1}' +
      '.bw-top .t-item,.bw-top .t-drop,html[data-nav="yuri"] .bw-top .t-item,html[data-nav="yuri"] .bw-top .t-drop{grid-column:span 1}' +
      'html[data-nav="yuri"] .bw-top .t-item[data-i="2"],html[data-nav="yuri"] .bw-top .t-item[data-i="3"]{display:flex}html[data-nav="yuri"] .bw-top .t-more{display:none}' +
      '.bw-top .t-menu{right:auto;width:calc(100vw - 20px);background:rgba(240,240,240,.98)}.page-wrap{padding-top:112px!important}.bw-top .t-item svg{display:none}.bw-top .t-name span{font-size:inherit}.bw-top .t-box{padding:0 10px}}';
  document.head.appendChild(css);

  var CHEV = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 3.5 5 6.5 8 3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function mount() {
    var nav = document.createElement('nav');
    nav.className = 'bw-top'; nav.setAttribute('aria-label', 'Site');
    var h = '<a class="t-box t-name" href="index.html" style="cursor:pointer"><b>Brandon Wan</b><span>Product Designer, Vancouver</span></a>';
    ITEMS.forEach(function (it, i) {
      var on = i === active ? ' is-on' : '';
      if (i === 0) {
        h += '<div class="t-drop t-item' + on + '" data-i="0"><button class="t-box" type="button" aria-expanded="false">' + it[0] + CHEV + '</button><div class="t-menu">' +
          WORK.map(function (w) { return '<a href="' + (w[1] || '#') + '"' + (w[1] ? '' : ' class="soon"') + '>' + w[0] + '<span>' + w[2] + '</span></a>'; }).join('') + '</div></div>';
      } else {
        h += '<a class="t-box t-item' + on + '" data-i="' + i + '" href="' + it[1] + '"' + (on ? ' aria-current="page"' : '') + '>' + it[0] + (on ? '<i></i>' : '') + '</a>';
      }
    });
    /* Yuri style folds Playground and Writings into one box */
    h += '<div class="t-drop t-more"><button class="t-box" type="button">More' + CHEV + '</button><div class="t-menu">' +
      ITEMS.slice(2).map(function (it) { return '<a href="' + it[1] + '">' + it[0] + '<span></span></a>'; }).join('') + '</div></div>';
    nav.innerHTML = h;
    document.body.appendChild(nav);

    nav.querySelectorAll('.t-drop').forEach(function (d) {
      var b = d.querySelector('button');
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var o = !d.classList.contains('open');
        nav.querySelectorAll('.t-drop').forEach(function (x) { x.classList.remove('open'); });
        d.classList.toggle('open', o); b.setAttribute('aria-expanded', o);
      });
    });
    document.addEventListener('click', function () { nav.querySelectorAll('.t-drop').forEach(function (x) { x.classList.remove('open'); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') nav.querySelectorAll('.t-drop').forEach(function (x) { x.classList.remove('open'); }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
