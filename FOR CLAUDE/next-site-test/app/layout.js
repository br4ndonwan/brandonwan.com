import './globals.css';
import Shell from '../components/Shell';

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' };
export const metadata = {
  metadataBase: new URL('https://www.brandonwan.ca'),
  icons: { icon: '/pfp.png' },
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
