/* The white pill in a row of tabs follows the pointer: it slides to whatever you point at and slides
   back to the selected tab when you leave the row. Desktop only. */
export function hoverPill(row, itemSel, pill, onSel = '.on') {
  if (!row || !pill || row.__hp || !matchMedia('(hover:hover) and (pointer:fine)').matches) return () => {};
  row.__hp = true;
  const to = (el) => { pill.style.width = el.offsetWidth + 'px'; pill.style.transform = `translateX(${el.offsetLeft}px)`; };
  const over = (e) => {
    const el = e.target.closest(itemSel); if (!el || !row.contains(el)) return;
    row.classList.add('is-hovering'); row.querySelectorAll(itemSel).forEach(x => x.classList.toggle('is-hov', x === el)); to(el);
  };
  const leave = () => {
    row.classList.remove('is-hovering'); row.querySelectorAll(itemSel).forEach(x => x.classList.remove('is-hov'));
    const on = row.querySelector(itemSel + onSel); if (on) to(on);
  };
  row.addEventListener('pointerover', over); row.addEventListener('pointerleave', leave);
  return () => { row.removeEventListener('pointerover', over); row.removeEventListener('pointerleave', leave); row.__hp = false; };
}
if (typeof window !== 'undefined') window.__bwHoverPill = hoverPill;
