import { B, CY, CX, CYY, SP, TOR, CONE, PIPE, GEAR, REV, TXT, ADD, CUT, MIR, P } from './common.mjs';

const rings = [0, 1, 2, 3].map((i) => TOR(`ring_${i + 1}`, 14 - i * 2, 3, 0, 0, 8 + i * 7, 'z', ['red', 'yellow', 'green', 'blue'][i], 0.1, 0.5));
const chainLinks = [0, 1, 2, 3, 4].map((i) => TOR(`link_${i + 1}`, 8, 2.2, 0, 0, 6 + i * 9, i % 2 ? 'x' : 'z', 'silver', 0.9, 0.25));

export const P6 = [
  { cat: 'Vehicles', name: 'Cycle rickshaw', code: [
    B('body', 70, 100, 30, 0, 0, 20, 'green', 0.3, 0.4),
    B('roof', 80, 110, 6, 0, 0, 70, 'black', 0.2, 0.6),
    B('seat', 60, 40, 10, 0, -10, 50, 'black', 0.1, 0.7),
    TOR('wheel_f', 14, 2, 0, -60, 14, 'x', 'rubber', 0.1, 0.7),
    CX('wheel_l', 14, 6, -36, 40, 14, 'rubber', 0.1, 0.7),
    MIR('wheel_r', 'wheel_l', 'x', 'rubber', 0.1, 0.7),
    B('post_l', 4, 4, 40, -36, -50, 20, 'dgrey', 0.6, 0.4),
    B('post_r', 4, 4, 40, 36, -50, 20, 'dgrey', 0.6, 0.4)
  ] },
  { cat: 'Vehicles', name: 'Jeep', code: [
    B('body', 76, 130, 30, 0, 0, 14, 'green', 0.4, 0.4),
    B('cabin', 70, 60, 26, 0, -14, 44, 'green', 0.4, 0.4),
    B('windscreen', 64, 4, 20, 0, -44, 48, 'glass', 0.1, 0.2),
    CX('wheel_fl', 14, 10, -42, -44, 14, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_bl', 14, 10, -42, 44, 14, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7),
    CY('spare', 14, 8, 0, 68, 30, 'rubber', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Ambulance', code: [
    B('body', 70, 150, 46, 0, 0, 12, 'white', 0.2, 0.45),
    B('stripe', 72, 150, 6, 0, 0, 34, 'red', 0.2, 0.45),
    B('cab', 66, 40, 30, 0, -74, 12, 'white', 0.2, 0.45),
    CX('wheel_fl', 12, 8, -38, -60, 12, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_bl', 12, 8, -38, 44, 12, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7),
    B('beacon', 24, 14, 8, 0, -80, 58, 'red', 0.1, 0.3)
  ] },
  { cat: 'Vehicles', name: 'Fire truck', code: [
    B('body', 78, 170, 50, 0, 0, 12, 'red', 0.4, 0.4),
    B('cab', 74, 44, 34, 0, -84, 12, 'red', 0.4, 0.4),
    CYY('ladder', 6, 120, -18, -30, 66, 'silver', 0.9, 0.25),
    CYY('ladder2', 6, 120, 18, -30, 66, 'silver', 0.9, 0.25),
    CX('wheel_fl', 13, 9, -42, -66, 13, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_bl', 13, 9, -42, 50, 13, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Race car', code: [
    B('body', 56, 120, 16, 0, 0, 8, 'red', 0.5, 0.3),
    CONE('nose', 28, 12, 30, 0, -70, 8, 'red', 0.5, 0.3),
    B('cockpit', 34, 30, 12, 0, -6, 24, 'black', 0.2, 0.5),
    B('spoiler', 60, 10, 4, 0, 58, 30, 'black', 0.3, 0.4),
    CX('wheel_fl', 11, 12, -34, -40, 11, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_bl', 12, 14, -36, 40, 12, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7)
  ] },
  { cat: 'House', name: 'Well', code: [
    CY('_o', 34, 26, 0, 0, 0, 'grey', 0.2, 0.6),
    CY('_i', 26, 24, 0, 0, 4, 'grey', 0.2, 0.6),
    CUT('ring_wall', '_o', '_i', 'grey', 0.2, 0.6),
    B('post_l', 5, 5, 40, -30, 0, 26, 'dwood', 0.1, 0.6),
    B('post_r', 5, 5, 40, 30, 0, 26, 'dwood', 0.1, 0.6),
    CX('beam', 3, 66, -33, 0, 66, 'dwood', 0.1, 0.6),
    CY('bucket', 8, 10, 0, 0, 30, 'lwood', 0.1, 0.6)
  ] },
  { cat: 'House', name: 'Gate', code: [
    B('post_l', 8, 8, 90, -50, 0, 0, 'dgrey', 0.6, 0.4),
    B('post_r', 8, 8, 90, 50, 0, 0, 'dgrey', 0.6, 0.4),
    B('leaf_l', 44, 4, 70, -22, 0, 12, 'black', 0.5, 0.4),
    B('leaf_r', 44, 4, 70, 22, 0, 12, 'black', 0.5, 0.4),
    SP('knob', 3, 0, -4, 44, 'gold', 0.9, 0.2)
  ] },
  { cat: 'House', name: 'Wall lamp', code: [
    B('plate', 24, 6, 24, 0, 0, 20, 'dgrey', 0.5, 0.4),
    CX('arm', 2.5, 26, 0, -26, 32, 'dgrey', 0.5, 0.4),
    CONE('shade', 14, 8, 16, 0, -40, 18, 'cream', 0.1, 0.6),
    SP('bulb', 6, 0, -40, 20, 'yellow', 0.1, 0.2)
  ] },
  { cat: 'House', name: 'Water tap', code: [
    CY('body', 10, 26, 0, 0, 0, 'chrome', 0.9, 0.2),
    CX('spout', 6, 26, 0, 0, 26, 'chrome', 0.9, 0.2),
    CX('handle', 3, 24, -12, 0, 18, 'chrome', 0.9, 0.2),
    CY('base', 14, 5, 0, 0, -5, 'dgrey', 0.6, 0.4)
  ] },
  { cat: 'House', name: 'Dustbin', code: [
    CY('_o', 26, 60, 0, 0, 0, 'green', 0.2, 0.5),
    CY('_i', 23, 58, 0, 0, 3, 'green', 0.2, 0.5),
    CUT('bin', '_o', '_i', 'green', 0.2, 0.5),
    CY('lid', 28, 5, 0, 0, 60, 'dgrey', 0.4, 0.4),
    TOR('handle', 8, 2, 0, 0, 64, 'z', 'dgrey', 0.4, 0.4)
  ] },
  { cat: 'Furniture', name: 'Bedside table', code: [
    B('top', 50, 44, 6, 0, 0, 50, 'wood', 0.1, 0.6),
    B('body', 44, 38, 44, 0, 0, 6, 'wood', 0.1, 0.6),
    B('drawer', 36, 4, 14, 0, -19, 28, 'lwood', 0.1, 0.6),
    CY('knob', 2.4, 4, 0, -22, 34, 'gold', 0.9, 0.2),
    CY('leg_1', 2.5, 6, -18, -14, 0, 'dwood', 0.1, 0.6),
    CY('leg_2', 2.5, 6, 18, -14, 0, 'dwood', 0.1, 0.6)
  ] },
  { cat: 'Furniture', name: 'Shoe rack', code: [
    B('side_l', 4, 30, 70, -40, 0, 0, 'wood', 0.1, 0.6),
    MIR('side_r', 'side_l', 'x', 'wood', 0.1, 0.6),
    B('shelf_1', 80, 28, 4, 0, 0, 8, 'lwood', 0.1, 0.6),
    B('shelf_2', 80, 28, 4, 0, 0, 30, 'lwood', 0.1, 0.6),
    B('shelf_3', 80, 28, 4, 0, 0, 52, 'lwood', 0.1, 0.6)
  ] },
  { cat: 'Furniture', name: 'Study chair', code: [
    B('seat', 46, 46, 7, 0, 0, 42, 'black', 0.2, 0.5),
    B('back', 44, 7, 44, 0, 21, 46, 'black', 0.2, 0.5),
    CY('post', 3, 42, 0, 0, 0, 'chrome', 0.9, 0.2),
    CX('foot_1', 2.5, 50, -25, 0, 2, 'chrome', 0.9, 0.2),
    CYY('foot_2', 2.5, 50, 0, -25, 2, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Furniture', name: 'Mirror stand', code: [
    CY('base', 22, 6, 0, 0, 0, 'dgrey', 0.5, 0.4),
    CY('pole', 3, 120, 0, 0, 6, 'chrome', 0.9, 0.2),
    B('frame', 60, 5, 80, 0, -6, 110, 'wood', 0.1, 0.6),
    B('glass', 52, 2, 72, 0, -9, 114, 'glass', 0.1, 0.1)
  ] },
  { cat: 'Kitchen', name: 'Kadhai', code: [
    CY('_o', 30, 26, 0, 0, 0, 'dgrey', 0.7, 0.3),
    CY('_i', 27, 24, 0, 0, 4, 'dgrey', 0.7, 0.3),
    CUT('kadhai', '_o', '_i', 'dgrey', 0.7, 0.3),
    CX('handle_l', 3, 16, -46, 0, 20, 'black', 0.1, 0.6),
    CX('handle_r', 3, 16, 30, 0, 20, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Steamer', code: [
    CY('_o', 28, 30, 0, 0, 0, 'silver', 0.85, 0.25),
    CY('_i', 25, 28, 0, 0, 4, 'silver', 0.85, 0.25),
    CUT('pot', '_o', '_i', 'silver', 0.85, 0.25),
    CY('tray', 26, 3, 0, 0, 30, 'silver', 0.85, 0.25),
    CY('lid', 27, 4, 0, 0, 33, 'silver', 0.85, 0.25),
    SP('knob', 3.5, 0, 0, 38, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Egg beater', code: [
    CY('handle', 9, 34, 0, 0, 26, 'white', 0.2, 0.5),
    CY('shaft', 2, 26, 0, 0, 0, 'chrome', 0.9, 0.2),
    TOR('whisk_1', 12, 1.2, 0, 0, 10, 'z', 'chrome', 0.9, 0.2),
    TOR('whisk_2', 8, 1.2, 0, 0, 6, 'z', 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Kitchen', name: 'Can opener', code: [
    B('body', 22, 70, 8, 0, 0, 0, 'silver', 0.9, 0.25),
    CY('wheel', 10, 6, 8, -30, 2, 'chrome', 0.9, 0.2),
    B('blade', 8, 20, 3, -6, -38, 4, 'chrome', 0.9, 0.2),
    CX('handle', 4, 34, -12, 22, 4, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Mortar and pestle', code: [
    CY('_o', 26, 22, 0, 0, 0, 'grey', 0.3, 0.6),
    CY('_i', 21, 20, 0, 0, 4, 'grey', 0.3, 0.6),
    CUT('mortar', '_o', '_i', 'grey', 0.3, 0.6),
    CY('pestle', 7, 46, 0, 0, 24, 'lwood', 0.1, 0.6),
    SP('pestle_top', 9, 0, 0, 70, 'lwood', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Chapati press', code: [
    CY('base', 34, 5, 0, 0, 0, 'silver', 0.85, 0.25),
    CY('top', 34, 5, 0, 0, 14, 'silver', 0.85, 0.25),
    CY('hinge', 3, 12, -30, 0, 0, 'dgrey', 0.6, 0.4),
    CX('handle', 3, 26, 30, 0, 16, 'black', 0.1, 0.6)
  ] },
  { cat: 'Kitchen', name: 'Tea strainer', code: [
    CY('_o', 22, 8, 0, 0, 0, 'chrome', 0.9, 0.2),
    CY('_i', 19, 6, 0, 0, 3, 'chrome', 0.9, 0.2),
    CUT('bowl', '_o', '_i', 'chrome', 0.9, 0.2),
    CX('handle', 2, 34, 20, 0, 6, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Kitchen', name: 'Coconut', code: [
    SP('shell', 26, 0, 0, 26, 'brown', 0.1, 0.7),
    SP('eye_1', 3, -8, -24, 30, 'dwood', 0.1, 0.6),
    SP('eye_2', 3, 8, -24, 30, 'dwood', 0.1, 0.6)
  ] },
  { cat: 'Electronics', name: 'Extension board', code: [
    B('body', 130, 44, 20, 0, 0, 0, 'white', 0.2, 0.4),
    CY('socket_1', 9, 4, -44, 0, 20, 'dgrey', 0.3, 0.4),
    CY('socket_2', 9, 4, 0, 0, 20, 'dgrey', 0.3, 0.4),
    CY('socket_3', 9, 4, 44, 0, 20, 'dgrey', 0.3, 0.4),
    CY('switch', 5, 4, -60, 0, 20, 'red', 0.1, 0.4),
    CX('cable', 4, 40, 65, 0, 10, 'black', 0.1, 0.6)
  ] },
  { cat: 'Electronics', name: 'LED bulb', code: [
    SP('glass', 22, 0, 0, 46, 'cream', 0.1, 0.2),
    CONE('neck', 22, 14, 14, 0, 0, 26, 'white', 0.2, 0.4),
    CY('screw', 14, 22, 0, 0, 4, 'silver', 0.9, 0.25, 12),
    CY('cap', 10, 6, 0, 0, -2, 'dgrey', 0.6, 0.4)
  ] },
  { cat: 'Electronics', name: 'Table fan', code: [
    CY('base', 34, 6, 0, 0, 0, 'white', 0.2, 0.4),
    CY('pole', 4, 40, 0, 0, 6, 'white', 0.2, 0.4),
    CYY('motor', 12, 20, 0, -20, 52, 'white', 0.2, 0.4),
    CY('blade_1', 16, 2, 0, -40, 46, 'sky', 0.1, 0.4),
    CY('blade_2', 16, 2, 0, -40, 56, 'sky', 0.1, 0.4)
  ] },
  { cat: 'Electronics', name: 'Game controller', code: [
    B('body', 90, 50, 22, 0, 0, 0, 'dgrey', 0.2, 0.5),
    SP('grip_l', 18, -40, 0, 10, 'dgrey', 0.2, 0.5),
    SP('grip_r', 18, 40, 0, 10, 'dgrey', 0.2, 0.5),
    CY('stick_l', 6, 8, -16, -10, 22, 'black', 0.2, 0.5),
    CY('stick_r', 6, 8, 16, -10, 22, 'black', 0.2, 0.5),
    CY('btn', 3, 4, 30, 10, 22, 'green', 0.1, 0.4)
  ] },
  { cat: 'Electronics', name: 'Charging dock', code: [
    B('base', 80, 60, 10, 0, 0, 0, 'dgrey', 0.3, 0.45),
    B('back', 80, 8, 70, 0, 24, 10, 'dgrey', 0.3, 0.45),
    B('pad', 60, 4, 50, 0, 18, 12, 'sky', 0.1, 0.2),
    CX('cable', 3, 30, -40, -30, 4, 'black', 0.1, 0.6)
  ] },
  { cat: 'Tools', name: 'Spirit level', code: [
    B('body', 200, 26, 20, 0, 0, 0, 'yellow', 0.2, 0.5),
    CY('vial_1', 6, 26, -60, 0, 8, 'glass', 0.1, 0.1),
    CY('vial_2', 6, 26, 60, 0, 8, 'glass', 0.1, 0.1),
    CY('vial_3', 5, 26, 0, 0, 8, 'glass', 0.1, 0.1)
  ] },
  { cat: 'Tools', name: 'Chisel', code: [
    CY('handle', 12, 60, 0, 0, 0, 'wood', 0.1, 0.6),
    B('blade', 20, 6, 50, 0, 0, 60, 'silver', 0.9, 0.25),
    B('edge', 22, 3, 12, 0, 0, 108, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Tools', name: 'File', code: [
    CY('handle', 10, 40, 0, 0, 0, 'dwood', 0.1, 0.6),
    B('body', 10, 4, 90, 0, 0, 40, 'dgrey', 0.7, 0.35),
    B('tang', 5, 3, 8, 0, 0, 34, 'silver', 0.9, 0.25)
  ] },
  { cat: 'Tools', name: 'Paint brush', code: [
    CY('handle', 7, 70, 0, 0, 0, 'lwood', 0.1, 0.6),
    B('ferrule', 12, 6, 16, 0, 0, 70, 'silver', 0.9, 0.25),
    B('bristles', 14, 8, 26, 0, 0, 86, 'cream', 0.1, 0.8)
  ] },
  { cat: 'Tools', name: 'Hacksaw', code: [
    B('frame', 4, 130, 6, 0, 0, 40, 'dgrey', 0.6, 0.4),
    B('grip', 14, 34, 16, 0, -56, 24, 'black', 0.1, 0.6),
    B('blade', 2, 120, 14, 0, 4, 26, 'silver', 0.9, 0.25)
  ] },
  { cat: 'Toys', name: 'Cricket bat', code: [
    B('blade', 34, 90, 14, 0, -40, 0, 'lwood', 0.1, 0.6),
    B('shoulder', 24, 16, 14, 0, 8, 0, 'lwood', 0.1, 0.6),
    CY('handle', 6, 60, 0, 0, 14, 'dwood', 0.1, 0.6),
    B('grip', 8, 10, 44, 0, 0, 22, 'black', 0.1, 0.6)
  ] },
  { cat: 'Toys', name: 'Cricket ball', code: [
    SP('ball', 26, 0, 0, 26, 'red', 0.1, 0.5),
    TOR('seam', 26, 1.6, 0, 0, 26, 'x', 'white', 0.1, 0.5)
  ] },
  { cat: 'Toys', name: 'Frisbee', code: [
    CY('_o', 60, 10, 0, 0, 0, 'orange', 0.2, 0.45),
    CY('_i', 54, 8, 0, 0, 4, 'orange', 0.2, 0.45),
    CUT('disc', '_o', '_i', 'orange', 0.2, 0.45)
  ] },
  { cat: 'Toys', name: 'Marble', code: [
    SP('glass_ball', 14, 0, 0, 14, 'sky', 0.1, 0.1),
    SP('core', 6, 0, 0, 14, 'red', 0.1, 0.4)
  ] },
  { cat: 'Toys', name: 'Stacking rings', code: rings },
  { cat: 'Mechanical', name: 'Threaded rod', code: [
    CY('rod', 6, 100, 0, 0, 0, 'silver', 0.9, 0.25),
    TOR('thread_1', 6, 1.4, 0, 0, 12, 'z', 'silver', 0.9, 0.25),
    TOR('thread_2', 6, 1.4, 0, 0, 30, 'z', 'silver', 0.9, 0.25),
    TOR('thread_3', 6, 1.4, 0, 0, 48, 'z', 'silver', 0.9, 0.25),
    TOR('thread_4', 6, 1.4, 0, 0, 66, 'z', 'silver', 0.9, 0.25),
    TOR('thread_5', 6, 1.4, 0, 0, 84, 'z', 'silver', 0.9, 0.25)
  ] },
  { cat: 'Mechanical', name: 'Keyway shaft', code: [
    CY('shaft', 12, 120, 0, 0, 0, 'silver', 0.9, 0.25),
    B('key', 8, 40, 6, 0, -12, 40, 'dgrey', 0.7, 0.35),
    CY('collar', 16, 10, 0, 0, 54, 'dgrey', 0.7, 0.35)
  ] },
  { cat: 'Mechanical', name: 'Chain link', code: chainLinks },
  { cat: 'Mechanical', name: 'Circlip', code: [
    TOR('_ring', 24, 4, 0, 0, 4, 'z', 'dgrey', 0.8, 0.3),
    P('_gap', 'box(14, 20, 20, at=(0, 26, 4))'),
    CUT('clip', '_ring', '_gap', 'dgrey', 0.8, 0.3)
  ] },
  { cat: 'Boxes', name: 'Gift box', code: [
    B('box', 80, 80, 60, 0, 0, 0, 'pink', 0.1, 0.5),
    B('lid', 86, 86, 8, 0, 0, 60, 'purple', 0.1, 0.5),
    CX('ribbon_1', 6, 88, -44, 0, 62, 'gold', 0.8, 0.3),
    CYY('ribbon_2', 6, 88, 0, -44, 62, 'gold', 0.8, 0.3)
  ] },
  { cat: 'Boxes', name: 'First aid box', code: [
    B('body', 100, 60, 40, 0, 0, 0, 'white', 0.2, 0.4),
    B('lid', 104, 64, 6, 0, 0, 40, 'white', 0.2, 0.4),
    B('cross_v', 10, 26, 4, 0, -32, 14, 'red', 0.1, 0.4),
    B('cross_h', 26, 10, 4, 0, -32, 14, 'red', 0.1, 0.4),
    TOR('handle', 16, 3, 0, 0, 48, 'y', 'dgrey', 0.5, 0.4)
  ] },
  { cat: 'Boxes', name: 'Pen box', code: [
    B('_o', 100, 40, 26, 0, 0, 0, 'navy', 0.2, 0.45),
    B('_i', 94, 34, 24, 0, 0, 4, 'navy', 0.2, 0.45),
    CUT('box', '_o', '_i', 'navy', 0.2, 0.45),
    B('lid', 104, 44, 6, 0, 0, 26, 'navy', 0.2, 0.45)
  ] },
  { cat: 'Stands', name: 'Laptop stand', code: [
    B('base', 90, 70, 8, 0, 0, 0, 'silver', 0.7, 0.35),
    B('deck', 90, 60, 6, 0, 0, 40, 'silver', 0.7, 0.35, '-12,0,0'),
    B('lip', 90, 10, 6, 0, -30, 34, 'silver', 0.7, 0.35),
    CX('hinge', 4, 88, -44, 0, 22, 'dgrey', 0.6, 0.4)
  ] },
  { cat: 'Stands', name: 'Bookend', code: [
    B('upright', 6, 60, 70, 0, 0, 0, 'dgrey', 0.6, 0.4),
    B('foot', 46, 60, 6, 20, 0, 0, 'dgrey', 0.6, 0.4)
  ] },
  { cat: 'Stands', name: 'Remote holder', code: [
    CY('_o', 20, 40, 0, 0, 0, 'dgrey', 0.3, 0.5),
    CY('_i', 17, 38, 0, 0, 4, 'dgrey', 0.3, 0.5),
    CUT('holder', '_o', '_i', 'dgrey', 0.3, 0.5),
    B('foot', 60, 40, 6, 0, 0, -6, 'dgrey', 0.3, 0.5)
  ] },
  { cat: 'Stands', name: 'Spoon rest', code: [
    B('base', 70, 40, 6, 0, 0, 0, 'white', 0.1, 0.4),
    B('back', 70, 6, 26, 0, 16, 6, 'white', 0.1, 0.4),
    CY('groove_1', 6, 4, -18, 0, 6, 'white', 0.1, 0.4),
    CY('groove_2', 6, 4, 18, 0, 6, 'white', 0.1, 0.4)
  ] },
  { cat: 'Tags', name: 'Bag tag', code: [
    B('tag', 36, 56, 4, 0, 0, 0, 'blue', 0.2, 0.45),
    P('_hole', 'cyl(3.5, 10, at=(0, -20, -1))'),
    CUT('tag_grip', 'tag', '_hole', 'blue', 0.2, 0.45),
    TOR('loop', 9, 2.4, 0, -28, 2, 'z', 'black', 0.1, 0.6)
  ] },
  { cat: 'Tags', name: 'Key ring holder', code: [
    TOR('ring', 18, 3, 0, 0, 24, 'z', 'silver', 0.9, 0.2),
    CY('hook', 3, 26, 0, 0, -2, 'silver', 0.9, 0.2),
    B('plate', 30, 4, 18, 0, 0, 0, 'gold', 0.9, 0.2)
  ] },
  { cat: 'Tags', name: 'Cable tie', code: [
    TOR('_loop', 20, 2, 0, 0, 2, 'z', 'black', 0.1, 0.6),
    P('_cut', 'box(30, 30, 20, at=(0, 22, 2))'),
    CUT('tie', '_loop', '_cut', 'black', 0.1, 0.6),
    B('head', 10, 12, 6, 0, -21, 0, 'black', 0.1, 0.6)
  ] },
  { cat: 'Phone accessories', name: 'Ring holder', code: [
    CY('plate', 20, 4, 0, 0, 0, 'silver', 0.9, 0.25),
    TOR('ring', 14, 3, 0, 0, 8, 'x', 'silver', 0.9, 0.25),
    CY('pin', 3, 10, 0, 0, 2, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Phone accessories', name: 'Car vent mount', code: [
    B('body', 40, 30, 30, 0, 0, 0, 'black', 0.2, 0.5),
    B('jaw', 40, 6, 20, 0, -18, 30, 'black', 0.2, 0.5),
    B('clip', 30, 6, 40, 0, 12, -30, 'dgrey', 0.3, 0.45),
    SP('ball', 6, 0, 0, 34, 'dgrey', 0.3, 0.45)
  ] },
  { cat: 'Phone accessories', name: 'SIM tray tool', code: [
    CY('handle', 6, 40, 0, 0, 0, 'silver', 0.9, 0.2),
    B('pin', 2, 2, 16, 0, 0, 40, 'chrome', 0.9, 0.2),
    TOR('ring', 8, 1.6, 0, 0, 46, 'z', 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Phone accessories', name: 'Lens cap', code: [
    CY('_o', 18, 10, 0, 0, 0, 'black', 0.2, 0.5),
    CY('_i', 15, 9, 0, 0, 3, 'black', 0.2, 0.5),
    CUT('cap', '_o', '_i', 'black', 0.2, 0.5),
    CY('grip', 18, 2, 0, 0, 10, 'dgrey', 0.3, 0.45)
  ] }
];
