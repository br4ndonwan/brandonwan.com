/* One page of the site: its own styles and markup, drawn on the server (so it's there on first paint and
   for search engines), and its scripts, which start on the client. */
import fs from 'fs';
import path from 'path';
import PageScripts from './PageScripts';

export function load(route) {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', route + '.json'), 'utf8'));
}

export function meta(route) {
  const d = load(route), m = d.metas || {};
  const out = { title: d.title };
  if (m.description) out.description = m.description;
  if (m['og:title']) out.openGraph = { type: m['og:type'] || 'website', url: m['og:url'], title: m['og:title'], description: m['og:description'], images: m['og:image'] ? [m['og:image']] : undefined };
  if (m['twitter:card']) out.twitter = { card: m['twitter:card'], title: m['twitter:title'], description: m['twitter:description'], images: m['twitter:image'] ? [m['twitter:image']] : undefined };
  return out;
}

export default function Page({ route }) {
  const d = load(route);
  return (
    <>
      <style key={'css-' + route} dangerouslySetInnerHTML={{ __html: d.css }} />
      <div key={'html-' + route} id="bw-page" className="bw-page" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: d.html }} />
      <PageScripts key={'js-' + route} code={d.code} htmlAttrs={d.htmlAttrs} bodyClass={d.bodyClass} caseNav={d.caseNav} back={d.back} />
    </>
  );
}
