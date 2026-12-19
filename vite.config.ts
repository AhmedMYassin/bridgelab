import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base keeps the static build portable under any GitHub Pages
  // path (https://<user>.github.io/<repo>/) or custom domain.
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
  },
});
