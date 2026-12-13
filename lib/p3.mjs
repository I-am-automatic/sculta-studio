import { B, CY, CX, CYY, SP, TOR, CONE, PIPE, GEAR, REV, TXT, ADD, CUT, MIR, P } from './common.mjs';

const idliPlates = [0, 1, 2].map((i) => CY(`plate_${i + 1}`, 24, 3, 0, 0, 6 + i * 12, 'silver', 0.8, 0.3));
const tiffinTiers = [0, 1, 2].map((i) => CUT(`tier_${i + 1}`, `_tier_o${i}`, `_tier_i${i}`, 'silver', 0.8, 0.3));
const tiffinParts = [0, 1, 2].flatMap((i) => [
  CY(`_tier_o${i}`, 40, 26, 0, 0, i * 28, 'silver', 0.8, 0.3),
  CY(`_tier_i${i}`, 36, 24, 0, 0, i * 28 + 4, 'silver', 0.8, 0.3)
]);
const keys = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) keys.push(B(`key_${r}_${c}`, 14, 14, 4, -63 + c * 14, -18 + r * 18, 8, 'white', 0.1, 0.6));

export const P3 = [
  { cat: 'Kitchen', name: 'Cup', code: [
    CY('_cup_o', 18, 44, 0, 0, 0, 'white', 0.1, 0.4),
    CY('_cup_i', 15, 42, 0, 0, 4, 'white', 0.1, 0.4),
    CUT('cup', '_cup_o', '_cup_i', 'white', 0.1, 0.4)
  ] },
  { cat: 'Kitchen', name: 'Mug', code: [
    CY('_mug_o', 20, 46, 0, 0, 0, 'red', 0.1, 0.5),
    CY('_mug_i', 17, 44, 0, 0, 4, 'red', 0.1, 0.5),
    CUT('mug', '_mug_o', '_mug_i', 'red', 0.1, 0.5),
    TOR('handle', 11, 3, 20, 0, 26, 'y', 'red', 0.1, 0.5)
  ] },
  { cat: 'Kitchen', name: 'Plate', code: [
    CY('_plate_o', 50, 10, 0, 0, 0, 'white', 0.1, 0.4),
    CY('_plate_i', 44, 7, 0, 0, 5, 'white', 0.1, 0.4),
    CUT('plate', '_plate_o', '_plate_i', 'white', 0.1, 0.4)
  ] },
  { cat: 'Kitchen', name: 'Bowl', code: [
    CY('_bowl_o', 40, 32, 0, 0, 0, 'cream', 0.1, 0.5),
    CY('_bowl_i', 36, 30, 0, 0, 6, 'cream', 0.1, 0.5),
    CUT('bowl', '_bowl_o', '_bowl_i', 'cream', 0.1, 0.5)
  ] },
  { cat: 'Kitchen', name: 'Spoon', code: [
    SP('bowl', 12, -22, 0, 12, 'silver', 0.9, 0.2),
    CX('handle', 3, 44, -4, 0, 12, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Kitchen', name: 'Fork', code: [
    CX('handle', 3.4, 50, -50, 0, 8, 'silver', 0.9, 0.2),
    CX('prong_1', 1.6, 18, 0, -4.5, 8, 'silver', 0.9, 0.2),
    CX('prong_2', 1.6, 18, 0, -1.5, 8, 'silver', 0.9, 0.2),
    CX('prong_3', 1.6, 18, 0, 1.5, 8, 'silver', 0.9, 0.2),
    CX('prong_4', 1.6, 18, 0, 4.5, 8, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Kitchen', name: 'Knife', code: [
    B('blade', 70, 12, 2, 15, 0, 8, 'silver', 0.9, 0.2),
    B('handle', 34, 14, 7, -34, 0, 5, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Kettle', code: [
    CY('_ket_o', 30, 40, 0, 0, 0, 'silver', 0.8, 0.3),
    CY('_ket_i', 27, 38, 0, 0, 4, 'silver', 0.8, 0.3),
    CUT('body', '_ket_o', '_ket_i', 'silver', 0.8, 0.3),
    CX('spout', 4.5, 22, 26, 0, 20, 'silver', 0.8, 0.3),
    TOR('handle', 17, 3, 0, 0, 46, 'y', 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Frying pan', code: [
    CY('_pan_o', 32, 9, 0, 0, 0, 'dgrey', 0.6, 0.35),
    CY('_pan_i', 29, 7, 0, 0, 4, 'dgrey', 0.6, 0.35),
    CUT('pan', '_pan_o', '_pan_i', 'dgrey', 0.6, 0.35),
    CX('handle', 4, 42, 30, 0, 4, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Cooking pot', code: [
    CY('_pot_o', 26, 30, 0, 0, 0, 'silver', 0.8, 0.3),
    CY('_pot_i', 23, 28, 0, 0, 4, 'silver', 0.8, 0.3),
    CUT('pot', '_pot_o', '_pot_i', 'silver', 0.8, 0.3),
    CY('lid', 27, 4, 0, 0, 30, 'silver', 0.8, 0.3),
    SP('knob', 4, 0, 0, 36, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Pressure cooker', code: [
    CY('_pc_o', 26, 34, 0, 0, 0, 'silver', 0.85, 0.25),
    CY('_pc_i', 23, 32, 0, 0, 4, 'silver', 0.85, 0.25),
    CUT('body', '_pc_o', '_pc_i', 'silver', 0.85, 0.25),
    CY('lid', 27, 5, 0, 0, 34, 'silver', 0.85, 0.25),
    CY('weight', 3, 12, 0, 0, 39, 'dgrey', 0.5, 0.4),
    CX('handle_l', 3, 14, -40, 0, 20, 'black', 0.1, 0.6),
    CX('handle_r', 3, 14, 26, 0, 20, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Tawa', code: [
    CY('tawa', 32, 5, 0, 0, 0, 'dgrey', 0.6, 0.35),
    CX('handle', 3, 26, 32, 0, 2, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Rolling pin', code: [
    CX('barrel', 9, 50, -25, 0, 10, 'lwood', 0.1, 0.6),
    CX('handle_l', 4, 14, -39, 0, 10, 'dwood', 0.1, 0.6),
    CX('handle_r', 4, 14, 25, 0, 10, 'dwood', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Water bottle', code: [
    CY('_btl_o', 15, 62, 0, 0, 0, 'teal', 0.2, 0.4),
    CY('_btl_i', 12.5, 58, 0, 0, 6, 'teal', 0.2, 0.4),
    CUT('bottle', '_btl_o', '_btl_i', 'teal', 0.2, 0.4),
    CY('neck', 9, 6, 0, 0, 62, 'teal', 0.2, 0.4),
    CY('cap', 10, 8, 0, 0, 68, 'blue', 0.3, 0.4)
  ] },
  { cat: 'Kitchen', name: 'Glass', code: [
    CY('_gl_o', 14, 38, 0, 0, 0, 'glass', 0.1, 0.1),
    CY('_gl_i', 12, 35, 0, 0, 3, 'glass', 0.1, 0.1),
    CUT('glass', '_gl_o', '_gl_i', 'glass', 0.1, 0.1)
  ] },
  { cat: 'Kitchen', name: 'Jug', code: [
    CY('_jug_o', 22, 42, 0, 0, 0, 'white', 0.1, 0.4),
    CY('_jug_i', 19, 40, 0, 0, 4, 'white', 0.1, 0.4),
    CUT('jug', '_jug_o', '_jug_i', 'white', 0.1, 0.4),
    TOR('handle', 13, 3, 22, 0, 24, 'y', 'white', 0.1, 0.4)
  ] },
  { cat: 'Kitchen', name: 'Spice box', code: [
    CY('box', 26, 12, 0, 0, 0, 'silver', 0.8, 0.3),
    CY('lid', 28, 4, 0, 0, 12, 'silver', 0.8, 0.3),
    CY('pot_1', 7, 8, -12, -12, 16, 'glass', 0.1, 0.2),
    CY('pot_2', 7, 8, 12, -12, 16, 'glass', 0.1, 0.2),
    CY('pot_3', 7, 8, -12, 12, 16, 'glass', 0.1, 0.2),
    CY('pot_4', 7, 8, 12, 12, 16, 'glass', 0.1, 0.2)
  ] },
  { cat: 'Kitchen', name: 'Chopping board', code: [
    B('board', 70, 44, 5, 0, 0, 0, 'lwood', 0.1, 0.6),
    P('_hole', 'cyl(5, 12, at=(28, 0, -1))'),
    CUT('board_grip', 'board', '_hole', 'lwood', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Ladle', code: [
    CY('_lad_o', 13, 12, 0, 0, 0, 'silver', 0.9, 0.2),
    CY('_lad_i', 11, 10, 0, 0, 3, 'silver', 0.9, 0.2),
    CUT('cup', '_lad_o', '_lad_i', 'silver', 0.9, 0.2),
    CX('handle', 2.6, 44, 10, 0, 12, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Kitchen', name: 'Sieve', code: [
    CY('_siv_o', 30, 7, 0, 0, 0, 'silver', 0.85, 0.25),
    CY('_siv_i', 27, 5, 0, 0, 3, 'silver', 0.85, 0.25),
    CUT('sieve', '_siv_o', '_siv_i', 'silver', 0.85, 0.25),
    CX('handle', 3, 34, 28, 0, 2, 'silver', 0.85, 0.25)
  ] },
  { cat: 'Kitchen', name: 'Idli stand', code: [
    CY('base', 26, 4, 0, 0, 0, 'silver', 0.8, 0.3),
    CY('rod', 3, 44, 0, 0, 4, 'silver', 0.8, 0.3),
    ...idliPlates
  ] },
  { cat: 'Kitchen', name: 'Milk can', code: [
    CY('_can_o', 24, 54, 0, 0, 0, 'silver', 0.85, 0.25),
    CY('_can_i', 21, 52, 0, 0, 4, 'silver', 0.85, 0.25),
    CUT('can', '_can_o', '_can_i', 'silver', 0.85, 0.25),
    CY('lid', 25, 4, 0, 0, 54, 'silver', 0.85, 0.25),
    TOR('handle', 8, 2.5, 0, 0, 58, 'z', 'silver', 0.85, 0.25)
  ] },
  { cat: 'Kitchen', name: 'Tiffin box', code: [...tiffinParts, ...tiffinTiers] },
  { cat: 'Kitchen', name: 'Chai glass', code: [
    CY('_cg_o', 13, 30, 0, 0, 0, 'glass', 0.1, 0.1),
    CY('_cg_i', 11, 28, 0, 0, 3, 'glass', 0.1, 0.1),
    CUT('glass', '_cg_o', '_cg_i', 'glass', 0.1, 0.1),
    CY('saucer', 30, 5, 0, 0, -5, 'white', 0.1, 0.4)
  ] },
  { cat: 'Electronics', name: 'Phone', code: [
    B('body', 72, 148, 10, 0, 0, 0, 'black', 0.3, 0.4),
    B('screen', 66, 138, 2, 0, 0, 10, 'sky', 0.1, 0.1),
    CY('camera', 6, 3, 24, -60, -3, 'dgrey', 0.6, 0.3),
    CX('button', 2, 10, -38, 0, 40, 'dgrey', 0.6, 0.3)
  ] },
  { cat: 'Electronics', name: 'Laptop', code: [
    B('base', 210, 145, 10, 0, 0, 0, 'silver', 0.8, 0.3),
    B('keyboard', 190, 110, 3, 0, 10, 10, 'dgrey', 0.3, 0.5),
    B('screen', 210, 8, 130, 0, 62, 10, 'silver', 0.8, 0.3),
    B('panel', 196, 3, 118, 0, 57, 15, 'sky', 0.1, 0.1)
  ] },
  { cat: 'Electronics', name: 'TV', code: [
    B('body', 190, 10, 108, 0, 0, 0, 'black', 0.3, 0.4),
    B('screen', 180, 3, 98, 0, -6, 5, 'sky', 0.1, 0.1),
    CY('stand', 12, 4, 0, 0, -4, 'dgrey', 0.6, 0.3),
    B('foot', 60, 20, 4, 0, 0, -8, 'dgrey', 0.6, 0.3)
  ] },
  { cat: 'Electronics', name: 'Speaker', code: [
    B('body', 60, 44, 120, 0, 0, 0, 'dgrey', 0.2, 0.5),
    CYY('woofer', 14, 6, 0, -24, 40, 'black', 0.3, 0.5),
    CYY('tweeter', 6, 6, 0, -24, 88, 'black', 0.3, 0.5),
    CY('knob', 3, 4, 18, -24, 12, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Electronics', name: 'Camera', code: [
    B('body', 100, 50, 62, 0, 0, 0, 'black', 0.3, 0.4),
    CYY('lens', 24, 34, 0, -48, 34, 'dgrey', 0.5, 0.3),
    TOR('lens_rim', 24, 3, 0, -46, 34, 'y', 'silver', 0.9, 0.2),
    B('flash', 24, 6, 10, 0, -28, 46, 'white', 0.1, 0.3),
    CY('shutter', 5, 5, -34, 0, 62, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Electronics', name: 'Headphones', code: [
    TOR('band', 46, 5, 0, 0, 58, 'y', 'black', 0.2, 0.5),
    CYY('cup_l', 18, 14, -46, -7, 40, 'dgrey', 0.3, 0.4),
    CYY('cup_r', 18, 14, 46, -7, 40, 'dgrey', 0.3, 0.4)
  ] },
  { cat: 'Electronics', name: 'Tablet', code: [
    B('body', 120, 180, 8, 0, 0, 0, 'silver', 0.6, 0.3),
    B('screen', 112, 168, 2, 0, 0, 8, 'sky', 0.1, 0.1),
    CY('camera', 4, 2, 0, -80, -2, 'black', 0.3, 0.4)
  ] },
  { cat: 'Electronics', name: 'Smartwatch', code: [
    B('body', 42, 52, 12, 0, 0, 0, 'black', 0.4, 0.3),
    B('screen', 36, 44, 2, 0, 0, 12, 'sky', 0.1, 0.1),
    B('strap_top', 30, 40, 5, 0, 44, 3, 'dgrey', 0.2, 0.6),
    B('strap_bottom', 30, 40, 5, 0, -44, 3, 'dgrey', 0.2, 0.6)
  ] },
  { cat: 'Electronics', name: 'Router', code: [
    B('body', 120, 90, 26, 0, 0, 0, 'white', 0.2, 0.4),
    CY('antenna_1', 2, 40, -44, 30, 26, 'black', 0.2, 0.5),
    CY('antenna_2', 2, 40, 0, 30, 26, 'black', 0.2, 0.5),
    CY('antenna_3', 2, 40, 44, 30, 26, 'black', 0.2, 0.5),
    CY('led', 2, 2, -30, -46, 26, 'green', 0.1, 0.2)
  ] },
  { cat: 'Electronics', name: 'Mouse', code: [
    SP('body', 24, 0, 0, 20, 'dgrey', 0.2, 0.4),
    B('base', 40, 62, 4, 0, 0, 0, 'black', 0.2, 0.5),
    CY('scroll', 3, 12, 0, -14, 30, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Electronics', name: 'Keyboard', code: [
    B('body', 190, 66, 10, 0, 0, 0, 'dgrey', 0.3, 0.4),
    ...keys
  ] },
  { cat: 'Electronics', name: 'Monitor', code: [
    B('panel', 200, 10, 120, 0, 0, 40, 'black', 0.3, 0.4),
    B('screen', 188, 3, 108, 0, -6, 46, 'sky', 0.1, 0.1),
    CY('stem', 8, 40, 0, 0, 0, 'dgrey', 0.6, 0.3),
    CY('base', 32, 5, 0, 0, -5, 'dgrey', 0.6, 0.3)
  ] },
  { cat: 'Electronics', name: 'Microphone', code: [
    CY('body', 10, 60, 0, 0, 60, 'dgrey', 0.4, 0.4),
    SP('grill', 12, 0, 0, 120, 'silver', 0.9, 0.3),
    CY('stem', 3, 60, 0, 0, 0, 'black', 0.3, 0.5),
    CY('base', 22, 6, 0, 0, -6, 'black', 0.3, 0.5)
  ] },
  { cat: 'Electronics', name: 'Power bank', code: [
    B('body', 62, 122, 14, 0, 0, 0, 'navy', 0.3, 0.4),
    CY('port_1', 3, 4, -14, -61, 5, 'silver', 0.9, 0.2),
    CY('port_2', 3, 4, 14, -61, 5, 'silver', 0.9, 0.2),
    B('led', 30, 2, 6, 0, -62, 4, 'green', 0.1, 0.2)
  ] },
  { cat: 'Electronics', name: 'Drone', code: [
    B('body', 44, 44, 12, 0, 0, 0, 'dgrey', 0.3, 0.4),
    CX('arm_1', 4, 60, 22, -4, 6, 'dgrey', 0.3, 0.4),
    MIR('arm_2', 'arm_1', 'x', 'dgrey', 0.3, 0.4),
    CY('rotor_1', 18, 2, -40, -4, 10, 'black', 0.2, 0.5),
    CY('rotor_2', 18, 2, 40, -4, 10, 'black', 0.2, 0.5),
    SP('camera', 6, 0, -14, -2, 'black', 0.3, 0.4)
  ] },
  { cat: 'Electronics', name: 'Printer', code: [
    B('body', 150, 110, 60, 0, 0, 0, 'grey', 0.2, 0.5),
    B('tray', 120, 80, 6, 0, -40, 40, 'dgrey', 0.3, 0.4),
    B('paper', 110, 70, 4, 0, -44, 46, 'white', 0.1, 0.6),
    B('panel', 50, 3, 20, 40, -56, 20, 'black', 0.3, 0.4)
  ] }
];
