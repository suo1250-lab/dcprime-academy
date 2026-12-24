// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://dcprime.co.kr',
  integrations: [sitemap({ customPages: ['https://dcprime.co.kr/about/', 'https://dcprime.co.kr/about/space/', 'https://dcprime.co.kr/about/rules/', 'https://dcprime.co.kr/about/symbol/'] }), react()],
  vite: {
    plugins: [tailwindcss()]
  }
});
