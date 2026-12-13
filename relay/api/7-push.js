// POST /api/push  {device, code, note}
// Auth: Authorization: Bearer <WRITE_TOKEN>. Used by the agent, never by the app.

import { cors, json, tokenOk, deviceOk, readBody } from '../lib/http.js';
import { store } from '../lib/store.js';

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return json(res, 204, {});
  if (req.method !== 'POST') return json(res, 405, { error: 'method not allowed' });

  if (!tokenOk(req.headers.authorization, process.env.WRITE_TOKEN)) {
    return json(res, 401, { error: 'unauthorized' });
  }

  const body = await readBody(req);
  const device = body.device;
  const code = typeof body.code === 'string' ? body.code : '';
  if (!deviceOk(device)) return json(res, 400, { error: 'bad device id' });
  if (!code.trim()) return json(res, 400, { error: 'empty code' });
  if (code.length > 200000) return json(res, 413, { error: 'code too large' });

  try {
    const saved = await store().put(device, { code, note: String(body.note || '').slice(0, 300) });
    return json(res, 200, { ok: true, rev: saved.rev, updatedAt: saved.updatedAt });
  } catch (e) {
    return json(res, 500, { error: 'store failed', detail: String(e.message || e).slice(0, 200) });
  }
}
