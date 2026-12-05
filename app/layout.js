import './globals.css';
import Shell from '../components/Shell';

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' };
export const metadata = {
  metadataBase: new URL('https://www.brandonwan.ca'),
  // square, cropped close so the face fills Google's circle; sizes in multiples of 48 as Google asks
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/icon-192.png', type: 'image/png', sizes: '192x192' }, { url: '/icon-512.png', type: 'image/png', sizes: '512x512' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  appleWebApp: { capable: true, statusBarStyle: 'default' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* soft password gate: hides the page until it's unlocked on this device */}
        <script src="/gate.js" />
        <link rel="preload" href="/FONT/Geist-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body suppressHydrationWarning>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
