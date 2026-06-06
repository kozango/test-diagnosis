import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// `vite dev` には Vercel のサーバーレスランタイムが無いため、/api/submit が 404 になる。
// ローカルでも一通り動かせるよう、開発サーバー時だけ最小のフォールバックハンドラを差し込む。
// 本番（Vercel）では api/submit.ts が使われる。
function devApiPlugin(): Plugin {
  return {
    name: 'dev-api-submit',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/submit', (req, res) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        let body = '';
        req.on('data', (chunk) => (body += chunk));
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body || '{}');
            // honeypot に値があれば bot とみなして無視（成功扱い）
            if (parsed.website) {
              // eslint-disable-next-line no-console
              console.log('[dev /api/submit] honeypot triggered, ignoring');
            } else {
              // eslint-disable-next-line no-console
              console.log('[dev /api/submit] received:', parsed);
            }
          } catch {
            // eslint-disable-next-line no-console
            console.log('[dev /api/submit] non-JSON body:', body);
          }
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: true }));
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devApiPlugin()],
  server: {
    port: 5173,
  },
});
