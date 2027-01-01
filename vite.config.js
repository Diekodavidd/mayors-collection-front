import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // the shop and its API share one address, so the owner's login cookie just works
    proxy: { '/api': 'http://localhost:4000' },
  },
  preview: { proxy: { '/api': 'http://localhost:4000' } },
});
