/* Old links keep working: about.html -> /about, posters.html -> /playground, and so on. */
const PAGES = ['about', 'playground', 'writings', 'writing-tcs', 'writing-hurricane', 'writing-design-twitter', 'refinery', 'mec', 'veritas', 'tcs', 'yeezy', 'maestro', 'foodstash', 'devices'];
const forever = 'public, max-age=31536000, immutable';
const root = new URL('.', import.meta.url).pathname;

export default {
  reactStrictMode: false,
  turbopack: { root },        // this folder is the app (silences the lockfile warning)
  agentRules: false,
  async redirects() {
    return [
      { source: '/index', destination: '/', permanent: true },
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/posters.html', destination: '/playground', permanent: true },
      { source: '/posters', destination: '/playground', permanent: true },
      ...PAGES.map(p => ({ source: '/' + p + '.html', destination: '/' + p, permanent: true })),
    ];
  },
  async headers() {
    return [
      { source: '/:path*.:ext(png|jpg|jpeg|webp|gif|svg|woff2|woff|mp4|mov|webm|m4a)', headers: [{ key: 'Cache-Control', value: forever }] },
      { source: '/:path*.mp3', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
      { source: '/lib/:path*', headers: [{ key: 'Cache-Control', value: forever }] },
    ];
  },
};
