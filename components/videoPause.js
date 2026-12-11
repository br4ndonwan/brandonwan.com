/* A small pause / play button on every case-study video (the ones marked data-play).
   Not on the cover at the top, the next-case-study card, or the animated drawings.
   It sits in the bottom-right corner in a frosted square, shows when you point at the video,
   and stays visible while the video is paused. Only hovering the video itself (or the button) shows it,
   so a picture sharing the same box doesn't. On phones it's always there. */

const CSS = `
.bw-vp { position:absolute; right:12px; bottom:12px; z-index:2; display:flex; align-items:center; justify-content:center;
  width:32px; height:32px; padding:0; border:0; border-radius:8px; cursor:pointer;
  background:rgba(241,241,241,.72); -webkit-backdrop-filter:blur(20px); backdrop-filter:blur(20px);
  color:rgba(0,0,0,.55); opacity:0; transition:opacity .2s cubic-bezier(.23,1,.32,1), color .15s ease; }
.bw-vp:hover { color:#000; }
.bw-vp:focus-visible { opacity:1; outline:2px solid rgba(0,0,0,.4); outline-offset:2px; }
.bw-vp svg { display:block; width:12px; height:12px; }
.bw-vp .i-play { display:none; }
.bw-vp.held .i-play { display:block; } .bw-vp.held .i-pause { display:none; }
.bw-vp.show, .bw-vp:hover, .bw-vp.held { opacity:1; }
@media (hover:none) { .bw-vp { opacity:1; } }
`;
const ICONS = '<svg class="i-pause" viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="2" width="2.4" height="8" rx=".8" fill="currentColor"/><rect x="7.1" y="2" width="2.4" height="8" rx=".8" fill="currentColor"/></svg>'
  + '<svg class="i-play" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.3v7.4a.6.6 0 0 0 .9.5l6-3.7a.6.6 0 0 0 0-1L4.4 1.8a.6.6 0 0 0-.9.5Z" fill="currentColor"/></svg>';

function add(v) {
  if (v.dataset.bwVp || v.closest('.e-hero, .cs-next, .card-video-wrap, header')) return;
  v.dataset.bwVp = '1';
  const box = v.parentElement; if (!box) return;
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  box.classList.add('bw-vh');
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'bw-vp'; b.innerHTML = ICONS;
  const label = () => { const h = !!v.dataset.held; b.classList.toggle('held', h); b.setAttribute('aria-label', h ? 'Play video' : 'Pause video'); b.title = h ? 'Play' : 'Pause'; };
  b.onclick = e => {
    e.stopPropagation();
    if (v.dataset.held) { delete v.dataset.held; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else { v.dataset.held = '1'; v.pause(); }
    label();
  };
  label(); box.appendChild(b);
  // show on hover of the video itself, not the whole box (a picture can sit beside it)
  const off = e => { const t = e.relatedTarget; if (t !== v && t !== b && !b.contains(t)) b.classList.remove('show'); };
  v.addEventListener('mouseenter', () => b.classList.add('show'));
  v.addEventListener('mouseleave', off);
  b.addEventListener('mouseleave', off);
  // pin it to the video's own bottom-right corner, even when a caption or another picture shares the box
  const place = () => {
    b.style.top = (v.offsetTop + v.offsetHeight - 44) + 'px';
    b.style.left = (v.offsetLeft + v.offsetWidth - 44) + 'px';
    b.style.right = 'auto'; b.style.bottom = 'auto';
  };
  place();
  if (window.ResizeObserver) new ResizeObserver(place).observe(v);
  v.addEventListener('loadedmetadata', place);
}

export function initVideoPause() {
  if (window.__bwVp) return; window.__bwVp = true;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const scan = () => document.querySelectorAll('video[data-play]').forEach(add);
  scan();
  // pages swap without a reload, so watch for new videos
  new MutationObserver(() => { clearTimeout(scan.t); scan.t = setTimeout(scan, 60); })
    .observe(document.body, { childList: true, subtree: true });
}
