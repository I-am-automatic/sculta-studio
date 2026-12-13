// Storage adapter. Default is a Supabase table; "memory" is for local testing only.
// Swapping providers means writing one more adapter with the same two functions.

const memory = new Map();

function supabaseEnv() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_KEY must be set');
  return { url: url.replace(/\/+$/, ''), key };
}

async function sbFetch(path, init = {}) {
  const { url, key } = supabaseEnv();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {})
    }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`supabase ${res.status}: ${text.slice(0, 300)}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const supabaseStore = {
  async get(device) {
    const rows = await sbFetch(`sculta_models?device=eq.${encodeURIComponent(device)}&select=rev,code,note,updated_at`);
    if (!rows || !rows.length) return null;
    const r = rows[0];
    return { rev: Number(r.rev) || 0, code: r.code || '', note: r.note || '', updatedAt: r.updated_at || null };
  },
  async put(device, { code, note }) {
    const current = await this.get(device);
    const rev = (current ? current.rev : 0) + 1;
    const row = { device, rev, code, note: note || '', updated_at: new Date().toISOString() };
    await sbFetch('sculta_models?on_conflict=device', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(row)
    });
    return { rev, updatedAt: row.updated_at };
  }
};

const memoryStore = {
  async get(device) {
    return memory.get(device) || null;
  },
  async put(device, { code, note }) {
    const current = memory.get(device);
    const rev = (current ? current.rev : 0) + 1;
    const value = { rev, code, note: note || '', updatedAt: new Date().toISOString() };
    memory.set(device, value);
    return value;
  }
};

export function store() {
  const kind = (process.env.STORAGE || 'supabase').toLowerCase();
  if (kind === 'memory') return memoryStore;
  return supabaseStore;
}
