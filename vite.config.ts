import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use a relative base so the built site works on GitHub Pages project URLs
// (https://<user>.github.io/<repo>/) and on localhost during development.
export default defineConfig({
  base: './',
  plugins: [react()],
});
