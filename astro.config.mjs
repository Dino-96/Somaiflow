// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://somaiflow.de',
  // Dev-Server: Port aus der Umgebung übernehmen, falls gesetzt (mehrere Instanzen parallel).
  server: { port: Number(process.env.PORT) || 4321 },
  // Seite bleibt statisch. Der Adapter wird nur für die zwei Login-Routen des CMS
  // (src/pages/auth.ts, callback.ts) gebraucht, die als Serverless-Functions laufen.
  adapter: vercel(),
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin') && !page.endsWith('/auth') && !page.endsWith('/callback'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
