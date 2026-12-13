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
  title: 'Suvan City — Open-World Action, Rides & Romance',
  description:
    'Explore Suvan City: drive supercars & Indian tractors, switch protagonists, date glamorous girlfriends, pull off heists, and outrun the police.',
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
    title: 'Suvan City — Open-World Action, Rides & Romance',
    description:
      'Explore Suvan City: drive supercars & Indian tractors, switch protagonists, date glamorous girlfriends, pull off heists, and outrun the police.',
    type: 'website',
    images: ['/icon-512.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Suvan City — Open-World Action, Rides & Romance',
    description:
      'Explore Suvan City: drive supercars & Indian tractors, switch protagonists, date glamorous girlfriends, pull off heists, and outrun the police.',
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
