import { defineConfig, loadEnv, type ProxyOptions } from 'vite';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'CONTAINERSHIPS_');
  const apiTarget = env.CONTAINERSHIPS_API_TARGET || 'http://127.0.0.1:8080';
  const unavailable = (target: string): ProxyOptions => ({
    target, changeOrigin: true,
    configure(proxy) {
      proxy.on('error', (_error, _request, response) => {
        if ('writeHead' in response && !response.headersSent) {
          response.writeHead(503, { 'Content-Type': 'application/json' });
          response.end(JSON.stringify({ error: 'Сервис недоступен', code: 'CONTAINERSHIPS_BACKEND_UNAVAILABLE' }));
        }
      });
    },
  });
  const proxy = {
    '/api': unavailable(apiTarget),
    '/s3': { ...unavailable(env.CONTAINERSHIPS_S3_TARGET || 'http://127.0.0.1:9000'), rewrite: (path: string) => path.replace(/^\/s3/, '') },
  };
  const lan = mode === 'lan';
  const https = lan ? {
    key: readFileSync(env.CONTAINERSHIPS_TLS_KEY || 'certs/localhost-key.pem'),
    cert: readFileSync(env.CONTAINERSHIPS_TLS_CERT || 'certs/localhost.pem'),
  } : undefined;
  return {
    plugins: [react()],
    base: './',
    server: { proxy },
    preview: {
      host: lan ? '0.0.0.0' : '127.0.0.1',
      port: 4173,
      strictPort: true,
      https,
      proxy,
    },
  };
});
