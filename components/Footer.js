'use client';
/* Footer pills: name, Twitter / LinkedIn / Resume, Contact (copies the email). Same markup as bw-footer.js,
   drawn once and kept while you move between pages. */
import { useRef, useState } from 'react';

const EMAIL = 'hello@brandonwan.ca';
const LINKS = [['Twitter', 'https://x.com/br4ndonwan'], ['LinkedIn', 'https://linkedin.com/in/brandontywan'], ['Resume', '/BrandonWanResume.pdf']];

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const mail = useRef(null), timer = useRef(0);
  const copy = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !navigator.clipboard) return;
    e.preventDefault();
    navigator.clipboard.writeText(EMAIL).then(() => {
      const m = mail.current; m.classList.remove('is-copied'); void m.offsetWidth; m.classList.add('is-copied');
      setCopied(true); clearTimeout(timer.current);
      timer.current = window.setTimeout(() => { setCopied(false); m.classList.remove('is-copied'); }, 1800);
    }, () => { location.href = 'mailto:' + EMAIL; });
  };
  return (
    <footer id="bw-footer" className="bw-footer has-nav" data-bw-keep="">
      <div className="f-row"><p className="f-pill f-line" style={{ margin: 0 }}><span>© {new Date().getFullYear()} Brandon Wan</span></p></div>
      <nav className="f-social" aria-label="Elsewhere">
        {LINKS.map(([t, h]) => <a key={t} className="f-pill" href={h} target="_blank" rel="noopener">{t}</a>)}
      </nav>
      <a ref={mail} className="f-pill f-mail" href={'mailto:' + EMAIL} onClick={copy}><span>Contact</span><span className="m">{copied ? 'Copied to clipboard' : EMAIL}</span></a>
    </footer>
  );
}
