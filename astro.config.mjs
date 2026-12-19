import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://hubungi.net',
  output: 'static',
  // Pertahankan perilaku spasi HTML Astro 5; default Astro 7 ('jsx') menghapus spasi antar elemen.
  compressHTML: true,
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
