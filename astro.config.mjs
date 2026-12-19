// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.f-online.app',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      // the upgrade page only works when opened from the app (?account=...), so keep it out of search results;
      // the shop is not public yet (noindex)
      filter: (page) =>
        !page.startsWith('https://www.f-online.app/upgrade/') && !page.startsWith('https://www.f-online.app/at/shop/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
