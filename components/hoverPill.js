/* A soft pill that follows the pointer across a row of tabs. The first time you point in, it fades in
   where you are; after that it glides from tab to tab; when you leave the row it fades out. The white
   pill stays on the selected tab. Desktop only. */
export function hoverPill(row, itemSel, { top = 5, height = 38, radius = 10 } = {}) {
  if (!row || row.__hp || !matchMedia('(hover:hover) and (pointer:fine)').matches) return () => {};
  const pill = document.createElement('b');
  pill.className = 'bw-hp'; pill.setAttribute('aria-hidden', 'true');
  pill.style.cssText = `top:${top}px;height:${height}px;border-radius:${radius}px`;
  row.prepend(pill); row.__hp = true;
  let shown = false;
  const to = (el) => {
    if (!shown) pill.style.transition = 'none';
    pill.style.width = el.offsetWidth + 'px';
    pill.style.transform = `translateX(${el.offsetLeft}px)`;
    if (!shown) { void pill.offsetWidth; pill.style.transition = ''; shown = true; }
    pill.classList.add('on');
  };
  const over = (e) => { const el = e.target.closest(itemSel); if (el && row.contains(el)) to(el); };
  const leave = () => { pill.classList.remove('on'); shown = false; };
  row.addEventListener('pointerover', over);
  row.addEventListener('pointerleave', leave);
  return () => { row.removeEventListener('pointerover', over); row.removeEventListener('pointerleave', leave); pill.remove(); row.__hp = false; };
}
if (typeof window !== 'undefined') window.__bwHoverPill = hoverPill;
