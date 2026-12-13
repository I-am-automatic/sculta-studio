// AI agent transport: Gemini or any OpenAI-compatible endpoint.
export const PROVIDERS = {
  gemini: { label: 'Google Gemini', model: 'gemini-flash-lite-latest', base: '' },
  openrouter: { label: 'OpenRouter', model: 'google/gemini-2.0-flash-exp:free', base: 'https://openrouter.ai/api/v1' },
  custom: { label: 'Custom', model: '', base: 'https://api.openai.com/v1' }
};

async function post(url, body, headers, timeoutMs = 120000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
    const text = await res.text();
    if (!res.ok) {
      let msg = text;
      try {
        const j = JSON.parse(text);
        msg = (j.error && (j.error.message || j.error.status)) || j.message || text;
      } catch (_) {}
      throw new Error(`${res.status}: ${String(msg).slice(0, 400)}`);
    }
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

// Google retires model ids for new keys without notice; these aliases always point at a live model.
export const GEMINI_ALIASES = ['gemini-flash-lite-latest', 'gemini-flash-latest'];

// One call the UI can use for every provider: returns {models:[{id,label,note}], canList}
export async function listModels({ provider, key, base }) {
  if (!key) throw new Error('Add an API key first.');
  if (provider === 'gemini') {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(key)}`);
    const text = await res.text();
    if (!res.ok) throw new Error(`${res.status}: ${String(apiMessage(text)).slice(0, 240)}`);
    const data = JSON.parse(text);
    const models = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => ({
        id: String(m.name || '').replace(/^models\//, ''),
        label: m.displayName || String(m.name || '').replace(/^models\//, ''),
        note: [m.description && m.description !== m.displayName ? m.description : '', m.inputTokenLimit ? `${m.inputTokenLimit} in / ${m.outputTokenLimit || '?'} out tokens` : '']
          .filter(Boolean).join(' · ').slice(0, 160)
      }));
    return { models, canList: true };
  }
  const baseUrl = String(base || (PROVIDERS[provider] || {}).base || '').replace(/\/+$/, '');
  if (!baseUrl) throw new Error('Set a base URL first.');
  const res = await fetch(`${baseUrl}/models`, { headers: { Authorization: `Bearer ${key}` } });
  const text = await res.text();
  if (res.status === 404 || res.status === 405 || res.status === 501) return { models: [], canList: false };
  if (!res.ok) throw new Error(`${res.status}: ${String(apiMessage(text)).slice(0, 240)}`);
  let data;
  try { data = JSON.parse(text); } catch (_) { return { models: [], canList: false }; }
  const rows = Array.isArray(data.data) ? data.data : Array.isArray(data.models) ? data.models : [];
  const models = rows
    .map((m) => ({
      id: String(m.id || m.name || '').replace(/^models\//, ''),
      label: m.display_name || m.displayName || String(m.id || m.name || '').replace(/^models\//, ''),
      note: [m.owned_by ? `owner: ${m.owned_by}` : '', m.description || ''].filter(Boolean).join(' · ').slice(0, 160)
    }))
    .filter((m) => m.id);
  return { models, canList: models.length > 0 };
}

function apiMessage(text) {
  try { const j = JSON.parse(text); return (j.error && (j.error.message || j.error.status)) || j.message || text; } catch (_) { return text; }
}

export async function listGeminiModels(key) {
  if (!key) throw new Error('Add an API key first.');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(key)}`);
  const text = await res.text();
  if (!res.ok) {
    let msg = text;
    try { const j = JSON.parse(text); msg = (j.error && (j.error.message || j.error.status)) || text; } catch (_) {}
    throw new Error(`${res.status}: ${String(msg).slice(0, 300)}`);
  }
  const data = JSON.parse(text);
  return (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter(Boolean);
}

async function geminiOnce({ key, mdl, system, messages, temperature }) {
  const clean = String(mdl).replace(/^models\//, '').trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(clean)}:generateContent?key=${encodeURIComponent(key)}`;
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));
  const data = await post(url, {
    systemInstruction: { parts: [{ text: system }] },
    contents,
    generationConfig: { temperature, maxOutputTokens: 8192, responseMimeType: 'application/json' }
  }, {});
  const cand = data.candidates && data.candidates[0];
  const parts = (cand && cand.content && cand.content.parts) || [];
  const text = parts.map((p) => p.text || '').join('');
  if (!text) throw new Error('Empty response from Gemini' + (cand && cand.finishReason ? ` (${cand.finishReason})` : ''));
  return text;
}

// A retired or unknown model id comes back as 404 NOT_FOUND; hop to a live alias instead of failing.
function looksRetired(msg) {
  return /no longer available|NOT_FOUND|is not found|not supported for generateContent|does not exist/i.test(String(msg));
}

export async function chatComplete({ provider, key, model, base, system, messages, temperature = 0.35 }) {
  if (!key) throw new Error('Add an API key first.');
  const prov = PROVIDERS[provider] || PROVIDERS.gemini;
  const mdl = (model || prov.model || '').trim();
  const t0 = Date.now();

  if (provider === 'gemini') {
    if (!mdl) throw new Error('Set a Gemini model name.');
    try {
      const text = await geminiOnce({ key, mdl, system, messages, temperature });
      return { text, model: mdl.replace(/^models\//, ''), provider: 'gemini', ms: Date.now() - t0 };
    } catch (err) {
      if (!looksRetired(err.message)) throw err;
      let lastErr = err;
      for (const alt of GEMINI_ALIASES) {
        if (alt === mdl) continue;
        try {
          const text = await geminiOnce({ key, mdl: alt, system, messages, temperature });
          return { text, model: alt, provider: 'gemini', ms: Date.now() - t0, retiredFrom: mdl, note: String(err.message).slice(0, 200) };
        } catch (e2) { lastErr = e2; }
      }
      throw lastErr;
    }
  }

  const baseUrl = (base || prov.base || '').replace(/\/+$/, '');
  if (!baseUrl) throw new Error('Set a base URL.');
  const url = `${baseUrl}/chat/completions`;
  const body = {
    model: mdl,
    temperature,
    messages: [{ role: 'system', content: system }, ...messages.map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))]
  };
  if (provider === 'openrouter' || provider === 'custom') body.response_format = { type: 'json_object' };
  const data = await post(url, body, { Authorization: `Bearer ${key}` });
  const choice = data.choices && data.choices[0];
  const text = choice && choice.message && choice.message.content;
  if (!text) throw new Error('Empty response from model');
  return { text, model: mdl, provider, ms: Date.now() - t0 };
}

// Pull the JSON object out of a model reply (handles code fences and stray prose).
export function extractJson(text) {
  let s = String(text).trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  try {
    return JSON.parse(s);
  } catch (_) {}
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start >= 0 && end > start) {
    const candidate = s.slice(start, end + 1);
    try {
      return JSON.parse(candidate);
    } catch (_) {}
  }
  throw new Error('The model reply was not valid JSON');
}
