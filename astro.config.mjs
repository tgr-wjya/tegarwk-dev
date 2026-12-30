import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://tegarwk.dev',
  vite: {
    plugins: [tailwindcss()],
  },
});
