import type { Metadata, Viewport } from 'next';
import { ReactNode } from 'react';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1.0,
  themeColor: '#1B5E20',
};

export const metadata: Metadata = {
  title: 'HCU Nyilvántartás | Magyar Szénkredites Platform',
  description:
    'Az HCU (Hungarian Carbon Unit) platform - a magyarországi szénkredites tanúsítási és nyilvántartási rendszer',
  keywords: ['HCU', 'szénkredites', 'magyar', 'klíma', 'kibocsátáscsökkentés'],
  authors: [{ name: 'HCU Platform' }],
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'hu_HU',
    url: 'https://hcu.hu',
    title: 'HCU Nyilvántartás | Magyar Szénkredites Platform',
    description: 'Az HCU (Hungarian Carbon Unit) platform - a magyarországi szénkredites tanúsítási és nyilvántartási rendszer',
    siteName: 'HCU Nyilvántartás',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="hu" suppressHydrationWarning>
      <body>
        <a href="#main-content" className="skip-to-content">
          Ugrás a fő tartalomhoz
        </a>
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}
