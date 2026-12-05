/* Phones: while the nav floats over the page it's roomier; as it comes to rest on the footer it eases
   down to the footer's size, so the two line up. Back up the page, and it grows again. */
export function watchLanding(nav) {
  let big = null, raf = 0;
  const check = () => {
    raf = 0;
    const foot = document.getElementById('bw-footer');
    if (!foot || !nav.isConnected) return;
    if (!nav.classList.contains('is-dock')) { nav.classList.remove('is-big'); big = null; return; }
    // the dock floats this far above the bottom of the screen; it has landed once the spot it rests in
    // (just above the footer) has scrolled up to meet it
    const floatGap = parseFloat(getComputedStyle(nav).bottom) || 24;
    // a few px of slack either way, so it never flips back and forth right at the edge
    const d = foot.getBoundingClientRect().top - 8 - (innerHeight - floatGap);
    const landed = big === false ? d <= 12 : d <= -4;
    if (big === !landed) return;
    const first = big === null;
    big = !landed;
    if (first) nav.style.transition = 'none';
    nav.classList.toggle('is-big', big);
    if (first) {
      nav.querySelectorAll('*').forEach(el => { el.style.transition = 'none'; });
      void nav.offsetWidth;
      nav.style.transition = '';
      nav.querySelectorAll('*').forEach(el => { el.style.transition = ''; });
    }
  };
  const soon = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  const ro = new ResizeObserver(soon); ro.observe(document.documentElement);
  check();
  return () => { removeEventListener('scroll', soon); removeEventListener('resize', soon); ro.disconnect(); cancelAnimationFrame(raf); };
}
