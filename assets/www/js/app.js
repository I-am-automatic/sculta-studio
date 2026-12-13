// Sculta Studio app: wires the engine, the viewer and the phone UI together.
import { Engine } from './engine.js';
import { Viewer } from './viewer.js';
import { chatComplete, extractJson, listGeminiModels, listModels, PROVIDERS } from './ai.js';
import {
  PALETTE, SHAPES, TOOLS, makePart, partCode, scriptFor, parseScript, describePart, toolCode
} from './model.js';
import { LIBRARY, LIB_CATS } from './library.js';

const $ = (id) => document.getElementById(id);
const LS_SETTINGS = 'sculta.settings.v1';
const LS_AUTOSAVE = 'sculta.autosave.v1';
const LS_PROJECTS = 'sculta.projects.v1';

const S = {
  parts: [],
  assets: [],
  selected: null,
  history: [],
  future: [],
  engine: null,
  viewer: null,
  obs: null,
  ai: { provider: 'gemini', key: '', model: '', base: '', messages: [] },
  busyCount: 0,
  tool: { kind: 'cyl', params: null, pos: [0, 0, 0] },
  sync: { url: '', token: '', device: '', rev: 0, timer: null, inflight: false },
  lib: { cat: 'All', q: '' },
  multi: [],
  groupSeq: 0
};

/* ---------------- helpers ---------------- */
function toast(msg, ms = 2200) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, ms);
}
function busy(on, text) {
  S.busyCount += on ? 1 : -1;
  if (S.busyCount < 0) S.busyCount = 0;
  $('busyText').textContent = text || 'Working…';
  $('busy').hidden = S.busyCount === 0;
}
const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));

function toBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function saveFile(name, mime, data) {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  if (window.AndroidBridge && window.AndroidBridge.saveFile) {
    try {
      const res = window.AndroidBridge.saveFile(name, mime, toBase64(bytes));
      toast(res && res.indexOf('ERR') === 0 ? res : `Saved: ${name}`);
      return res || name;
    } catch (e) {
      console.error(e);
    }
  }
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast(`Downloaded: ${name}`);
  return name;
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

/* ---------------- build / render ---------------- */
function script() {
  return scriptFor(S.parts.filter((p) => p.name));
}

function pushHistory() {
  S.history.push(JSON.stringify(S.parts));
  if (S.history.length > 40) S.history.shift();
  S.future.length = 0;
  updateUndoButtons();
}
function updateUndoButtons() {
  $('btnUndo').disabled = S.history.length === 0;
  $('btnRedo').disabled = S.future.length === 0;
}

let buildSeq = 0;
async function rebuild(opts = {}) {
  const { fit = false, label = 'Building…', throwOnError = false } = opts;
  const seq = ++buildSeq;
  const visibleParts = S.parts.filter((p) => !p.hidden);
  if (!visibleParts.length) {
    S.obs = null;
    S.viewer.clear();
    $('emptyState').hidden = false;
    $('statsChip').textContent = 'empty scene';
    renderAll();
    return;
  }
  busy(true, label);
  await wait(16);
  try {
    const res = S.engine.build(script(), S.assets);
    if (seq !== buildSeq) return;
    S.obs = res.obs;
    await S.viewer.setModel(res.glb);
    if (fit) S.viewer.fit();
    $('emptyState').hidden = true;
    $('codeError').hidden = true;
    const totals = Object.values(res.obs.parts || {}).reduce((a, p) => {
      a.v += p.verts; a.f += p.faces; a.tris += p.tris; a.wt = a.wt && p.watertight;
      return a;
    }, { v: 0, f: 0, tris: 0, wt: true });
    const n = Object.keys(res.obs.parts || {}).length;
    $('statsChip').textContent = `${n} part${n === 1 ? '' : 's'} · ${totals.tris.toLocaleString()} tris · ${totals.wt ? 'watertight' : 'not watertight'}`;
    $('subline').textContent = `${n} part${n === 1 ? '' : 's'} · millimetres · on-device`;
    autosave();
    renderAll();
  } catch (err) {
    if (seq === buildSeq) {
      console.error(err);
      $('codeError').hidden = false;
      $('codeError').textContent = String(err.message || err);
      toast('Engine error — see Code tab');
      if (opts.throwOnError) throw err;
    }
  } finally {
    busy(false);
  }
}

/* ---------------- UI: parts ---------------- */
function renderAll() {
  renderChips();
  renderPartEditor();
  renderPartList();
  renderCode();
  renderProjects();
  renderLibrary();
  renderCombine();
  $('editCount').textContent = `${S.parts.filter((p) => !p.hidden).length} parts`;
}

/* ---------------- object library ---------------- */
// Matches a reference to a part name, but not a primitive call such as gear( or box(.
function nameRe(name) {
  return new RegExp(`\\b${name}\\b(?![\\s]*\\()`, 'g');
}

function partGroup(p) {
  const text = (p.raw || '') + ' ' + (p.ops || []).join(' ');
  const m = /group\("([^"/]+)\//.exec(text);
  return m ? m[1] : null;
}

function renderLibrary() {
  const cats = $('libCats');
  if (!cats.childElementCount) {
    for (const c of LIB_CATS) {
      const b = document.createElement('button');
      b.className = 'snip';
      b.dataset.cat = c;
      b.textContent = c;
      b.onclick = () => { S.lib.cat = c; renderLibrary(); };
      cats.appendChild(b);
    }
  }
  for (const b of cats.children) b.classList.toggle('on', b.dataset.cat === S.lib.cat);
  const q = S.lib.q.trim().toLowerCase();
  const items = LIBRARY.filter((o) => (S.lib.cat === 'All' || o.cat === S.lib.cat)
    && (!q || o.name.toLowerCase().includes(q) || o.cat.toLowerCase().includes(q)));
  $('libCount').textContent = `${items.length} of ${LIBRARY.length} objects`;
  const list = $('libList');
  list.innerHTML = '';
  if (!items.length) {
    const d = document.createElement('div');
    d.className = 'hint';
    d.textContent = `Nothing matches "${S.lib.q}".`;
    list.appendChild(d);
    return;
  }
  for (const o of items) {
    const row = document.createElement('div');
    row.className = 'librow';
    const nm = document.createElement('button');
    nm.className = 'libname';
    nm.textContent = o.name;
    nm.onclick = () => openLibraryItem(o);
    const cat = document.createElement('span');
    cat.className = 'libcat';
    cat.textContent = S.lib.cat === 'All' ? o.cat : '';
    const add = document.createElement('button');
    add.className = 'libadd';
    add.textContent = '+';
    add.title = 'Add to the scene';
    add.onclick = () => addLibraryItem(o);
    row.append(nm, cat, add);
    list.appendChild(row);
  }
}

function openLibraryItem(o) {
  pushHistory();
  try {
    applyScript(o.code);
    rebuild({ fit: true, label: `Opening ${o.name}…` });
    toast(`${o.name} opened`);
  } catch (e) {
    toast('Could not open: ' + String(e.message).slice(0, 100), 3200);
  }
}

function addLibraryItem(o) {
  const parsed = parseScript(o.code);
  const names = parsed.map((p) => p.name);
  const taken = new Set(S.parts.map((p) => p.name));
  let suffix = '';
  let n = 2;
  while (names.some((nm) => taken.has(nm + suffix))) { suffix = `_${n}`; n += 1; }
  if (suffix) {
    for (const p of parsed) {
      for (const old of names) p.raw = p.raw.replace(nameRe(old), old + suffix);
      p.name += suffix;
    }
  }
  pushHistory();
  S.parts.push(...parsed);
  const shown = parsed.filter((p) => !p.hidden);
  S.selected = shown.length ? shown[shown.length - 1].name : S.selected;
  rebuild({ label: `Adding ${o.name}…` });
  toast(`${o.name} added`);
}

