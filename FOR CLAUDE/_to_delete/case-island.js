/* Case study dynamic island (lab only). Sits at the top on desktop and on phones. Injected into a case study page by case-island-lab.html.
   window.__islandV picks the version:
   1 Hero: the island is the hero (title, facts, cover) and shrinks into the Back + section bar.
   2 Hero + next: same, and at the end it grows into the next case study.
   3 Quiet: always bar sized. Shows the title at the top, sections while reading, the next case study at the end. */
(function () {
  if (window.__islandOn) return; window.__islandOn = true;
  var V = window.__islandV || 1;
  var phone = matchMedia('(max-width:640px)').matches;
  var OUT = 'cubic-bezier(.23,1,.32,1)', MOVE = 'cubic-bezier(.77,0,.175,1)';
  var header = document.querySelector('.echo > header'); if (!header) return;
  var title = (header.querySelector('h1') || {}).textContent || '';
  var tag = (header.querySelector('.e-body > p') || {}).textContent || '';
  var facts = [].map.call(header.querySelectorAll('.e-facts p'), function (p) {
    var l = p.querySelector('.e-faint'); var lab = l ? l.textContent : ''; return [lab, p.textContent.replace(lab, '').trim()];
  });
  var hv = header.querySelector('video'), hs = hv && hv.querySelector('source');
  var NEXT = {
    mec: ['refinery.html', 'Branding for Refinery125', 'VIDEO%20ASSETS/Refinery/cover-motion-poster-v2.jpg'],
    refinery: ['tcs.html', 'Learnings from The Creative Solution', 'VIDEO%20ASSETS/TCS/tcs-cover-motion-poster-v2.jpg'],
    tcs: ['mec.html', 'MEC Events', 'VIDEO%20ASSETS/MEC/mec-cover-motion-poster-v5.jpg']
  };
  var key = (location.pathname.match(/(mec|refinery|tcs)/) || [])[1] || 'mec';
  var next = NEXT[key];

  var grouped = !!document.querySelector('.echo section[data-group]');
  var secs = [{ el: header, name: 'Intro' }];
  [].forEach.call(document.querySelectorAll(grouped ? '.echo section[data-group]' : '.echo section[data-nav]'), function (el) {
    var n = grouped ? el.dataset.group : el.dataset.nav; if (n && secs[secs.length - 1].name !== n) secs.push({ el: el, name: n });
  });
  var N = secs.length;

  var big = V !== 3;
  var css = document.createElement('style');
  css.textContent =
    '.bw-case,.e-nav,.e-mbar,.e-msheet,.echo .e-back{display:none!important}' +
    (big ? '.echo > header{display:none!important}' : '') +
    (phone && !big ? '.echo{padding-top:88px!important}' : '') +
    '.isl{position:fixed;z-index:1200;display:flex;flex-direction:column;padding:4px;border-radius:10px;overflow:hidden;' +
      'background:rgba(229,229,229,.5);backdrop-filter:blur(50px);-webkit-backdrop-filter:blur(50px);' +
      'font:400 14px/1.4 "Geist",-apple-system,sans-serif;letter-spacing:.02em;color:rgba(42,38,34,.88);' +
      'transition:width .26s ' + MOVE + ',border-radius .26s ' + MOVE + '}' +
    (phone ? '.isl{left:12px;right:12px;top:calc(12px + env(safe-area-inset-top))}'
           : '.isl{top:20px;left:50%;transform:translateX(-50%)}') +
    '.isl.is-big{border-radius:16px}' +
    '.isl button{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.isl button:active{transform:scale(.98)}' +
    '.isl-x{height:0;overflow:hidden;transition:height .26s ' + MOVE + '}' +
    '.isl-x > div{padding:12px 12px 16px;opacity:0;transition:opacity .12s ' + OUT + '}' +
    '.isl-x.is-on > div{opacity:1;transition:opacity .2s ' + OUT + ' .1s}' +
    '.isl-bar{flex:none;display:flex;align-items:center;height:40px}' +
    '.isl-back{flex:0 0 95px;height:40px;border-radius:10px;background:#fff;color:rgba(0,0,0,.4)!important;display:flex;align-items:center;justify-content:center;text-decoration:none}' +
    '.isl-sec{position:relative;flex:1;min-width:0;height:32px;display:flex;align-items:center;justify-content:center;color:rgba(0,0,0,.4)}' +
    '.isl-sec .lab{max-width:calc(100% - 88px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.isl-sec .lab.ink{color:rgba(42,38,34,.88)}' +
    '.isl-st{position:absolute;top:0;bottom:0;width:44px;display:flex;align-items:center;justify-content:center;transition:opacity .2s ' + OUT + '}' +
    '.isl-st.l{left:0}.isl-st.r{right:0}.isl-st[disabled]{opacity:.25;pointer-events:none}' +
    /* hero */
    '.hx video{display:block;width:100%;height:auto;border-radius:10px;margin-bottom:16px;background:#ddd}' +
    '.hx h2{font:inherit;font-size:20px;line-height:1.2;color:#000}' +
    '.hx .s{margin-top:6px;color:rgba(42,38,34,.55)}' +
    '.hx .f{margin-top:20px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;font-size:13px}' +
    '.hx .f span{display:block;color:rgba(42,38,34,.36);margin-bottom:2px}' +
    (phone ? '.hx .f{display:flex;flex-direction:column;gap:8px;margin-top:16px}.hx .f p{display:grid;grid-template-columns:72px minmax(0,1fr);gap:12px}.hx .f span{margin:0}' : '') +
    /* next */
    '.nx{display:flex;align-items:center;gap:14px;width:100%;text-align:left}' +
    '.nx img{width:88px;aspect-ratio:16/10;object-fit:cover;border-radius:7px;flex:none;background:#ddd}' +
    '.nx span{display:block;font-size:13px;color:rgba(42,38,34,.36)}' +
    '.nx b{display:block;font-weight:400;color:#000}';
  document.head.appendChild(css);

  var isl = document.createElement('nav'); isl.className = 'isl'; isl.setAttribute('aria-label', 'Case study');
  var x = document.createElement('div'); x.className = 'isl-x';
  var bar = document.createElement('div'); bar.className = 'isl-bar';
  var chev = function (d) { return '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="' + (d < 0 ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6l-3.5 3.5') + '" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
  bar.innerHTML = '<a class="isl-back" href="/">Back</a><div class="isl-sec"><button type="button" class="isl-st l" aria-label="Previous section">' + chev(-1) + '</button><button type="button" class="lab"></button><button type="button" class="isl-st r" aria-label="Next section">' + chev(1) + '</button></div>';
  isl.append(x, bar); document.body.appendChild(isl);
  var lab = bar.querySelector('.lab'), pv = bar.querySelector('.l'), nx = bar.querySelector('.r');

  // desktop keeps the page clear of the big island at the top
  if (big) {
    var sp = document.createElement('div'); sp.style.gridColumn = '1 / -1'; sp.className = 'isl-spacer';
    document.querySelector('.echo').prepend(sp);
    document.querySelector('.echo').style.paddingTop = '0';
  }

  var heroHTML = function () {
    var f = facts.map(function (p) { return '<p><span>' + p[0] + '</span>' + p[1] + '</p>'; }).join('');
    return '<div class="hx">' + (hs ? '<video muted loop playsinline autoplay preload="auto" poster="' + (hv.getAttribute('poster') || '') + '" src="' + hs.getAttribute('src') + '"></video>' : '') +
      '<h2>' + title + '</h2>' + (tag ? '<p class="s">' + tag + '</p>' : '') + '<div class="f">' + f + '</div></div>';
  };
  var nextHTML = function () { return '<button type="button" class="nx"><img src="' + next[2] + '" alt=""><div><span>Next case study</span><b>' + next[1] + '</b></div></button>'; };
  var W = phone ? null : { hero: 560, bar: 350, next: 420 };

  var state = '', on = 0;
  function setState(s) {
    if (s === state) return; state = s;
    var open = (s === 'hero' && big) || (s === 'next' && V === 2);
    if (W) isl.style.width = W[open ? s : 'bar'] + 'px';
    isl.classList.toggle('is-big', open);
    if (open) {
      x.innerHTML = '<div>' + (s === 'hero' ? heroHTML() : nextHTML()) + '</div>';
      if (s === 'next') x.querySelector('.nx').onclick = function () { location.href = next[0] + '?island=' + V; };
      var inner = x.firstChild;
      // measure at the width it will have
      requestAnimationFrame(function () {
        x.style.height = inner.scrollHeight + 'px'; x.classList.add('is-on');
        if (s === 'hero') {
          var v = inner.querySelector('video');
          if (v) v.addEventListener('loadedmetadata', function () { if (state === 'hero') x.style.height = inner.scrollHeight + 'px'; sizeSpacer(); });
          sizeSpacer();
        }
      });
    } else { x.classList.remove('is-on'); x.style.height = '0px'; }
    label();
  }
  function sizeSpacer() {
    var sp = document.querySelector('.isl-spacer'); if (!sp || state !== 'hero') return;
    setTimeout(function () {
      if (state !== 'hero' || scrollY > 40) return;
      var top = sp.getBoundingClientRect().top, first = secs[1] && secs[1].el;
      var gap = first ? first.getBoundingClientRect().top - sp.getBoundingClientRect().bottom : 0;
      sp.style.height = Math.max(0, isl.getBoundingClientRect().bottom - top + 96 - gap) + 'px';
    }, 300);
  }
  function label() {
    var txt, ink = false;
    if (V === 3 && state === 'hero') { txt = title; ink = true; }
    else if (V === 3 && state === 'next') { txt = 'Next: ' + next[1]; ink = true; }
    else txt = secs[on].name;
    if (lab.textContent !== txt) {
      lab.textContent = txt; lab.classList.toggle('ink', ink);
      if (lab.animate) lab.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: OUT });
    }
    pv.disabled = on === 0; nx.disabled = on === N - 1 && !(V === 3 && state === 'next');
  }
  function jump(i) { scrollTo({ top: i ? Math.max(0, secs[i].el.getBoundingClientRect().top + scrollY - (phone ? 76 : 96)) : 0, behavior: 'smooth' }); }
  pv.onclick = function () { if (on > 0) { on--; lock = Date.now(); label(); jump(on); } };
  nx.onclick = function () { if (V === 3 && state === 'next') { location.href = next[0] + '?island=' + V; return; } if (on < N - 1) { on++; lock = Date.now(); label(); jump(on); } };
  lab.onclick = function () { if (V === 3 && state === 'next') location.href = next[0] + '?island=' + V; else if (V === 3 && state === 'hero') jump(1); };

  var lock = 0;
  function tick() {
    var y = scrollY, end = innerHeight + y >= document.documentElement.scrollHeight - (phone ? 420 : 360);
    var s = y < 40 ? 'hero' : (end && V !== 1) ? 'next' : 'bar';
    if (V === 1 && s === 'next') s = 'bar';
    if (Date.now() - lock > 900) {
      var i = 0; secs.forEach(function (sc, k) { if (sc.el.offsetParent !== null && sc.el.getBoundingClientRect().top < innerHeight * 0.4) i = k; });
      if (y < 40) i = 0;
      on = i;
    }
    setState(s); label();
  }
  var raf = 0;
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tick(); }); }, { passive: true });
  addEventListener('resize', function () { if (state === 'hero' || state === 'next') x.style.height = x.firstChild.scrollHeight + 'px'; });
  tick();
})();
