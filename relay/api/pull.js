// GET /api/pull?device=<id>
// Auth: Authorization: Bearer <READ_TOKEN>. Used by the app.

import { cors, json, tokenOk, deviceOk } from '../lib/http.js';
import { store } from '../lib/store.js';

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return json(res, 204, {});
  if (req.method !== 'GET') return json(res, 405, { error: 'method not allowed' });

  if (!tokenOk(req.headers.authorization, process.env.READ_TOKEN)) {
    return json(res, 401, { error: 'unauthorized' });
  }

  const url = new URL(req.url, 'http://localhost');
  const device = url.searchParams.get('device');
  if (!deviceOk(device)) return json(res, 400, { error: 'bad device id' });

  try {
    const row = await store().get(device);
    if (!row) return json(res, 404, { error: 'nothing for this device yet' });
    return json(res, 200, { rev: row.rev, code: row.code, note: row.note || '', updatedAt: row.updatedAt || null });
  } catch (e) {
    return json(res, 500, { error: 'store failed', detail: String(e.message || e).slice(0, 200) });
  }
}