/* ---------------- model picker ---------------- */
let modelCache = { sig: '', models: [], canList: false };

function openModelPicker() {
  const key = $('aiKey').value.trim();
  if (!key) { toast('Add an API key first'); return; }
  $('modelModal').hidden = false;
  $('modelSearch').value = '';
  const sig = `${$('aiProvider').value}|${key.slice(-6)}|${$('aiBase').value.trim()}`;
  if (modelCache.sig !== sig || !modelCache.models.length) loadModelList();
  else renderModelList();
}

async function loadModelList(force) {
  const key = $('aiKey').value.trim();
  if (!key) { toast('Add an API key first'); return; }
  const provider = $('aiProvider').value;
  const base = $('aiBase').value.trim();
  const sig = `${provider}|${key.slice(-6)}|${base}`;
  $('modelList').innerHTML = '';
  const wait = document.createElement('div');
  wait.className = 'hint';
  wait.textContent = 'Reading the model list from the provider…';
  $('modelList').appendChild(wait);
  try {
    const res = await listModels({ provider, key, base });
    modelCache = { sig, models: res.models, canList: res.canList };
    if (res.canList) {
      const dl = $('geminiModels');
      dl.innerHTML = '';
      for (const m of res.models) { const o = document.createElement('option'); o.value = m.id; dl.appendChild(o); }
      $('modelHint').textContent = `${res.models.length} models your key can use. Tap one to set it.`;
    } else {
      $('modelHint').textContent = 'This provider does not list models. Type the id in the Model field (suggestions appear as you type).';
    }
    renderModelList();
  } catch (e) {
    modelCache = { sig, models: [], canList: false };
    $('modelList').innerHTML = '';
    const bad = document.createElement('div');
    bad.className = 'hint';
    bad.textContent = 'Could not read the model list: ' + String(e.message).slice(0, 160);
    $('modelList').appendChild(bad);
    $('modelHint').textContent = 'Listing failed. You can still type the model id by hand.';
  }
}

function renderModelList() {
  const box = $('modelList');
  if (!modelCache.models.length) return;
  const q = $('modelSearch').value.trim().toLowerCase();
  const cur = $('aiModel').value.trim().replace(/^models\//, '');
  box.innerHTML = '';
  const rows = modelCache.models.filter((m) => !q || m.id.toLowerCase().includes(q) || (m.label || '').toLowerCase().includes(q) || (m.note || '').toLowerCase().includes(q));
  if (!rows.length) {
    const d = document.createElement('div');
    d.className = 'hint';
    d.textContent = `No model matches "${q}".`;
    box.appendChild(d);
    return;
  }
  for (const m of rows.slice(0, 300)) {
    const row = document.createElement('button');
    row.className = 'modelrow' + (m.id === cur ? ' on' : '');
    const id = document.createElement('span');
    id.className = 'mid';
    id.textContent = m.id;
    row.appendChild(id);
    if (m.label && m.label !== m.id) {
      const lab = document.createElement('span');
      lab.className = 'mnote';
      lab.textContent = m.label;
      row.appendChild(lab);
    }
    if (m.note) {
      const note = document.createElement('span');
      note.className = 'mnote';
      note.textContent = m.note;
      row.appendChild(note);
    }
    row.onclick = () => {
      S.ai.model = m.id;
      $('aiModel').value = m.id;
      saveSettings();
      updateAiState();
      $('modelModal').hidden = true;
      toast(`Model: ${m.id}`, 2600);
    };
    box.appendChild(row);
  }
}

/* ---------------- combine parts ---------------- */
function tickedParts() {
  return S.multi.filter((n) => S.parts.some((p) => p.name === n && !p.hidden));
}

function renderCombine() {
  S.multi = tickedParts();
  const n = S.multi.length;
  $('multiCount').textContent = n ? `${n} ticked` : 'tick parts above';
  $('btnJoin').disabled = n < 2;
  $('btnGroup').disabled = n < 2;
  $('btnUngroup').disabled = !S.parts.some((p) => partGroup(p));
}

function renamePart(oldName, newName) {
  const p = S.parts.find((x) => x.name === oldName);
  if (!p) return;
  p.name = newName;
  for (const q of S.parts) {
    if (q === p) continue;
    q.raw = q.raw.replace(nameRe(oldName), newName);
  }
}

function joinSelected() {
  const names = tickedParts();
  if (names.length < 2) { toast('Tick at least two parts'); return; }
  const first = names[0];
  pushHistory();
  // keep the sources in the script as hidden helpers so the union has something to add
  const helpers = names.map((nm, i) => {
    const hidden = `_join${i + 1}`;
    renamePart(nm, hidden);
    const hp = S.parts.find((x) => x.name === hidden);
    if (hp) hp.hidden = true;
    return hidden;
  });
  const expr = helpers.slice(1).reduce((acc, nm) => `add(${acc}, ${nm})`, helpers[0]);
  const joined = makePart('box', { name: `${first}_joined`, raw: expr });
  joined.kind = 'raw';
  const firstPart = S.parts.find((p) => p.name === helpers[0]);
  if (firstPart) joined.color = firstPart.color.slice();
  S.parts.push(joined);
  S.multi = [];
  S.selected = joined.name;
  rebuild({ fit: true, label: 'Joining parts…' });
  toast(`${names.length} parts joined into one`);
}

function groupSelected() {
  const names = tickedParts();
  if (names.length < 2) { toast('Tick at least two parts'); return; }
  S.groupSeq += 1;
  const gname = `grp${S.groupSeq}`;
  pushHistory();
  for (const nm of names) {
    const p = S.parts.find((x) => x.name === nm);
    if (p) p.ops.push(`group("${gname}/${nm}")`);
  }
  S.multi = [];
  rebuild({ label: 'Grouping…' });
  toast(`${names.length} parts grouped as ${gname}`);
}

function ungroupAll() {
  if (!S.parts.some((p) => partGroup(p))) { toast('Nothing is grouped'); return; }
  pushHistory();
  for (const p of S.parts) p.ops = (p.ops || []).filter((o) => !/^group\(/.test(o));
  rebuild({ label: 'Ungrouping…' });
  toast('Groups removed');
}

function uniqueParts() {
  const map = new Map();
  for (const p of S.parts) if (!p.hidden) map.set(p.name, p);
  return [...map.values()];
}

function renderChips() {
  const wrap = $('partChips');
  wrap.innerHTML = '';
  const visible = uniqueParts();
  if (!visible.length) {
    const d = document.createElement('span');
    d.className = 'hint';
    d.textContent = 'No parts yet — pick a shape below';
    wrap.appendChild(d);
    return;
  }
  for (const p of visible) {
    const b = document.createElement('button');
    b.className = 'pchip' + (p.name === S.selected ? ' active' : '');
    b.textContent = p.name;
    b.onclick = () => { S.selected = p.name; renderAll(); };
    wrap.appendChild(b);
  }
}

function selectedPart() {
  for (let i = S.parts.length - 1; i >= 0; i--) {
    const p = S.parts[i];
    if (p.name === S.selected && !p.hidden) return p;
  }
  return null;
}

// Roughness / metalness / alpha that read as real materials on a phone screen.
const MATERIAL_PRESETS = [
  { label: 'Metal', metal: 0.95, rough: 0.25, alpha: 1, transmission: 0 },
  { label: 'Plastic', metal: 0, rough: 0.45, alpha: 1, transmission: 0 },
  { label: 'Wood', metal: 0, rough: 0.75, alpha: 1, transmission: 0 },
  { label: 'Glass', metal: 0, rough: 0.05, alpha: 0.4, transmission: 0.85 },
  { label: 'Rubber', metal: 0, rough: 0.95, alpha: 1, transmission: 0 },
  { label: 'Matte', metal: 0, rough: 1, alpha: 1, transmission: 0 },
  { label: 'Gloss', metal: 0.2, rough: 0.08, alpha: 1, transmission: 0 }
];

// A script or library part carries its colour and material in its own mat(...) call.
function readRawMaterial(part) {
  if (!part || part.kind !== 'raw' || part._read) return part;
  part._read = true;
  const mm = /mat\([^)]*color=\(([^)]*)\)([^)]*)\)/.exec(part.raw || '');
  if (mm) {
    const nums = mm[1].split(',').map((v) => Number(v.trim())).filter((v) => !Number.isNaN(v));
    if (nums.length >= 3) part.color = nums.slice(0, 3);
    const met = /metallic\s*=\s*([\d.]+)/.exec(mm[2] || '');
    const rou = /roughness\s*=\s*([\d.]+)/.exec(mm[2] || '');
    const alp = /alpha\s*=\s*([\d.]+)/.exec(mm[2] || '');
    const tra = /transmission\s*=\s*([\d.]+)/.exec(mm[2] || '');
    if (met) part.metal = Number(met[1]);
    if (rou) part.rough = Number(rou[1]);
    if (alp) part.alpha = Number(alp[1]);
    if (tra) part.transmission = Number(tra[1]);
  }
  return part;
}

