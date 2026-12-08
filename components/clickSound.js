/* Three click sounds for the whole site, kept quiet:
   click1  nav, sidebars, links and every other control
   click2  opening a case study, a Playground piece or an article
   click3  leaving one of those (Close, Back, Escape)
   carousel.mp3  each slide a case-study carousel lands on */
const SRC = ['/SOUND/click1.mp3?v=2', '/SOUND/click2.mp3', '/SOUND/click3.mp3', '/SOUND/carousel.mp3?v=2'];
const VOL = 0.42;
const TARGET = 'a[href],button,[role="button"],[role="tab"],[onclick],summary,label,input[type="checkbox"],input[type="radio"],.box,.project-card,.cs-next-card';
const CLOSE = '#vwClose,.vp .x,.mback,.e-back,.cs-back,[aria-label^="Close" i],[aria-label^="Back" i],[data-sound="close"]';
const OPEN_EL = '.box,.project-card,.cs-next-card,[data-sound="open"]';
const OPEN_URL = /\/(mec|refinery|tcs|yeezy|maestro|foodstash|devices|writing-[\w-]+)(\.html)?([?#]|$)/;
let ctx, bufs = [], loading;

function load() {
  if (loading) return loading;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = ctx || new AC();
  loading = Promise.all(SRC.map((u, i) => fetch(u).then(r => r.arrayBuffer())
    .then(a => ctx.decodeAudioData(a)).then(b => { bufs[i] = b; }).catch(() => {})));
  return loading;
}
function play(i) {
  load(); if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const go = () => {
    if (!bufs[i]) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = bufs[i]; g.gain.value = VOL * (i === 3 ? 0.392 : 1); s.connect(g).connect(ctx.destination); s.start();   // the carousel sound sits lower (0.8 x 0.7 x 0.7)
  };
  if (bufs[i]) go(); else loading.then(go);
}
function kind(el) {
  if (el.closest(CLOSE) || /^\s*(close|back)\s*$/i.test(el.textContent || '')) return 2;
  if (el.closest(OPEN_EL)) return 1;
  const href = el.getAttribute('href') || ((el.getAttribute('onclick') || '').match(/['"]([^'"]+\.html[^'"]*)['"]/) || [])[1];
  if (href && OPEN_URL.test(href) && !el.closest('.bw-nav')) return 1;
  return 0;
}

export function initClickSound() {
  if (window.__bwClick) return; window.__bwClick = true;
  addEventListener('pointerdown', () => load(), { once: true, capture: true });
  addEventListener('bw-carousel', () => play(3));
  // the Playground map runs in its own frame and asks for its sounds by message
  addEventListener('message', e => { if (e.origin === location.origin && e.data && typeof e.data.bwSound === 'number') play(e.data.bwSound); });
  addEventListener('click', e => {
    // clicking the empty space around an open Playground piece closes it
    if (e.target.classList && e.target.classList.contains('vw') && e.target.classList.contains('open')) { play(2); return; }
    const el = e.target.closest && e.target.closest(TARGET);
    if (!el || el.disabled) return;
    play(kind(el));
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('.vw.open')) play(2); }, true);
}
