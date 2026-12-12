/* Old links keep working: about.html -> /about, posters.html -> /playground, and so on. */
const PAGES = ['about', 'playground', 'writings', 'writing-tcs', 'writing-hurricane', 'writing-design-twitter', 'refinery', 'mec', 'veritas', 'tcs', 'yeezy', 'maestro', 'foodstash', 'devices'];
const forever = 'public, max-age=31536000, immutable';
const root = new URL('.', import.meta.url).pathname;

export default {
  reactStrictMode: false,
  turbopack: { root },        // this folder is the app (silences the lockfile warning)
  agentRules: false,
  // Pages' <img> tags go through /_next/image (tools/images.mjs writes their srcset). Keep these lists in sync with it.
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1680, 1920, 2048, 2560, 3840],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
    qualities: [90],
    minimumCacheTTL: 2678400,   // 31 days; the masters only change when their content does
    localPatterns: [{ pathname: '/**', search: '' }],
  },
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
