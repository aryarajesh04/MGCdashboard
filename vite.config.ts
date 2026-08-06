import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  plugins: mode === 'artifact' ? [react(), viteSingleFile()] : [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  build:
    mode === 'artifact'
      ? {
          assetsInlineLimit: 100000000,
          chunkSizeWarningLimit: 2000,
          cssCodeSplit: false,
        }
      : undefined,
}));
