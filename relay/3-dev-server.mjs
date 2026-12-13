// Local harness: runs the same handlers Vercel runs, with in-memory storage.
//   STORAGE=memory READ_TOKEN=read123 WRITE_TOKEN=write123 node relay/dev-server.mjs
import http from 'node:http';
import push from './api/push.js';
import pull from './api/pull.js';

const port = Number(process.env.PORT || 8787);
if (!process.env.STORAGE) process.env.STORAGE = 'memory';

const server = http.createServer(async (req, res) => {
  try {
    const path = (req.url || '/').split('?')[0];
    if (path === '/api/push') return await push(req, res);
    if (path === '/api/pull') return await pull(req, res);
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'not found' }));
  } catch (e) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: String(e && e.message ? e.message : e) }));
  }
});

server.listen(port, () => console.log(`relay dev server on http://127.0.0.1:${port} (storage=${process.env.STORAGE})`));