function renderPartEditor() {
  const part = selectedPart();
  const dims = $('dims');
  const sw = $('swatches');
  const mat = $('matSliders');
  const pos = $('posSliders');
  const rot = $('rotSliders');
  dims.innerHTML = ''; sw.innerHTML = ''; mat.innerHTML = ''; pos.innerHTML = ''; rot.innerHTML = '';
  $('peTitle').textContent = part ? part.name : 'Selected part';
  $('peKind').textContent = part ? describePart(part) : '';

  if (!part) {
    const p = document.createElement('p');
    p.className = 'note';
    p.textContent = 'Add a shape, then its size, colour and position controls appear here.';
    dims.appendChild(p);
    return;
  }
  if (part.kind === 'raw') {
    const p = document.createElement('p');
    p.className = 'note';
    p.textContent = 'Script or imported part: pick a colour to paint it, use Edit for cut and bevel, or edit it in the Code tab.';
    dims.appendChild(p);
  } else {
    for (const [key, label, min, max, step, def] of SHAPES[part.kind].dims) {
      if (min == null) {
        dims.appendChild(textRow(label, part.params[key], (v) => { part.params[key] = v; queueRebuild(); }));
      } else {
        dims.appendChild(sliderRow(label, min, max, step, part.params[key], (v) => { part.params[key] = v; queueRebuild(); }));
      }
    }
  }

  readRawMaterial(part);

  // colours
  for (const c of PALETTE) {
    const b = document.createElement('button');
    b.className = 'sw' + (c[0] === part.color[0] && c[1] === part.color[1] && c[2] === part.color[2] ? ' active' : '');
    b.style.background = `rgb(${c.map((v) => Math.round(v * 255)).join(',')})`;
    b.onclick = () => {
      pushHistory();
      part.color = c.slice();
      if (part.kind === 'raw') part.painted = true;
      queueRebuild();
      renderPartEditor();
    };
    sw.appendChild(b);
  }
  const custom = document.createElement('input');
  custom.type = 'color';
  custom.style.cssText = 'width:26px;height:26px;border:0;background:none;padding:0;border-radius:8px';
  custom.value = rgbToHex(part.color);
  custom.oninput = () => {
    part.color = hexToRgb(custom.value);
    if (part.kind === 'raw') part.painted = true;
    queueRebuild();
  };
  sw.appendChild(custom);

  const presetRow = document.createElement('div');
  presetRow.className = 'chips wrap';
  presetRow.style.margin = '2px 0 6px';
  for (const preset of MATERIAL_PRESETS) {
    const b = document.createElement('button');
    b.className = 'snip' + (Math.abs(part.metal - preset.metal) < 0.001 && Math.abs(part.rough - preset.rough) < 0.001 ? ' on' : '');
    b.textContent = preset.label;
    b.onclick = () => {
      pushHistory();
      part.metal = preset.metal;
      part.rough = preset.rough;
      part.alpha = preset.alpha;
      part.transmission = preset.transmission;
      if (part.kind === 'raw') part.painted = true;
      queueRebuild();
      renderPartEditor();
    };
    presetRow.appendChild(b);
  }
  mat.appendChild(presetRow);
  mat.appendChild(sliderRow('Metal', 0, 1, 0.05, part.metal, (v) => { part.metal = v; if (part.kind === 'raw') part.painted = true; queueRebuild(); }));
  mat.appendChild(sliderRow('Rough', 0, 1, 0.05, part.rough, (v) => { part.rough = v; if (part.kind === 'raw') part.painted = true; queueRebuild(); }));
  mat.appendChild(sliderRow('Alpha', 0.05, 1, 0.05, part.alpha == null ? 1 : part.alpha, (v) => { part.alpha = v; if (part.kind === 'raw') part.painted = true; queueRebuild(); }));

  ['X', 'Y', 'Z'].forEach((axis, i) => {
    pos.appendChild(sliderRow(axis, -100, 100, 1, part.pos[i], (v) => { part.pos[i] = v; queueRebuild(); }));
    rot.appendChild(sliderRow(axis, 0, 355, 5, part.rot[i], (v) => { part.rot[i] = v; queueRebuild(); }));
  });
}

function sliderRow(label, min, max, step, value, onChange) {
  const row = document.createElement('div');
  row.className = 'slider';
  const lab = document.createElement('span');
  lab.textContent = label;
  const inp = document.createElement('input');
  inp.type = 'range';
  inp.min = min; inp.max = max; inp.step = step; inp.value = value;
  const val = document.createElement('span');
  val.className = 'val';
  val.textContent = fmt(value);
  inp.oninput = () => { val.textContent = fmt(inp.value); onChange(Number(inp.value)); };
  row.append(lab, inp, val);
  return row;
}

function textRow(label, value, onChange) {
  const row = document.createElement('div');
  row.className = 'slider';
  const lab = document.createElement('span');
  lab.textContent = label;
  const inp = document.createElement('input');
  inp.type = 'text';
  inp.value = value;
  inp.style.cssText = 'grid-column:2/4;background:#0b1118;border:1px solid rgba(255,255,255,.08);border-radius:8px;color:#e9eff7;padding:7px 9px;font-size:12px;width:100%';
  inp.oninput = () => onChange(inp.value);
  row.append(lab, inp);
  return row;
}

