// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://somaiflow.de',
  // Dev-Server: Port aus der Umgebung übernehmen, falls gesetzt (mehrere Instanzen parallel).
  server: { port: Number(process.env.PORT) || 4321 },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
