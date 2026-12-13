import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Path relatif: aman di-host di sub-path mana pun (mis. GitHub Pages /cpns-tryout/),
  // karena routing memakai HashRouter.
  base: './',
  plugins: [react(), tailwindcss()],
});
