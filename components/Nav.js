'use client';
/* Top nav (Work / About / Playground / Writings). It's drawn once and never reloads, so the white pill
   just slides to the page you pick. On phones it rests above the footer and sticks to the bottom.
   Case studies and articles hide it (they have their own dock on phones). */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { watchLanding } from './landing';

const ITEMS = [
  ['Work', '/', /^\/($|index|home|foodstash|mec|refinery|tcs|devices|yeezy|maestro)/],
  ['About', '/about', /^\/about/],
  ['Playground', '/playground', /^\/(playground|posters)/],
  ['Writings', '/writings', /^\/writing/],
];
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
export const activeIndex = (path) => { const i = ITEMS.findIndex(it => it[2].test(path)); return i < 0 ? 0 : i; };

export default function Nav({ path, hidden, footAuto, go }) {
  const nav = useRef(null), ind = useRef(null), links = useRef([]);
  const active = activeIndex(path);
  const first = useRef(true);

  const place = (i, instant) => {
    const a = links.current[i], el = ind.current; if (!a || !el) return;
    if (instant) el.style.transition = 'none';
    el.style.width = a.offsetWidth + 'px';
    el.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    if (instant) { void el.offsetWidth; el.style.transition = ''; }
  };

  // slide to the page you're on (instantly the first time)
  useIso(() => { if (hidden) return; place(active, first.current); first.current = false; }, [active, hidden]);

  useEffect(() => {
    if (hidden) return;
    const settle = () => place(activeIndex(location.pathname), true);
    addEventListener('resize', settle);
    if (document.fonts) document.fonts.ready.then(settle);
    return () => removeEventListener('resize', settle);
  }, [hidden]);

  // the soft hover pill (desktop only; on phones the nav is a dock)
  useEffect(() => {
    if (hidden || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const n = nav.current; if (!n) return;
    const over = (e) => {
      const a = e.target.closest('a'); if (!a || !n.contains(a)) return;
      const i = links.current.indexOf(a); if (i < 0) return;
      n.classList.add('is-hovering'); links.current.forEach((l, k) => l && l.classList.toggle('is-hov', k === i)); place(i);
    };
    const leave = () => { n.classList.remove('is-hovering'); links.current.forEach(l => l && l.classList.remove('is-hov')); place(activeIndex(location.pathname)); };
    n.addEventListener('pointerover', over); n.addEventListener('pointerleave', leave);
    return () => { n.removeEventListener('pointerover', over); n.removeEventListener('pointerleave', leave); };
  }, [hidden]);

  // phones: in the page above the footer, docked to the bottom
  useEffect(() => {
    if (hidden) return;
    const phone = matchMedia('(max-width:640px)');
    const dock = () => {
      const n = nav.current; if (!n) return;
      n.classList.toggle('is-dock', phone.matches);
      document.documentElement.classList.toggle('bw-docked', phone.matches);
      n.style.marginTop = phone.matches && footAuto ? 'auto' : '';
      if (phone.matches) place(activeIndex(location.pathname), true);
    };
    dock();
    phone.addEventListener('change', dock);
    const stop = watchLanding(nav.current);
    return () => { stop(); phone.removeEventListener('change', dock); document.documentElement.classList.remove('bw-docked'); };
  }, [hidden, footAuto]);

  if (hidden) return null;
  return (
    <nav ref={nav} className="bw-nav" aria-label="Site" data-bw-keep="">
      <i ref={ind} />
      {ITEMS.map(([label, href], i) => (
        <a key={href} ref={el => (links.current[i] = el)} href={href} className={i === active ? 'is-on' : undefined}
          aria-current={i === active ? 'page' : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault(); e.stopPropagation();
            if (i === active && location.pathname === href) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
            go(href);
          }}>{label}</a>
      ))}
    </nav>
  );
}
