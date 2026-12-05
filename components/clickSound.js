/* One click sound for the whole site. Opening or pressing something plays it as is;
   closing or going back (Close, Back, Escape) plays it an octave lower (half speed). */
const SRC = '/SOUND/click.mp3';
const TARGET = 'a[href],button,[role="button"],[role="tab"],[onclick],summary,label,input[type="checkbox"],input[type="radio"],.box,.project-card,.cs-next-card';
const CLOSE = '#vwClose,.vp .x,.mback,.e-back,.cs-back,[aria-label^="Close" i],[aria-label^="Back" i],[data-sound="close"]';
let ctx, buf, loading;

function load() {
  if (buf || loading) return loading;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = ctx || new AC();
  loading = fetch(SRC).then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no)))
    .then(b => { buf = b; }).catch(() => { loading = null; });
  return loading;
}
function play(deep) {
  if (!ctx) load();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const go = () => {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf; s.playbackRate.value = deep ? 0.5 : 1; g.gain.value = 0.6;
    s.connect(g).connect(ctx.destination); s.start();
  };
  if (buf) go(); else load() && loading.then(() => buf && go());
}
const isClose = el => !!el.closest(CLOSE) || /^\s*(close|back)\s*$/i.test(el.textContent || '');

export function initClickSound() {
  if (window.__bwClick) return; window.__bwClick = true;
  addEventListener('pointerdown', () => load(), { once: true, capture: true });
  addEventListener('click', e => {
    const el = e.target.closest && e.target.closest(TARGET);
    if (!el || el.disabled) return;
    play(isClose(el));
  }, true);
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { const vw = document.querySelector('.vw.open'); if (vw) play(true); }
  }, true);
}
