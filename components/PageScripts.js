'use client';
/* Starts a page's own scripts when the page is shown and stops everything they started when you leave. */
import { useEffect } from 'react';
import { startPage, endPage, asPage } from './runtime';
import { buildCaseDock } from './caseDock';

export default function PageScripts({ code, htmlAttrs, bodyClass, caseNav, back }) {
  useEffect(() => {
    const root = document.getElementById('bw-page');
    const ctx = startPage({ root, code, htmlAttrs, bodyClass });
    // the old pages' own page-change helpers now swap pages in place too
    window.navigateTo = window.mobileNavigate = (url) => window.__bwGo(url);
    const dock = caseNav ? asPage(ctx, () => buildCaseDock({ back, go: (u) => window.__bwGo(u), footer: document.getElementById('bw-footer') })) : null;
    if (window.__bwPageReady) window.__bwPageReady();
    return () => { if (dock) dock.remove(); endPage(ctx); };
  }, [code, htmlAttrs, bodyClass, caseNav, back]);
  return null;
}
