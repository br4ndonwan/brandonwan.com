/* Case study and article dock on phones: Back, plus the section you're reading with arrows to step
   through. Same as before (bw-nav.js, version 2); built when a case study or article is shown and
   removed with it. Desktop doesn't show it: those pages have their own side nav. */
import { watchLanding } from './landing';
const OUT = 'cubic-bezier(.23,1,.32,1)';

export function buildCaseDock({ back, go, footer }) {
  const nav = document.createElement('nav');
  nav.className = 'bw-nav bw-mobile-only bw-case cs-v2';
  nav.setAttribute('aria-label', 'Case study');
  footer.parentNode.insertBefore(nav, footer);

  // phones: rests just above the footer, like the site nav
  const phone = matchMedia('(max-width:640px)');
  const dock = () => {
    nav.classList.toggle('is-dock', phone.matches);
    document.documentElement.classList.toggle('bw-docked', phone.matches);
  };
  dock();
  phone.addEventListener('change', dock);

  const grouped = !!document.querySelector('.echo section[data-group]');
  let secs = [{ el: document.querySelector('.echo > header'), name: 'Context' }];
  document.querySelectorAll(grouped ? '.echo section[data-group]' : '.echo section[data-nav]').forEach(el => {
    const n = grouped ? el.dataset.group : el.dataset.nav;
    if (n && secs[secs.length - 1].name !== n) secs.push({ el, name: n });
  });
  if (!secs[0].el) { // articles: the header, then each heading in the piece
    secs = [{ el: document.querySelector('.page > .head') || document.querySelector('main'), name: 'Context' }];
    document.querySelectorAll('.prose h3[id]').forEach(el => secs.push({ el, name: el.textContent.replace(/\.\s*$/, '') }));
  }
  secs = secs.filter(s => s.el);
  const N = secs.length;
  let on = -1;

  const b = document.createElement('a'); b.className = 'cs-back'; b.href = back; b.textContent = 'Back';
  b.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(back); });
  const sec = document.createElement('div'); sec.className = 'cs-sec';
  const label = document.createElement('span'); label.className = 'cs-label';
  const chev = d => '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="' + (d < 0 ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6l-3.5 3.5') + '" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'cs-step l'; prev.innerHTML = chev(-1); prev.setAttribute('aria-label', 'Previous section');
  const next = document.createElement('button'); next.type = 'button'; next.className = 'cs-step r'; next.innerHTML = chev(1); next.setAttribute('aria-label', 'Next section');
  sec.append(prev, label, next);
  nav.append(b, sec);

  const jump = i => scrollTo({ top: i ? Math.max(0, secs[i].el.getBoundingClientRect().top + scrollY - 24) : 0, behavior: 'smooth' });
  const swap = (i, dx) => {
    label.textContent = secs[i].name;
    if (label.animate) label.animate([{ opacity: 0, transform: 'translate(' + dx + 'px,0)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: OUT });
  };
  const onChange = (i, p) => { swap(i, i > p ? 10 : -10); prev.disabled = i === 0; next.disabled = i === N - 1; };
  let lock = 0; // after a jump, hold the chosen section until the scroll settles
  const set = i => { if (i === on) return; const p = on < 0 ? i : on; on = i; lock = Date.now(); onChange(i, p); };
  prev.addEventListener('click', () => { if (on > 0) { set(on - 1); jump(on); } });
  next.addEventListener('click', () => { if (on < N - 1) { set(on + 1); jump(on); } });

  const mark = () => {
    if (Date.now() - lock < 900) return;
    let i = 0;
    secs.forEach((s, k) => { if (s.el.getBoundingClientRect().top < innerHeight * 0.4) i = k; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = N - 1;
    if (i !== on) { const p = on < 0 ? i : on; on = i; onChange(i, p); }
  };
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; mark(); }); }, { passive: true });
  addEventListener('scrollend', () => { lock = 0; mark(); });
  addEventListener('resize', mark);
  mark();
  watchLanding(nav); // its listeners belong to the page, so they're cleaned up with it
  return nav;
}