const fmt = (v) => (Math.abs(v) >= 10 ? Math.round(v) : Math.round(v * 10) / 10);
function rgbToHex(c) {
  return '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
}
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function renderPartList() {
  const list = $('partList');
  list.innerHTML = '';
  const visible = uniqueParts();
  if (!visible.length) {
    const d = document.createElement('div');
    d.className = 'hint';
    d.textContent = 'Nothing here yet.';
    list.appendChild(d);
    return;
  }
  let lastGroup = null;
  for (const p of visible) {
    const grp = partGroup(p);
    if (grp && grp !== lastGroup) {
      const head = document.createElement('div');
      head.className = 'prow grouphdr';
      head.textContent = `group ${grp}`;
      list.appendChild(head);
    }
    lastGroup = grp;
    const row = document.createElement('div');
    row.className = 'prow' + (p.name === S.selected ? ' active' : '') + (grp ? ' child' : '');
    const tick = document.createElement('input');
    tick.type = 'checkbox';
    tick.className = 'tick';
    tick.checked = S.multi.includes(p.name);
    tick.onclick = (e) => {
      e.stopPropagation();
      if (tick.checked) { if (!S.multi.includes(p.name)) S.multi.push(p.name); }
      else S.multi = S.multi.filter((n) => n !== p.name);
      renderCombine();
    };
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = rgbToHex(readRawMaterial(p).color);
    const name = document.createElement('span');
    name.className = 'pname';
    name.textContent = p.name;
    const meta = document.createElement('span');
    meta.className = 'pmeta';
    const inv = S.obs && S.obs.parts && S.obs.parts[p.name];
    meta.textContent = inv ? `${inv.tris} tris` : describePart(p);
    row.append(tick, dot, name, meta);
    row.onclick = () => { S.selected = p.name; renderAll(); };
    list.appendChild(row);
  }
}

function renderCode() {
  const ed = $('codeEditor');
  if (document.activeElement !== ed) ed.value = script();
}

/* ---------------- mutations ---------------- */
let rebuildTimer = null;
function queueRebuild(opts = {}) {
  pendingSnapshot = true;
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => { pushHistoryOnce(); rebuild(opts); }, 180);
}
let pendingSnapshot = false;
function pushHistoryOnce() {
  if (!pendingSnapshot) return;
  pendingSnapshot = false;
  S.history.push(JSON.stringify(S.parts));
  if (S.history.length > 40) S.history.shift();
  S.future.length = 0;
  updateUndoButtons();
}

function addShape(kind) {
  pushHistory();
  const part = makePart(kind);
  S.parts.push(part);
  S.selected = part.name;
  rebuild({ fit: true, label: 'Adding shape…' });
}

function deletePart(name) {
  pushHistory();
  const idx = S.parts.findIndex((p) => p.name === name);
  if (idx < 0) return;
  const [removed] = S.parts.splice(idx, 1);
  // drop hidden tool parts that only this part used
  const refs = new Set();
  for (const p of S.parts) for (const op of p.ops) {
    const m = op.match(/_t\d+/g);
    if (m) m.forEach((x) => refs.add(x));
  }
  S.parts = S.parts.filter((p) => !(p.hidden && !refs.has(p.name)));
  S.selected = (S.parts.find((p) => !p.hidden) || {}).name || null;
  rebuild({ label: 'Removing…' });
}

function duplicatePart(part) {
  pushHistory();
  const copy = clone(part);
  copy.name = `${part.name}_copy`;
  while (S.parts.some((p) => p.name === copy.name)) copy.name += 'x';
  copy.pos = [copy.pos[0] + 20, copy.pos[1], copy.pos[2]];
  S.parts.push(copy);
  S.selected = copy.name;
  rebuild();
}

const OPS = {
  bevel: 'bevel(all, 3, 2)',
  shell: 'shell(3, open_top=true)',
  subsurf: 'subsurf(levels=2)',
  smooth: 'smooth(35)',
  decimate: 'decimate(0.6)',
  mirror: 'mirror(x)',
  array: 'array(3, (30, 0, 0))',
  patternline: 'pattern_linear(n=4, step=(30, 0, 0))',
  patternradial: 'pattern_radial(n=6)',
  twist: 'deform("twist", axis=z, angle=90)',
  taper: 'deform("taper", axis=z, factor=0.6)',
  unwrap: 'unwrap(45)',
  bisect: 'bisect(normal=(0,0,1), offset=0)',
  heal: 'remesh()'
};

function applyOp(op) {
  const part = selectedPart();
  if (!part) return toast('Select a part first');
  if (op === 'delete') return deletePart(part.name);
  if (op === 'duplicate') return duplicatePart(part);
  const code = OPS[op];
  if (!code) return;
  pushHistory();
  part.ops.push(code);
  rebuild({ label: `${op}…` });
}

/* ---------------- boolean ---------------- */
function renderBoolSliders() {
  const box = $('boolSliders');
  box.innerHTML = '';
  if (!S.tool.params) {
    S.tool.params = {};
    for (const [k, , , , , d] of TOOLS[S.tool.kind].dims) S.tool.params[k] = d;
  }
  for (const [key, label, min, max, step, def] of TOOLS[S.tool.kind].dims) {
    if (S.tool.params[key] == null) S.tool.params[key] = def;
    box.appendChild(sliderRow(label, min, max, step, S.tool.params[key], (v) => { S.tool.params[key] = v; }));
  }
  ['X', 'Y', 'Z'].forEach((axis, i) => {
    box.appendChild(sliderRow(`Tool ${axis}`, -100, 100, 1, S.tool.pos[i], (v) => { S.tool.pos[i] = v; }));
  });
}

function doBoolean(kind) {
  const part = selectedPart();
  if (!part) return toast('Select a part first');
  pushHistory();
  const name = `_t${Date.now().toString().slice(-5)}`;
  const code = toolCode(S.tool.kind, S.tool.params);
  const move = S.tool.pos.some((v) => v !== 0) ? ` | move(${S.tool.pos.map((v) => Number(v)).join(', ')})` : '';
  const tool = makePart('box', { name, raw: `${code}${move}`, hidden: true });
  const at = S.parts.findIndex((p) => p.name === part.name);
  S.parts.splice(at < 0 ? S.parts.length : at, 0, tool);
  part.ops.push(`${kind}(${name})`);
  rebuild({ label: `${kind}…` });
}

/* ---------------- inspect ---------------- */
function runInspect() {
  if (!S.parts.length) return toast('Nothing to check');
  try {
    const res = S.engine.build(script(), S.assets);
    const lines = [String(res.obs.text || '').trim()];
    const parts = res.obs.parts || {};
    for (const [name, p] of Object.entries(parts)) {
      lines.push(`${name}: ${p.verts} verts · ${p.faces} faces · ${p.watertight ? 'watertight' : 'NOT watertight'} · non-manifold edges ${p.non_manifold_edges} · volume ${Math.round(p.volume).toLocaleString()} mm³`);
    }
    $('inspectBox').textContent = lines.join('\n');
    toast('Model checked');
  } catch (e) {
    $('inspectBox').textContent = 'Error: ' + e.message;
  }
}

/* ---------------- code tab ---------------- */
function applyScript(text) {
  const parsed = parseScript(text);
  if (!parsed.length) throw new Error('No parts found. Each part must look like: name = box(10,10,10)');
  S.parts = parsed;
  S.selected = (parsed.find((p) => !p.hidden) || {}).name || null;
}

function runCode() {
  const text = $('codeEditor').value;
  pushHistory();
  try {
    applyScript(text);
    $('codeError').hidden = true;
    rebuild({ fit: true, label: 'Running script…' });
  } catch (e) {
    $('codeError').hidden = false;
    $('codeError').textContent = e.message;
  }
}

const SNIPPETS = [
  ['Rounded box', 'box(60, 40, 20) | bevel(all, 3, 2)'],
  ['Hole', 'cut(cyl(6, 80))'],
  ['Shell', 'shell(2, open_top=true)'],
  ['Ring', 'torus(30, 5)'],
  ['Twist', 'deform("twist", axis=z, angle=45)'],
  ['Text', 'text3d("RAJ", height=14, depth=3)']
];

