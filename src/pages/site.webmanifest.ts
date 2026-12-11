import type { APIRoute } from 'astro';
import { SITE } from '../data/site';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: `${SITE.name}, виїзний шиномонтаж 24/7`,
      short_name: SITE.name,
      lang: 'uk',
      start_url: '/',
      display: 'browser',
      background_color: '#F5F3EE',
      theme_color: SITE.themeColor,
      icons: [
        { src: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
        { src: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } },
  );
