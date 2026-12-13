import { B, CY, CX, CYY, SP, TOR, CONE, PIPE, GEAR, REV, TXT, ADD, CUT, MIR, P } from './common.mjs';

const rungs = [0, 1, 2, 3, 4].map((i) => CYY(`rung_${i + 1}`, 2.6, 44, 0, -22, 20 + i * 30, 'silver', 0.9, 0.25));
const blocks = [
  B('block_1', 40, 40, 40, -20, -20, 0, 'red'), B('block_2', 40, 40, 40, 20, -20, 0, 'blue'),
  B('block_3', 40, 40, 40, -20, 20, 0, 'green'), B('block_4', 40, 40, 40, 20, 20, 0, 'yellow'),
  B('block_5', 40, 40, 40, 0, 0, 40, 'orange'), B('block_6', 40, 40, 40, 0, 0, 80, 'purple')
];

export const P4 = [
  { cat: 'Tools', name: 'Hammer', code: [
    B('handle', 9, 9, 120, 0, 0, 0, 'lwood', 0.1, 0.6),
    CX('head', 11, 70, -35, 0, 116, 'dgrey', 0.8, 0.3),
    B('claw', 14, 26, 8, 0, -30, 122, 'dgrey', 0.8, 0.3)
  ] },
  { cat: 'Tools', name: 'Screwdriver', code: [
    CY('handle', 11, 44, 0, 0, 0, 'red', 0.1, 0.5),
    CY('shaft', 2.6, 76, 0, 0, 44, 'silver', 0.9, 0.2),
    B('tip', 6, 2, 10, 0, 0, 120, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Tools', name: 'Spanner', code: [
    B('bar', 110, 18, 8, 0, 0, 0, 'silver', 0.9, 0.25),
    TOR('head_a', 15, 6, -58, 0, 4, 'z', 'silver', 0.9, 0.25),
    TOR('head_b', 15, 6, 58, 0, 4, 'z', 'silver', 0.9, 0.25)
  ] },
  { cat: 'Tools', name: 'Pliers', code: [
    B('arm_l', 12, 90, 10, -6, 0, 0, 'dgrey', 0.7, 0.35, '0,0,10'),
    B('arm_r', 12, 90, 10, 6, 0, 0, 'dgrey', 0.7, 0.35, '0,0,-10'),
    CY('pivot', 8, 12, 0, 0, 2, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Tools', name: 'Drill', code: [
    B('body', 52, 110, 46, 0, 0, 0, 'orange', 0.2, 0.5),
    B('handle', 44, 44, 60, 0, 20, -60, 'dgrey', 0.2, 0.6),
    CYY('chuck', 11, 26, 0, -66, 22, 'silver', 0.9, 0.2),
    CYY('bit', 3, 40, 0, -104, 22, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Tools', name: 'Hand saw', code: [
    B('blade', 150, 2, 54, 0, 0, 20, 'silver', 0.9, 0.25),
    B('handle', 34, 18, 22, -76, 0, 20, 'wood', 0.1, 0.6),
    B('spine', 150, 4, 4, 0, 0, 72, 'dgrey', 0.6, 0.4)
  ] },
  { cat: 'Tools', name: 'Axe', code: [
    B('handle', 11, 11, 130, 0, 0, 0, 'lwood', 0.1, 0.6),
    B('blade', 6, 56, 44, 0, -26, 88, 'dgrey', 0.8, 0.3),
    B('blade_edge', 4, 56, 10, 0, -52, 104, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Tools', name: 'Shovel', code: [
    B('handle', 9, 9, 150, 0, 0, 30, 'lwood', 0.1, 0.6),
    B('grip', 30, 9, 9, 0, 0, 180, 'lwood', 0.1, 0.6),
    B('blade', 46, 5, 56, 0, 0, -20, 'dgrey', 0.8, 0.3)
  ] },
  { cat: 'Tools', name: 'Tape measure', code: [
    CY('case', 30, 22, 0, 0, 0, 'yellow', 0.2, 0.5),
    B('tab', 8, 14, 3, 30, 0, 6, 'silver', 0.9, 0.2),
    CY('button', 8, 4, 0, 0, 22, 'dgrey', 0.4, 0.4)
  ] },
  { cat: 'Tools', name: 'Clamp', code: [
    B('bar', 130, 14, 14, 0, 0, 0, 'dgrey', 0.6, 0.4),
    B('jaw_fixed', 16, 44, 34, -62, 0, -6, 'dgrey', 0.6, 0.4),
    B('jaw_move', 16, 44, 34, 18, 0, -6, 'dgrey', 0.6, 0.4),
    CY('screw', 4, 44, 44, 0, 14, 'silver', 0.9, 0.2),
    CX('tommy', 3, 40, 26, 0, 56, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Tools', name: 'Ladder', code: [
    CX('rail_l', 3, 160, -24, -22, 0, 'silver', 0.9, 0.25),
    CX('rail_r', 3, 160, -24, 22, 0, 'silver', 0.9, 0.25),
    ...rungs
  ] },
  { cat: 'Tools', name: 'Wheelbarrow', code: [
    B('tray', 80, 62, 34, 0, 0, 30, 'red', 0.3, 0.5),
    CX('wheel', 20, 10, -6, -40, 20, 'rubber', 0.1, 0.7),
    CX('handle_l', 4, 90, 0, 10, 20, 'dgrey', 0.7, 0.35),
    CX('handle_r', 4, 90, 0, 30, 20, 'dgrey', 0.7, 0.35)
  ] },
  { cat: 'Toys', name: 'Ball', code: [
    SP('ball', 30, 0, 0, 30, 'red', 0.2, 0.5),
    TOR('stripe', 30, 2, 0, 0, 30, 'z', 'white', 0.1, 0.5)
  ] },
  { cat: 'Toys', name: 'Dice', code: [
    B('cube', 44, 44, 44, 0, 0, 0, 'white', 0.1, 0.5),
    CY('pip_1', 4, 2, 0, 0, 44, 'black', 0.1, 0.6),
    CY('pip_2', 4, 2, -12, -12, 44, 'black', 0.1, 0.6),
    CY('pip_3', 4, 2, 12, 12, 44, 'black', 0.1, 0.6),
    CYY('pip_4', 4, 2, -12, -44, 22, 'black', 0.1, 0.6),
    CYY('pip_5', 4, 2, 12, -44, 22, 'black', 0.1, 0.6)
  ] },
  { cat: 'Toys', name: 'Teddy bear', code: [
    SP('body', 26, 0, 0, 34, 'brown', 0.1, 0.7),
    SP('head', 20, 0, 0, 74, 'brown', 0.1, 0.7),
    SP('ear_l', 7, -14, 0, 90, 'brown', 0.1, 0.7),
    SP('ear_r', 7, 14, 0, 90, 'brown', 0.1, 0.7),
    SP('arm_l', 10, -28, 0, 44, 'brown', 0.1, 0.7),
    SP('arm_r', 10, 28, 0, 44, 'brown', 0.1, 0.7),
    SP('leg_l', 11, -14, 0, 8, 'brown', 0.1, 0.7),
    SP('leg_r', 11, 14, 0, 8, 'brown', 0.1, 0.7),
    SP('nose', 5, 0, -18, 72, 'black', 0.1, 0.6)
  ] },
  { cat: 'Toys', name: 'Robot toy', code: [
    B('body', 50, 30, 50, 0, 0, 40, 'silver', 0.7, 0.3),
    B('head', 40, 30, 32, 0, 0, 90, 'blue', 0.4, 0.4),
    CY('eye_l', 5, 4, -10, -16, 100, 'black', 0.3, 0.4),
    CY('eye_r', 5, 4, 10, -16, 100, 'black', 0.3, 0.4),
    B('arm_l', 12, 12, 44, -32, 0, 44, 'dgrey', 0.6, 0.4),
    B('arm_r', 12, 12, 44, 32, 0, 44, 'dgrey', 0.6, 0.4),
    B('leg_l', 14, 14, 40, -12, 0, 0, 'dgrey', 0.6, 0.4),
    B('leg_r', 14, 14, 40, 12, 0, 0, 'dgrey', 0.6, 0.4),
    CY('antenna', 2, 16, 0, 0, 122, 'red', 0.3, 0.4)
  ] },
  { cat: 'Toys', name: 'Toy car', code: [
    B('body', 40, 80, 20, 0, 0, 12, 'red', 0.4, 0.4),
    B('cabin', 34, 40, 16, 0, -4, 32, 'sky', 0.1, 0.2),
    CX('wheel_1', 9, 6, -23, -26, 9, 'black', 0.1, 0.7),
    MIR('wheel_2', 'wheel_1', 'x', 'black', 0.1, 0.7),
    CX('wheel_3', 9, 6, -23, 26, 9, 'black', 0.1, 0.7),
    MIR('wheel_4', 'wheel_3', 'x', 'black', 0.1, 0.7)
  ] },
  { cat: 'Toys', name: 'Kite', code: [
    B('sail', 70, 70, 2, 0, 0, 40, 'yellow', 0.1, 0.6, '0,0,45'),
    B('spine', 2, 100, 2, 0, 0, 40, 'red', 0.1, 0.6, '0,0,0'),
    CY('tail', 1, 50, 0, 50, -10, 'red', 0.1, 0.6)
  ] },
  { cat: 'Toys', name: 'Spinning top', code: [
    CONE('body', 0, 26, 34, 0, 0, 0, 'teal', 0.3, 0.4),
    CY('disc', 26, 6, 0, 0, 34, 'orange', 0.3, 0.4),
    CY('stem', 3, 16, 0, 0, 40, 'dgrey', 0.6, 0.3)
  ] },
  { cat: 'Toys', name: 'Yo-yo', code: [
    CY('half_l', 26, 12, 0, 0, 0, 'purple', 0.3, 0.4),
    CY('half_r', 26, 12, 0, 0, 18, 'purple', 0.3, 0.4),
    CX('axle', 3, 34, -17, 0, 15, 'silver', 0.9, 0.2),
    CY('string', 1, 60, 0, 0, 30, 'white', 0.1, 0.6)
  ] },
  { cat: 'Toys', name: 'Building blocks', code: blocks },
  { cat: 'Toys', name: 'Rubik cube', code: [
    B('cube', 60, 60, 60, 0, 0, 0, 'white', 0.2, 0.4),
    B('stripe_x', 62, 4, 60, 0, -20, 0, 'red', 0.2, 0.4),
    B('stripe_y', 62, 4, 60, 0, 20, 0, 'blue', 0.2, 0.4),
    B('stripe_z', 60, 62, 4, 0, 0, 20, 'green', 0.2, 0.4)
  ] },
  { cat: 'Toys', name: 'Balloon', code: [
    SP('balloon', 26, 0, 0, 70, 'pink', 0.1, 0.4),
    CONE('knot', 6, 2, 8, 0, 0, 44, 'pink', 0.1, 0.4),
    CY('string', 0.8, 46, 0, 0, -2, 'white', 0.1, 0.6)
  ] },
  { cat: 'Toys', name: 'Whistle', code: [
    CY('chamber', 14, 18, 0, 0, 0, 'silver', 0.9, 0.2),
    CX('mouth', 6, 26, 14, 0, 6, 'silver', 0.9, 0.2),
    SP('ball', 5, 0, 0, 18, 'red', 0.1, 0.6)
  ] }
];