/* ---------------- AI ---------------- */
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}');
    Object.assign(S.ai, s);
  } catch (_) {}
  $('aiProvider').value = S.ai.provider || 'gemini';
  $('aiKey').value = S.ai.key || '';
  $('aiModel').value = S.ai.model || '';
  $('aiBase').value = S.ai.base || '';
  syncProviderUI();
}
function saveSettings() {
  S.ai.provider = $('aiProvider').value;
  S.ai.key = $('aiKey').value.trim();
  S.ai.model = $('aiModel').value.trim();
  S.ai.base = $('aiBase').value.trim();
  localStorage.setItem(LS_SETTINGS, JSON.stringify(S.ai));
}
function syncProviderUI() {
  const p = $('aiProvider').value;
  $('baseRow').hidden = p !== 'custom';
  $('aiModel').placeholder = PROVIDERS[p].model || 'model name';
  if (!S.ai.model) $('aiModel').value = '';
  $('aiNote').textContent = p === 'gemini'
    ? 'Free key: aistudio.google.com → Get API key. Key stays on this phone.'
    : p === 'openrouter'
      ? 'Free models: openrouter.ai/models?max_price=0 — copy a model id ending in :free.'
      : 'Any OpenAI-compatible endpoint (OpenAI, Groq, Together, local server).';
  updateAiState();
}
function updateAiState() {
  const ready = !!$('aiKey').value.trim();
  $('aiState').textContent = ready ? `ready · ${$('aiModel').value || PROVIDERS[$('aiProvider').value].model}` : 'add a key';
}

function systemPrompt() {
  const parts = S.parts.filter((p) => !p.hidden).map((p) => p.name).join(', ') || '(none)';
  return [
    'You are the modeling agent inside Sculta Studio, an Android app that runs the Sculta engine on the phone.',
    'You build and edit 3D models by writing Sculta-Pipe code. Answer the user in short Hinglish (Roman Hindi) when they write in Hinglish.',
    'Reply ONLY with JSON: {"reply": "<one or two short sentences>", "code": "<complete script>"}',
    '',
    'ENGINE REFERENCE:',
    S.engine.spec,
    '',
    'RULES:',
    '- Millimetres. Start the script with units("mm").',
    '- Every visible part is a named assignment at column 0, e.g. base = box(60, 40, 12) | bevel(all, 2)',
    '- Give each part a mat(...) colour so it looks good.',
    '- Helper/tool parts start with an underscore (_tool = cyl(6, 80) | move(0,0,0)) so they stay out of the export.',
    '- Keep the model watertight; prefer bevel(all, w) on sharp boxes.',
    '- Keep the whole model inside about 200 mm.',
    '- Return the COMPLETE script every time, including parts that already exist.',
    '- Use only syntax from the reference. Never invent functions.',
    '',
    'CURRENT SCRIPT:',
    script() || '(empty)',
    '',
    `CURRENT PARTS: ${parts}`
  ].join('\n');
}

function chatPush(role, text) {
  S.ai.messages.push({ role, content: text });
  renderChat();
}
function renderChat() {
  const log = $('chatLog');
  log.innerHTML = '';
  if (!S.ai.messages.length) {
    const d = document.createElement('div');
    d.className = 'msg sys';
    d.textContent = 'Ask for any object. The agent writes Sculta code, the phone builds it.';
    log.appendChild(d);
  }
  for (const m of S.ai.messages) {
    if (m.hidden) continue;
    const d = document.createElement('div');
    d.className = 'msg ' + (m.role === 'assistant' ? 'bot' : m.role === 'system' ? 'sys' : 'user');
    d.textContent = m.display != null ? m.display : m.content;
    log.appendChild(d);
  }
  log.scrollTop = log.scrollHeight;
}

let agentBusy = false;
async function sendToAgent(text) {
  if (agentBusy) return;
  saveSettings();
  if (!S.ai.key) { toast('Add an API key in the AI panel'); return; }
  agentBusy = true;
  $('btnSend').disabled = true;
  chatPush('user', text);
  $('aiInput').value = '';
  busy(true, 'AI is thinking…');
  let attempt = 0;
  let lastErr = null;
  try {
    while (attempt < 3) {
      const res = await chatComplete({
        provider: $('aiProvider').value,
        key: $('aiKey').value.trim(),
        model: $('aiModel').value.trim(),
        base: $('aiBase').value.trim(),
        system: systemPrompt(),
        messages: S.ai.messages.map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))
      });
      if (res.retiredFrom) {
        S.ai.model = res.model;
        $('aiModel').value = res.model;
        saveSettings();
        updateAiState();
        chatPush('system', `Model "${res.retiredFrom}" band ho gaya tha, ab "${res.model}" chal raha hai.`);
      }
      const reply = res.text;
      let data;
      try {
        data = extractJson(reply);
      } catch (e) {
        throw new Error('Model did not return JSON. ' + e.message);
      }
      const code = data.code || (data.script || '');
      const say = data.reply || data.message || 'Done.';
      if (!code) {
        chatPush('assistant', say);
        break;
      }
      pushHistory();
      try {
        applyScript(code);
        $('codeError').hidden = true;
        await rebuild({ fit: true, label: 'Applying AI model…', throwOnError: true });
        chatPush('assistant', say);
        toast('AI model applied');
        break;
      } catch (err) {
        lastErr = err;
        attempt += 1;
        chatPush('system', `Engine rejected that (try ${attempt}): ${String(err.message).split('\n')[0]}`);
        S.ai.messages.push({ role: 'user', content: `The engine rejected the script with: ${String(err.message).slice(0, 600)}. Fix it and return the complete corrected JSON.`, hidden: true });
      }
    }
    if (attempt >= 3 && lastErr) toast('AI could not produce a valid model');
  } catch (err) {
    chatPush('system', 'Error: ' + err.message);
  } finally {
    agentBusy = false;
    $('btnSend').disabled = false;
    busy(false);
  }
}

/* ---------------- files ---------------- */
async function openAsset(assetName, bytes, label) {
  S.assets = S.assets.filter((a) => a.name !== assetName);
  S.assets.push({ name: assetName, bytes });
  pushHistory();
  let base = assetName.replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9_]/g, '_').replace(/^[0-9]+_?/, '');
  if (!base || /^[0-9]/.test(base)) base = 'part';
  const part = makePart('box', { name: base, raw: `load("${assetName}")` });
  while (S.parts.some((p) => p.name === part.name)) part.name += 'x';
  S.parts.push(part);
  S.selected = part.name;
  try {
    await rebuild({ fit: true, label: 'Loading mesh…', throwOnError: true });
    toast(`${label} loaded`);
  } catch (e) {
    part.ops.push('remesh()');
    await rebuild({ fit: true, label: 'Healing mesh…' });
    toast(`${label} loaded — mesh healed (remesh)`, 3200);
  }
}

async function importFile(file) {
  if (!file) return;
  busy(true, 'Reading file…');
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const name = file.name.replace(/[^A-Za-z0-9._-]/g, '_');
    await openAsset(name, bytes, file.name);
  } catch (e) {
    toast('Import failed: ' + e.message, 3200);
  } finally {
    busy(false);
  }
}

const SAMPLES = [
  ['01_steel_flange.glb', 'Steel flange'],
  ['02_titanium_bolt.glb', 'Titanium bolt'],
  ['03_copper_loft_duct.glb', 'Copper duct'],
  ['04_terracotta_mug.glb', 'Terracotta mug'],
  ['05_forma_plaque.glb', 'Forma plaque'],
  ['06_beveled_enclosure.glb', 'Beveled box']
];

