import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    // HTTPS disabled for local dev - WebXR testing requires production deployment
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
