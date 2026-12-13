import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#f59e0b',
};

export const metadata: Metadata = {
  title: 'Suvan City — 3D Open-World Action Sandbox',
  description:
    'Own the streets or rule the skies across four interconnected 3D cities—drive exotic supercars, fly supersonic fighter jets, and tackle high-stakes missions straight from your browser.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Suvan City',
  },
  openGraph: {
    title: 'Suvan City — 3D Open-World Action Sandbox',
    description:
      'Own the streets or rule the skies across four interconnected 3D cities—drive exotic supercars, fly supersonic fighter jets, and tackle high-stakes missions straight from your browser.',
    type: 'website',
    images: ['/icon-512.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Suvan City — 3D Open-World Action Sandbox',
    description:
      'Own the streets or rule the skies across four interconnected 3D cities—drive exotic supercars, fly supersonic fighter jets, and tackle high-stakes missions straight from your browser.',
    images: ['/icon-512.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="overflow-hidden bg-[#120d0a] text-stone-100 antialiased select-none font-sans"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