async function openSample(file, label) {
  busy(true, `Opening ${label}…`);
  try {
    const res = await fetch(`./samples/${file}`);
    if (!res.ok) throw new Error(`missing ${file}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    await openAsset(file, bytes, label);
  } catch (e) {
    toast('Sample failed: ' + String(e.message || e).slice(0, 120), 3200);
  } finally {
    busy(false);
  }
}

// name -> [r, g, b] in 0..1, from the parts themselves (library parts read their own mat)
function partColours() {
  const map = new Map();
  for (const p of S.parts) {
    if (!p.name || p.hidden) continue;
    readRawMaterial(p);
    if (p.color) map.set(p.name, p.color.slice(0, 3));
  }
  return map;
}

const hex2 = (v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0');
const rgbHex = (c) => '#' + hex2(c[0]) + hex2(c[1]) + hex2(c[2]);

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

// Read the stored (uncompressed) entries of the engine's 3MF zip.
function readStoredZip(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const entries = [];
  let i = 0;
  while (i + 30 <= bytes.length && dv.getUint32(i, true) === 0x04034b50) {
    const method = dv.getUint16(i + 8, true);
    const csize = dv.getUint32(i + 18, true);
    const nlen = dv.getUint16(i + 26, true);
    const elen = dv.getUint16(i + 28, true);
    const name = new TextDecoder().decode(bytes.subarray(i + 30, i + 30 + nlen));
    const start = i + 30 + nlen + elen;
    entries.push({ name, method, data: bytes.subarray(start, start + csize) });
    i = start + csize;
  }
  return entries;
}

// Write a plain STORE zip (3MF readers accept it).
function writeStoredZip(entries) {
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const e of entries) {
    const nameBytes = enc.encode(e.name);
    const crc = crc32(e.data);
    const lh = new Uint8Array(30 + nameBytes.length);
    const dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, e.data.length, true);
    dv.setUint32(22, e.data.length, true);
    dv.setUint16(26, nameBytes.length, true);
    dv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);
    chunks.push(lh, e.data);
    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, e.data.length, true);
    cv.setUint32(24, e.data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    central.push(ch);
    offset += lh.length + e.data.length;
  }
  const centralSize = central.reduce((a, c) => a + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  const total = offset + centralSize + 22;
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of [...chunks, ...central, eocd]) { out.set(c, at); at += c.length; }
  return out;
}

// Add <basematerials> with one colour per object and point each object at its colour.
async function colour3mf(bytes, colours) {
  const entries = readStoredZip(bytes);
  const model = entries.find((e) => e.name.toLowerCase().endsWith('.model'));
  if (!model || model.method !== 0) return bytes;
  let xml = new TextDecoder().decode(model.data);
  const names = [...xml.matchAll(/<object id="(\d+)" name="([^"]*)"/g)].map((m) => ({ id: m[1], name: m[2] }));
  if (!names.length) return bytes;
  const used = names.filter((n) => colours.has(n.name));
  if (!used.length) return bytes;
  const bases = used.map((n, i) => `<base name="${n.name.replace(/"/g, '')}" displaycolor="${rgbHex(colours.get(n.name))}"/>`).join('');
  const indexOf = new Map(used.map((n, i) => [n.id, i]));
  xml = xml.replace('<resources>', `<resources><basematerials id="900">${bases}</basematerials>`);
  xml = xml.replace(/<object id="(\d+)"([^>]*)>/g, (full, id, rest) => {
    if (!indexOf.has(id)) return full;
    return `<object id="${id}"${rest} pid="900" pindex="${indexOf.get(id)}">`;
  });
  model.data = new TextEncoder().encode(xml);
  return writeStoredZip(entries);
}

// OBJ: add usemtl per object and build the companion .mtl with the same colours.
function colourObj(bytes, colours, mtlName) {
  const text = new TextDecoder().decode(bytes);
  const mtl = ['# Sculta Studio materials', ''];
  const seen = new Set();
  const lines = text.split('\n').map((line) => {
    const m = /^o\s+(.+)$/.exec(line.trim());
    if (!m) return line;
    const name = m[1].trim();
    const c = colours.get(name) || [0.7, 0.7, 0.72];
    if (!seen.has(name)) {
      seen.add(name);
      mtl.push(`newmtl ${name}_mat`, `Kd ${c[0].toFixed(4)} ${c[1].toFixed(4)} ${c[2].toFixed(4)}`, 'Ka 0.1000 0.1000 0.1000', 'Ks 0.3000 0.3000 0.3000', 'Ns 60', 'd 1.0', 'illum 2', '');
    }
    return `${line}\nusemtl ${name}_mat`;
  });
  const obj = ['mtllib ' + (mtlName || 'sculta.mtl'), ...lines].join('\n');
  return { obj: new TextEncoder().encode(obj), mtl: new TextEncoder().encode(mtl.join('\n')) };
}

async function exportAs(format) {
  if (!S.parts.length) return toast('Nothing to export yet');
  busy(true, 'Exporting…');
  try {
    if (format === 'project') {
      saveProject();
      return;
    }
    const res = S.engine.exportFile(script(), S.assets, format, { size: 1200, view: 'iso' });
    const name = `sculta-${stamp()}.${res.ext}`;
    const colours = partColours();
    if (format === '3mf') {
      // the engine writes geometry-only 3MF; add the per-part materials ourselves
      const fixed = await colour3mf(res.bytes, colours);
      saveFile(name, res.mime, fixed);
      return;
    }
    if (format === 'obj') {
      // OBJ carries colour through a companion .mtl, so write both files
      const mtlName = name.replace(/\.obj$/, '.mtl');
      const { obj, mtl } = colourObj(res.bytes, colours, mtlName);
      saveFile(name, 'text/plain', obj);
      await new Promise((r) => setTimeout(r, 400));
      saveFile(mtlName, 'text/plain', mtl);
      return;
    }
    saveFile(name, res.mime, res.bytes);
  } catch (e) {
    toast('Export failed: ' + String(e.message).split('\n')[0], 3200);
  } finally {
    busy(false);
  }
}

async function studioRender(view) {
  if (!S.parts.length) return toast('Nothing to render yet');
  busy(true, 'Rendering…');
  try {
    const res = S.engine.exportFile(script(), S.assets, 'png', { size: 1000, view: view || 'iso' });
    const blob = new Blob([res.bytes], { type: 'image/png' });
    $('studioImg').src = URL.createObjectURL(blob);
    $('studioImg').dataset.bytes = '1';
    studioRender.blob = blob;
    $('studioModal').hidden = false;
  } catch (e) {
    toast('Render failed: ' + String(e.message).split('\n')[0]);
  } finally {
    busy(false);
  }
}

/* ---------------- projects ---------------- */
function projects() {
  try { return JSON.parse(localStorage.getItem(LS_PROJECTS) || '[]'); } catch (_) { return []; }
}
function saveProject() {
  const list = projects();
  const name = `Model ${new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}`;
  list.unshift({ id: Date.now(), name, parts: S.parts, savedAt: Date.now() });
  localStorage.setItem(LS_PROJECTS, JSON.stringify(list.slice(0, 20)));
  toast('Project saved');
  renderProjects();
}
function loadProject(id) {
  const p = projects().find((x) => String(x.id) === String(id));
  if (!p) return;
  pushHistory();
  S.parts = p.parts;
  S.selected = (S.parts.find((x) => !x.hidden) || {}).name || null;
  rebuild({ fit: true, label: 'Opening project…' });
}
function renderProjects() {
  const box = $('projectList');
  if (!box) return;
  box.innerHTML = '';
  const list = projects();
  if (!list.length) {
    const d = document.createElement('div');
    d.className = 'hint';
    d.textContent = 'No saved projects yet.';
    box.appendChild(d);
    return;
  }
  for (const p of list) {
    const row = document.createElement('div');
    row.className = 'prow';
    const name = document.createElement('span');
    name.className = 'pname';
    name.textContent = p.name;
    const meta = document.createElement('span');
    meta.className = 'pmeta';
    meta.textContent = `${(p.parts || []).length} parts`;
    row.append(name, meta);
    row.onclick = () => loadProject(p.id);
    box.appendChild(row);
  }
}
function autosave() {
  try { localStorage.setItem(LS_AUTOSAVE, JSON.stringify({ parts: S.parts })); } catch (_) {}
}
function restoreAutosave() {
  try {
    const a = JSON.parse(localStorage.getItem(LS_AUTOSAVE) || 'null');
    if (a && Array.isArray(a.parts) && a.parts.length) return a.parts;
  } catch (_) {}
  return null;
}

