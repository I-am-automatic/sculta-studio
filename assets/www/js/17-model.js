// Part model + Sculta-Pipe code generation.
// The script is the source of truth for the engine; parts are the editable model.

export const PALETTE = [
  [0.32, 0.78, 0.94], [0.97, 0.45, 0.32], [0.99, 0.72, 0.28],
  [0.42, 0.86, 0.63], [0.72, 0.45, 0.95], [0.96, 0.35, 0.55],
  [0.62, 0.66, 0.72], [0.92, 0.93, 0.95]
];

const n = (v) => {
  const r = Math.round(Number(v) * 100) / 100;
  return String(r);
};

// dims: [key, label, min, max, step, default]
export const SHAPES = {
  box: {
    label: 'Box',
    dims: [['sx', 'Width', 2, 200, 1, 40], ['sy', 'Depth', 2, 200, 1, 40], ['sz', 'Height', 2, 200, 1, 40]],
    build: (p) => `box(${n(p.sx)}, ${n(p.sy)}, ${n(p.sz)})`
  },
  cyl: {
    label: 'Cylinder',
    dims: [['r', 'Radius', 1, 100, 1, 15], ['h', 'Height', 2, 200, 1, 40]],
    build: (p) => `cyl(${n(p.r)}, ${n(p.h)})`
  },
  sphere: {
    label: 'Sphere',
    dims: [['r', 'Radius', 1, 100, 1, 22]],
    build: (p) => `sphere(${n(p.r)})`
  },
  cone: {
    label: 'Cone',
    dims: [['r0', 'Base r', 1, 100, 1, 18], ['r1', 'Top r', 0, 100, 1, 4], ['h', 'Height', 2, 200, 1, 40]],
    build: (p) => `cone(${n(p.r0)}, ${n(p.r1)}, ${n(p.h)})`
  },
  torus: {
    label: 'Torus',
    dims: [['R', 'Ring R', 5, 120, 1, 24], ['r', 'Tube r', 1, 40, 1, 7]],
    build: (p) => `torus(${n(p.R)}, ${n(p.r)})`
  },
  pipe: {
    label: 'Pipe',
    dims: [['ro', 'Outer r', 2, 100, 1, 16], ['ri', 'Inner r', 1, 99, 1, 10], ['h', 'Height', 2, 200, 1, 40]],
    build: (p) => `pipe(${n(p.ro)}, ${n(p.ri)}, ${n(p.h)})`
  },
  gear: {
    label: 'Gear',
    dims: [['z', 'Teeth', 6, 60, 1, 16], ['m', 'Module', 0.5, 5, 0.5, 2], ['h', 'Height', 2, 60, 1, 10], ['bore', 'Bore', 0, 30, 1, 6]],
    build: (p) => `gear(${n(p.z)}, m=${n(p.m)}, h=${n(p.h)}, bore=${n(p.bore)})`
  },
  text3d: {
    label: 'Text',
    dims: [['text', 'Text', null, null, null, 'RAJ'], ['height', 'Height', 2, 60, 1, 14], ['depth', 'Depth', 0.5, 20, 0.5, 3]],
    build: (p) => `text3d("${String(p.text || 'TEXT').replace(/"/g, '')}", height=${n(p.height)}, depth=${n(p.depth)})`
  }
};

// Tool shapes usable inside booleans: only the size parameters.
export const TOOLS = {
  cyl: { label: 'Cylinder', dims: [['r', 'Radius', 1, 80, 1, 6], ['h', 'Height', 5, 200, 1, 80]], build: (p) => `cyl(${n(p.r)}, ${n(p.h)})` },
  box: { label: 'Box', dims: [['sx', 'Width', 2, 200, 1, 20], ['sy', 'Depth', 2, 200, 1, 20], ['sz', 'Height', 2, 200, 1, 80]], build: (p) => `box(${n(p.sx)}, ${n(p.sy)}, ${n(p.sz)})` },
  sphere: { label: 'Sphere', dims: [['r', 'Radius', 1, 80, 1, 12]], build: (p) => `sphere(${n(p.r)})` },
  cone: { label: 'Cone', dims: [['r0', 'Base r', 1, 80, 1, 10], ['r1', 'Top r', 0, 80, 1, 0], ['h', 'Height', 5, 200, 1, 60]], build: (p) => `cone(${n(p.r0)}, ${n(p.r1)}, ${n(p.h)})` }
};

let counter = 0;
const NAME_PREFIX = { box: 'box', cyl: 'cyl', sphere: 'sphere', cone: 'cone', torus: 'torus', pipe: 'pipe', gear: 'gear', text3d: 'text' };

export function nextName(kind) {
  counter += 1;
  return `${NAME_PREFIX[kind] || 'part'}${counter}`;
}

export function makePart(kind, opts = {}) {
  const def = SHAPES[kind];
  if (!def) throw new Error(`unknown shape ${kind}`);
  const params = {};
  for (const [k, , min, max, step, d] of def.dims) {
    params[k] = opts.params && opts.params[k] != null ? opts.params[k] : d;
  }
  const color = opts.color || PALETTE[counter % PALETTE.length];
  return {
    name: opts.name || nextName(kind),
    kind,
    params,
    color: color.slice(),
    metal: opts.metal != null ? opts.metal : 0.25,
    rough: opts.rough != null ? opts.rough : 0.45,
    pos: opts.pos ? opts.pos.slice() : [0, 0, 0],
    rot: opts.rot ? opts.rot.slice() : [0, 0, 0],
    ops: opts.ops ? opts.ops.slice() : [],
    hidden: !!opts.hidden,
    raw: opts.raw != null ? opts.raw : null
  };
}

export function toolCode(kind, params) {
  return TOOLS[kind].build(params);
}

export function partCode(part) {
  let code;
  if (part.raw != null) {
    code = part.raw;
  } else {
    const c = part.color;
    code = SHAPES[part.kind].build(part.params);
    code += ` | mat("${part.name}_mat", color=(${n(c[0])}, ${n(c[1])}, ${n(c[2])}), metallic=${n(part.metal)}, roughness=${n(part.rough)})`;
  }
  for (const op of part.ops || []) code += ` | ${op}`;
  if (part.rot.some((v) => Number(v) !== 0)) code += ` | rot(${part.rot.map(n).join(', ')})`;
  if (part.pos.some((v) => Number(v) !== 0)) code += ` | move(${part.pos.map(n).join(', ')})`;
  return code;
}

export function scriptFor(parts) {
  const lines = ['units("mm")'];
  for (const p of parts) {
    if (!p.name) continue;
    lines.push(`${p.name} = ${partCode(p)}`);
  }
  return lines.join('\n');
}

// Parse a hand-written or AI-written script back into parts.
export function parseScript(text) {
  let parts = [];
  let cur = null;
  for (const line of String(text).split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_]\w*)\s*=\s*(.*)$/);
    if (m) {
      if (cur) parts.push(cur);
      cur = { name: m[1], raw: m[2], hidden: m[1].startsWith('_') };
    } else if (cur) {
      cur.raw += '\n' + line;
    }
  }
  if (cur) parts.push(cur);
  const byName = new Map();
  for (const p of parts) byName.set(p.name, p);
  parts = [...byName.values()];
  return parts.map((p) => {
    const part = makePart('box', { name: p.name, raw: p.raw.trim(), hidden: p.hidden });
    part.kind = 'raw';
    return part;
  });
}

export function describePart(part) {
  if (part.kind === 'raw') return 'script';
  const d = SHAPES[part.kind];
  return d ? d.label : part.kind;
}
