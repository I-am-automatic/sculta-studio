// Shared helpers for the built-in object library. Every part is a watertight primitive
// or a boolean of watertight primitives, and every part carries its own material.
export const C = {
  red: '(0.85,0.24,0.22)', orange: '(0.95,0.55,0.15)', yellow: '(0.95,0.80,0.20)',
  green: '(0.26,0.68,0.36)', leaf: '(0.24,0.58,0.30)', teal: '(0.20,0.74,0.74)',
  blue: '(0.25,0.50,0.90)', navy: '(0.18,0.26,0.46)', sky: '(0.55,0.78,0.95)',
  purple: '(0.55,0.35,0.80)', pink: '(0.95,0.52,0.70)', white: '(0.94,0.94,0.92)',
  cream: '(0.92,0.88,0.78)', grey: '(0.62,0.64,0.67)', dgrey: '(0.28,0.30,0.33)',
  black: '(0.12,0.13,0.15)', silver: '(0.80,0.82,0.85)', gold: '(0.90,0.75,0.35)',
  wood: '(0.62,0.42,0.25)', dwood: '(0.42,0.28,0.17)', lwood: '(0.80,0.63,0.42)',
  brick: '(0.70,0.35,0.25)', skin: '(0.90,0.72,0.60)', glass: '(0.70,0.85,0.95)',
  brown: '(0.45,0.30,0.20)', chrome: '(0.85,0.87,0.90)', rubber: '(0.16,0.16,0.18)'
};

export const P = (name, expr, c = 'grey', met = 0.2, ro = 0.5) =>
  `${name} = ${expr} | mat("${name}_m", color=${C[c] || c}, metallic=${met}, roughness=${ro})`;

const R = (rot) => (rot ? `, rot=(${rot})` : '');

// box: (x,y,z) is the BOTTOM-CENTER of the box
export const B = (n, sx, sy, sz, x, y, z, c, met = 0.2, ro = 0.5, rot) =>
  P(n, `box(${sx}, ${sy}, ${sz}, at=(${x}, ${y}, ${z + sz / 2})${R(rot)})`, c, met, ro);

// vertical cylinder: (x,y,z) is the BOTTOM-CENTER
export const CY = (n, r, h, x, y, z, c, met = 0.2, ro = 0.5, segs) =>
  P(n, `cyl(${r}, ${h}${segs ? `, segs=${segs}` : ''}, at=(${x}, ${y}, ${z + h / 2}))`, c, met, ro);

// cylinder along X: (x,y,z) is the START-CENTER
export const CX = (n, r, len, x, y, z, c, met = 0.2, ro = 0.5) =>
  P(n, `cyl(${r}, ${len}, axis=x, at=(${x + len / 2}, ${y}, ${z}))`, c, met, ro);

// cylinder along Y: (x,y,z) is the START-CENTER
export const CYY = (n, r, len, x, y, z, c, met = 0.2, ro = 0.5) =>
  P(n, `cyl(${r}, ${len}, axis=y, at=(${x}, ${y + len / 2}, ${z}))`, c, met, ro);

// sphere: (x,y,z) is the CENTRE
export const SP = (n, r, x, y, z, c, met = 0.2, ro = 0.5) =>
  P(n, `sphere(${r}, at=(${x}, ${y}, ${z}))`, c, met, ro);

// torus: (x,y,z) is the CENTRE; axis = the ring's axis ('z' flat, 'x'/'y' upright)
export const TOR = (n, Rr, rr, x, y, z, axis, c, met = 0.2, ro = 0.5) => {
  const rot = axis === 'x' ? '90,0,0' : axis === 'y' ? '0,90,0' : null;
  return P(n, `torus(${Rr}, ${rr}, at=(${x}, ${y}, ${z})${R(rot)})`, c, met, ro);
};

// cone: (x,y,z) is the BOTTOM-CENTER
export const CONE = (n, r0, r1, h, x, y, z, c, met = 0.2, ro = 0.5) =>
  P(n, `cone(${r0}, ${r1}, ${h}, at=(${x}, ${y}, ${z + h / 2}))`, c, met, ro);

// pipe / tube with a hole: (x,y,z) is the BOTTOM-CENTER
export const PIPE = (n, ro_, ri, h, x, y, z, c, met = 0.2, ro = 0.5) =>
  P(n, `pipe(${ro_}, ${ri}, ${h}, at=(${x}, ${y}, ${z + h / 2}))`, c, met, ro);

// gear: (x,y,z) is the BOTTOM-CENTER
export const GEAR = (n, teeth, m, h, x, y, z, c, met = 0.5, ro = 0.4) =>
  P(n, `gear(z=${teeth}, m=${m}, h=${h}, at=(${x}, ${y}, ${z + h / 2}))`, c, met, ro);

// solid of revolution from a [(radius,z), ...] profile
export const REV = (n, prof, x, y, z, c, met = 0.2, ro = 0.5, segs) =>
  P(n, `revolve([${prof}]${segs ? `, segs=${segs}` : ''}, at=(${x}, ${y}, ${z}))`, c, met, ro);

// 3D text: (x,y,z) is the BOTTOM-CENTER
export const TXT = (n, str, height, depth, x, y, z, c, met = 0.2, ro = 0.5) =>
  P(n, `text3d("${str}", height=${height}, depth=${depth}, at=(${x}, ${y}, ${z}))`, c, met, ro);

// unions and cuts
export const ADD = (n, a, b, c, met = 0.2, ro = 0.5) => P(n, `add(${a}, ${b})`, c, met, ro);
export const CUT = (n, a, b, c, met = 0.2, ro = 0.5) => P(n, `cut(${a}, ${b})`, c, met, ro);

// mirror a part across an axis: keeps the copy as its own part
export const MIR = (n, src, axis, c, met = 0.2, ro = 0.5) =>
  P(n, `${src} | mirror(${axis})`, c, met, ro);
