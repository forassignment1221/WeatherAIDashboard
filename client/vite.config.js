import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    /**
     * In development, Vite forwards /api/* to the Express proxy (port 3000).
     * This means the browser talks only to localhost:5173 — no CORS issues.
     */
    proxy: {
      '/api': {
        target:      'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: '../server/public',  // Express serves this in production
    emptyOutDir: true,
  },
});
