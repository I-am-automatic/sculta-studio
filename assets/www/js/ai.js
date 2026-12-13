// AI agent transport: Gemini or any OpenAI-compatible endpoint.
export const PROVIDERS = {
  gemini: { label: 'Google Gemini', model: 'gemini-2.5-flash', base: '' },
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

export async function chatComplete({ provider, key, model, base, system, messages, temperature = 0.35 }) {
  if (!key) throw new Error('Add an API key first.');
  const prov = PROVIDERS[provider] || PROVIDERS.gemini;
  const mdl = (model || prov.model || '').trim();

  if (provider === 'gemini') {
    if (!mdl) throw new Error('Set a Gemini model name.');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(key)}`;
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
  return text;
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