/* ---------------- wiring ---------------- */
function wireUI() {
  document.querySelectorAll('.tab').forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === b));
      document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + b.dataset.tab));
      if (b.dataset.tab === 'code') renderCode();
      if (b.dataset.tab === 'files') refreshMcp();
      if (b.dataset.tab === 'ai') { renderChat(); $('chatLog').scrollTop = 9e9; }
    };
  });

  document.querySelectorAll('.shapebtn[data-shape]').forEach((b) => {
    b.onclick = () => addShape(b.dataset.shape);
  });

  document.querySelectorAll('.opbtn[data-op]').forEach((b) => {
    b.onclick = () => applyOp(b.dataset.op);
  });

  document.querySelectorAll('#boolShapes .shapebtn').forEach((b) => {
    b.onclick = () => {
      S.tool.kind = b.dataset.bool;
      S.tool.params = null;
      renderBoolSliders();
      document.querySelectorAll('#boolShapes .shapebtn').forEach((x) => x.classList.toggle('active', x === b));
    };
  });
  $('boolCut').onclick = () => doBoolean('cut');
  $('boolUnion').onclick = () => doBoolean('union');
  $('boolIntersect').onclick = () => doBoolean('intersect');
  $('btnInspect').onclick = runInspect;
  $('btnJoin').onclick = joinSelected;
  $('btnGroup').onclick = groupSelected;
  $('btnUngroup').onclick = ungroupAll;
  $('btnClearSel').onclick = () => { S.multi = []; renderAll(); };
  $('libSearch').oninput = (e) => { S.lib.q = e.target.value; renderLibrary(); };

  $('btnUndo').onclick = () => {
    if (!S.history.length) return;
    S.future.push(JSON.stringify(S.parts));
    S.parts = JSON.parse(S.history.pop());
    S.selected = (S.parts.find((p) => !p.hidden) || {}).name || null;
    updateUndoButtons();
    rebuild();
  };
  $('btnRedo').onclick = () => {
    if (!S.future.length) return;
    S.history.push(JSON.stringify(S.parts));
    S.parts = JSON.parse(S.future.pop());
    S.selected = (S.parts.find((p) => !p.hidden) || {}).name || null;
    updateUndoButtons();
    rebuild();
  };

  $('btnFit').onclick = () => S.viewer.fit();
  $('btnGrid').onclick = (e) => {
    const on = !e.currentTarget.classList.contains('on');
    e.currentTarget.classList.toggle('on', on);
    S.viewer.setGrid(on);
  };
  $('btnWire').onclick = (e) => {
    const on = !e.currentTarget.classList.contains('on');
    e.currentTarget.classList.toggle('on', on);
    S.viewer.setWireframe(on);
  };

  $('btnRunCode').onclick = runCode;
  $('btnFormat').onclick = () => { renderCode(); toast('Script reloaded from the scene'); };
  const snip = $('snippetChips');
  for (const [label, code] of SNIPPETS) {
    const b = document.createElement('button');
    b.className = 'snip';
    b.textContent = label;
    b.onclick = () => {
      const ed = $('codeEditor');
      const pos = ed.selectionStart || ed.value.length;
      ed.value = ed.value.slice(0, pos) + code + ed.value.slice(pos);
      ed.focus();
      ed.selectionStart = ed.selectionEnd = pos + code.length;
    };
    snip.appendChild(b);
  }

  $('aiProvider').onchange = () => { saveSettings(); syncProviderUI(); };
  $('aiKey').oninput = () => { saveSettings(); updateAiState(); };
  $('aiModel').oninput = saveSettings;
  $('btnFetchModels').onclick = openModelPicker;
  $('modelClose').onclick = () => { $('modelModal').hidden = true; };
  $('modelSearch').oninput = renderModelList;
  $('modelRefresh').onclick = () => loadModelList(true);
  $('modelUseTyped').onclick = () => {
    $('modelModal').hidden = true;
    $('aiModel').focus();
    toast('Type the model id in the Model field');
  };
  $('btnClearChat').onclick = () => { S.ai.messages = []; renderChat(); toast('Chat cleared'); };
  $('aiBase').oninput = saveSettings;
  $('btnSend').onclick = () => {
    const v = $('aiInput').value.trim();
    if (v) sendToAgent(v);
  };
  $('aiInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('btnSend').click(); }
  });
  const promptWrap = $('aiPrompts');
  for (const p of ['Phone stand', 'Rounded box', 'Hex nut', 'Small vase', 'Robot head']) {
    const b = document.createElement('button');
    b.className = 'snip';
    b.textContent = p;
    b.onclick = () => sendToAgent(p === 'Robot head' ? 'Ek chhota robot head banao, rounded, with two eyes' : `Make a ${p.toLowerCase()} in millimetres`);
    promptWrap.appendChild(b);
  }

  document.querySelectorAll('#sampleGrid [data-sample]').forEach((b) => {
    b.onclick = () => openSample(b.dataset.sample, b.dataset.label || b.textContent.trim());
  });
  $('btnImport').onclick = () => $('fileInput').click();
  $('fileInput').onchange = (e) => { importFile(e.target.files[0]); e.target.value = ''; };
  document.querySelectorAll('#exportGrid .opbtn').forEach((b) => {
    b.onclick = () => exportAs(b.dataset.export);
  });
  $('syncPull').onclick = () => { saveSync(); pullNow(); };
  $('syncSave').onclick = () => { saveSync(); toast('Sync settings saved'); };
  $('syncUrl').oninput = saveSync;
  $('syncToken').oninput = saveSync;
  $('btnSaveProject').onclick = saveProject;
  $('mcpCopy').onclick = async () => {
    const text = mcpConfigText();
    try {
      await navigator.clipboard.writeText(text);
      toast('Client config copied');
    } catch (e) {
      $('codeError').hidden = true;
      toast('Copy blocked — open the Code tab and paste from the guide', 3000);
    }
  };
  $('mcpShow').onclick = () => {
    const el = $('mcpToken');
    el.type = el.type === 'password' ? 'text' : 'password';
    $('mcpShow').textContent = el.type === 'password' ? 'Show token' : 'Hide token';
  };
  $('btnLoadProject').onclick = () => {
    const list = projects();
    if (list.length) loadProject(list[0].id);
    else toast('No saved project yet');
  };

  $('btnStudio').onclick = () => studioRender($('studioView').value);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && S.engine && syncReady()) pullNow({ silent: true });
  });
  $('studioView').onchange = () => studioRender($('studioView').value);
  $('studioClose').onclick = () => { $('studioModal').hidden = true; };
  $('studioSave').onclick = async () => {
    if (!studioRender.blob) return;
    const bytes = new Uint8Array(await studioRender.blob.arrayBuffer());
    saveFile(`sculta-render-${stamp()}.png`, 'image/png', bytes);
  };
}

