// Pages search engines should list. Food Stash (archived) and devices are left out on purpose.
const BASE = 'https://www.brandonwan.ca';
const PAGES = [
  '', 'about', 'playground',
  'veritas', 'refinery', 'mec', 'tcs', 'maestro', 'yeezy',
  'writings', 'writing-tcs', 'writing-hurricane', 'writing-design-twitter', 'writing-polar-express',
];

export default function sitemap() {
  return PAGES.map(p => ({ url: p ? `${BASE}/${p}` : BASE + '/', changeFrequency: 'monthly', priority: p ? 0.8 : 1 }));
}
