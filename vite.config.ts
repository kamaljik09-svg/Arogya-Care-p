import { loadEnv, defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';

type ApiRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string>;
};
type ApiResponse = ServerResponse & {
  status(code: number): ApiResponse;
  json(value: unknown): void;
};

const localApi = (): Plugin => ({
  name: 'local-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv('development', process.cwd(), ''));
    server.middlewares.use('/api', async (incoming, outgoing, next) => {
      const req = incoming as ApiRequest;
      const res = outgoing as ApiResponse;
      const name = (req.url || '').split('?')[0].slice(1);
      if (!/^(agent|blood)$/.test(name)) return next();

      let raw = '';
      for await (const chunk of req) raw += chunk.toString();
      try { req.body = raw ? JSON.parse(raw) as unknown : {}; } catch { req.body = {}; }
      req.query = Object.fromEntries(new URL(req.url || '/', 'http://localhost').searchParams);
      res.status = (code: number) => { res.statusCode = code; return res; };
      res.json = (value: unknown) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(value));
      };

      try {
        const handler = (await server.ssrLoadModule(`/api/${name}.js`)).default as
          (request: ApiRequest, response: ApiResponse) => Promise<unknown>;
        await handler(req, res);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
      }
    });
  },
});

export default defineConfig({
  plugins: [localApi(), react()],
  optimizeDeps: { exclude: ['lucide-react'] },
});