/* ---------------- boot ---------------- */
async function boot() {
  wireUI();
  loadSettings();
  refreshMcp();
  loadSync();
  startSync();
  renderBoolSliders();
  updateUndoButtons();
  S.viewer = new Viewer($('gl'));
  $('btnGrid').classList.add('on');
  $('statsChip').textContent = 'loading engine…';
  try {
    S.engine = await new Engine().init();
    setTimeout(() => { if (syncReady()) pullNow({ silent: true }); }, 1500);
  } catch (e) {
    $('statsChip').textContent = 'engine failed';
    toast('Engine failed to load: ' + e.message, 6000);
    return;
  }
  const saved = restoreAutosave();
  if (saved) {
    S.parts = saved;
    S.selected = (saved.find((p) => !p.hidden) || {}).name || null;
    try {
      await rebuild({ fit: true, label: 'Opening your model…', throwOnError: true });
      return;
    } catch (e) {
      console.warn('autosave failed to build, starting fresh', e);
      S.parts = [];
    }
  }
  {
    // a friendly first model so the app never opens empty
    S.parts = [makePart('box', { name: 'base', params: { sx: 70, sy: 50, sz: 8 }, color: [0.32, 0.78, 0.94] })];
    S.parts[0].ops.push('bevel(all, 2, 2)');
    S.selected = 'base';
    await rebuild({ fit: true, label: 'Starting…' });
  }
}

/* ---------------- MCP bridge (called from the Android side) ---------------- */
function summarize(obs) {
  const lines = [String(obs.text || '').trim()];
  for (const [name, p] of Object.entries(obs.parts || {})) {
    lines.push(`${name}: ${p.verts} verts, ${p.faces} faces, ${p.tris} tris, ${p.watertight ? 'watertight' : 'NOT watertight'}, volume ${Math.round(p.volume)} mm3`);
  }
  return lines.join('\n');
}

window.__scultaMcp = function (req) {
  try {
    if (!S.engine) return { text: 'engine still loading, try again in a second', isError: true };
    const args = (req && req.args) || {};
    const tool = (req && req.tool) || '';
    switch (tool) {
      case 'sculta_get_script':
        return { text: script() || '(empty scene)' };
      case 'sculta_eval': {
        const res = S.engine.build(String(args.code || ''), S.assets);
        return { text: summarize(res.obs) };
      }
      case 'sculta_set_script': {
        applyScript(String(args.code || ''));
        const res = S.engine.build(script(), S.assets);
        rebuild({ fit: true, label: 'AI is building…' });
        return { text: 'Model updated on the phone.\n' + summarize(res.obs) };
      }
      case 'sculta_inspect': {
        const res = S.engine.build(script(), S.assets);
        return { text: summarize(res.obs) };
      }
      case 'sculta_export': {
        const fmt = String(args.format || 'glb').toLowerCase();
        const r = S.engine.exportFile(script(), S.assets, fmt);
        const path = saveFile(`sculta-${stamp()}.${r.ext}`, r.mime, r.bytes);
        return { text: `Saved ${fmt.toUpperCase()} on the phone: ${path}` };
      }
      case 'sculta_render': {
        const size = Math.min(1600, Math.max(256, Number(args.size) || 900));
        const r = S.engine.exportFile(script(), S.assets, 'png', { size, view: String(args.view || 'iso') });
        const path = saveFile(`sculta-render-${stamp()}.png`, 'image/png', r.bytes);
        return { text: `Saved PNG render on the phone: ${path}` };
      }
      default:
        return { text: 'unknown tool: ' + tool, isError: true };
    }
  } catch (e) {
    return { text: 'Error: ' + String(e && e.message ? e.message : e), isError: true };
  }
};

function refreshMcp() {
  if (!window.AndroidBridge || !window.AndroidBridge.mcpInfo) {
    $('mcpState').textContent = 'only inside the app';
    $('mcpUrl').value = '';
    return;
  }
  try {
    const info = JSON.parse(window.AndroidBridge.mcpInfo());
    $('mcpState').textContent = info.running ? 'running' : 'off';
    $('mcpUrl').value = info.url || '';
    $('mcpToken').value = info.token || '';
    S.mcp = info;
  } catch (e) {
    $('mcpState').textContent = 'unavailable';
  }
}

function mcpConfigText() {
  const info = S.mcp || {};
  const url = info.url || 'http://PHONE-IP:8737/mcp';
  const token = info.token || 'TOKEN';
  return JSON.stringify({
    mcpServers: {
      'sculta-phone': {
        command: 'node',
        args: ['C:\\path\\to\\mcp-bridge.mjs', url, token]
      }
    }
  }, null, 2);
}

/* ---------------- cloud sync (relay) ---------------- */
const LS_SYNC = 'sculta.sync.v1';

function newDeviceId() {
  const rnd = (n) => {
    const a = new Uint8Array(n);
    (crypto.getRandomValues ? crypto : { getRandomValues: (x) => x.forEach((_, i) => (x[i] = Math.floor(Math.random() * 256))) }).getRandomValues(a);
    return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
  };
  return 'phone-' + rnd(6);
}

function loadSync() {
  try {
    const s = JSON.parse(localStorage.getItem(LS_SYNC) || '{}');
    Object.assign(S.sync, s);
  } catch (_) {}
  if (!S.sync.device) S.sync.device = newDeviceId();
  saveSync();
  $('syncUrl').value = S.sync.url || '';
  $('syncToken').value = S.sync.token || '';
  $('syncDevice').value = S.sync.device;
  updateSyncState();
}

function saveSync() {
  S.sync.url = $('syncUrl').value.trim();
  S.sync.token = $('syncToken').value.trim();
  localStorage.setItem(LS_SYNC, JSON.stringify({ url: S.sync.url, token: S.sync.token, device: S.sync.device, rev: S.sync.rev }));
  updateSyncState();
}

function syncReady() {
  return !!(S.sync.url && S.sync.token && S.sync.device);
}

function updateSyncState() {
  const el = $('syncState');
  if (!el) return;
  if (!syncReady()) { el.textContent = 'not set up'; return; }
  el.textContent = S.sync.rev ? `rev ${S.sync.rev}` : 'ready';
}

async function pullNow({ silent = false } = {}) {
  if (!syncReady()) {
    if (!silent) toast('Add the relay URL and read token first');
    return;
  }
  if (S.sync.inflight) return;
  S.sync.inflight = true;
  try {
    const base = S.sync.url.replace(/\/+$/, '');
    const url = `${base}${base.includes('?') ? '&' : '?'}device=${encodeURIComponent(S.sync.device)}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${S.sync.token}` }, cache: 'no-store' });
    if (res.status === 404) {
      if (!silent) toast('Nothing waiting for this phone yet');
      return;
    }
    if (!res.ok) throw new Error(`relay said ${res.status}`);
    const data = await res.json();
    if (!data || !data.code) return;
    if (Number(data.rev) <= Number(S.sync.rev || 0)) {
      if (!silent) toast('Already up to date');
      return;
    }
    pushHistory();
    applyScript(String(data.code));
    S.sync.rev = Number(data.rev) || 0;
    saveSync();
    await rebuild({ fit: true, label: 'Naya model aa raha hai…' });
    toast(data.note ? `Naya model aaya: ${data.note}` : `Naya model aaya (rev ${data.rev})`, 3200);
  } catch (e) {
    if (!silent) toast('Sync failed: ' + String(e.message || e).slice(0, 120), 3200);
  } finally {
    S.sync.inflight = false;
  }
}

function startSync() {
  if (S.sync.timer) clearInterval(S.sync.timer);
  S.sync.timer = setInterval(() => {
    if (document.visibilityState === 'visible') pullNow({ silent: true });
  }, 30000);
}

window.SCULTA = S;
window.SCULTA_LIB = LIBRARY;
window.__scultaReset = () => { S.parts = []; S.selected = null; return rebuild({ fit: true }); };
boot();
