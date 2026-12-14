import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const shopBackendUrl = env.VITE_BACKEND_URL || 'http://127.0.0.1:8001';
  const authBackendUrl = env.VITE_AUTH_BACKEND_URL || 'http://127.0.0.1:8000';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/auth-api': {
          target: authBackendUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/auth-api/, '/api/v1/auth'),
        },
        '/api': {
          target: shopBackendUrl,
          changeOrigin: true,
        },
        '/assets': {
          target: shopBackendUrl,
          changeOrigin: true,
        },
      },
    },
  };
});
