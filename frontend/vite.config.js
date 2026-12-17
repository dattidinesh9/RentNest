import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ mode }) => {
  const backendEnv = loadEnv(mode, resolve(fileURLToPath(new URL('.', import.meta.url)), '../backend'), 'PORT');
  const backendTarget = `http://localhost:${backendEnv.PORT || '5000'}`;

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': backendTarget,
        '/uploads': backendTarget,
      },
    },
  };
});
