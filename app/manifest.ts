import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Suvan City',
    short_name: 'Suvan City',
    description:
      'Open-world 3D action-sandbox game with 4 cities, 29 vehicles, trains, sky metro, missions & SuvanPhone.',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#120d0a',
    theme_color: '#f59e0b',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
