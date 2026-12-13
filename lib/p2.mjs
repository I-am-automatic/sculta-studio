import { B, CY, CX, CYY, SP, TOR, CONE, PIPE, GEAR, REV, TXT, ADD, CUT, MIR, P } from './common.mjs';

const stairs = [];
for (let i = 0; i < 6; i++) stairs.push(B(`step_${i + 1}`, 34, 22, 10 + i * 0, 0, -50 + i * 20, i * 10, 'grey', 0.2, 0.6));

const fencePosts = [-30, -10, 10, 30].map((x, i) => CY(`post_${i + 1}`, 2.4, 32, x, 0, 0, 'lwood', 0.1, 0.6));

const shelfBoards = [0, 1, 2, 3].map((i) => B(`shelf_${i + 1}`, 56, 28, 4, 0, 0, 4 + i * 36, 'lwood', 0.1, 0.6));

const drawers = [0, 1, 2].map((i) => B(`drawer_${i + 1}`, 44, 4, 16, 0, -25, 8 + i * 18, 'lwood', 0.1, 0.6));

export const P2 = [
  { cat: 'House', name: 'House', code: [
    B('walls', 70, 90, 40, 0, 0, 0, 'cream', 0.1, 0.6),
    REV('roof', '(0,0),(52,0),(0,26)', 0, 0, 40, 'brick', 0.2, 0.6, 4),
    B('door', 16, 4, 26, 0, -45, 0, 'dwood', 0.1, 0.6),
    B('window_l', 16, 4, 14, -24, -45, 16, 'glass', 0.1, 0.2),
    MIR('window_r', 'window_l', 'x', 'glass', 0.1, 0.2),
    CY('chimney', 4, 20, 18, 10, 44, 'brick', 0.2, 0.6)
  ] },
  { cat: 'House', name: 'Hut', code: [
    CY('wall', 26, 30, 0, 0, 0, 'cream', 0.1, 0.6),
    CONE('roof', 34, 0, 26, 0, 0, 30, 'brick', 0.2, 0.6),
    B('door', 12, 4, 20, 0, -25, 0, 'dwood', 0.1, 0.6)
  ] },
  { cat: 'House', name: 'Apartment tower', code: [
    B('body', 50, 50, 150, 0, 0, 0, 'grey', 0.2, 0.5),
    B('win_1', 18, 4, 14, -12, -25, 22, 'glass', 0.1, 0.2),
    B('win_2', 18, 4, 14, -12, -25, 62, 'glass', 0.1, 0.2),
    B('win_3', 18, 4, 14, -12, -25, 102, 'glass', 0.1, 0.2),
    B('balcony', 40, 8, 4, 0, -27, 90, 'white', 0.2, 0.5),
    B('roof', 54, 54, 6, 0, 0, 150, 'dgrey', 0.3, 0.5)
  ] },
  { cat: 'House', name: 'Temple', code: [
    B('plinth', 60, 60, 10, 0, 0, 0, 'cream', 0.1, 0.6),
    B('steps', 40, 14, 5, 0, -34, 0, 'cream', 0.1, 0.6),
    B('body', 34, 34, 26, 0, 0, 10, 'cream', 0.1, 0.6),
    CY('pillar_l', 3, 26, -22, -22, 10, 'cream', 0.1, 0.6),
    CY('pillar_r', 3, 26, 22, -22, 10, 'cream', 0.1, 0.6),
    SP('dome', 16, 0, 0, 36, 'gold', 0.8, 0.3),
    CONE('spire', 4, 0, 18, 0, 0, 52, 'gold', 0.8, 0.3)
  ] },
  { cat: 'House', name: 'Door', code: [
    B('frame_l', 4, 6, 60, -24, 0, 0, 'dwood', 0.1, 0.6),
    MIR('frame_r', 'frame_l', 'x', 'dwood', 0.1, 0.6),
    B('frame_top', 52, 6, 4, 0, 0, 60, 'dwood', 0.1, 0.6),
    B('panel', 44, 3, 54, 0, 0, 4, 'wood', 0.1, 0.6),
    SP('knob', 2.5, 16, -4, 32, 'gold', 0.9, 0.2)
  ] },
  { cat: 'House', name: 'Window', code: [
    B('frame', 60, 6, 60, 0, 0, 0, 'white', 0.2, 0.5),
    B('glass', 52, 3, 52, 0, 0, 4, 'glass', 0.1, 0.1),
    B('bar', 4, 7, 52, 0, 0, 4, 'white', 0.2, 0.5),
    B('sill', 66, 12, 4, 0, 0, -4, 'white', 0.2, 0.5)
  ] },
  { cat: 'House', name: 'Wall clock', code: [
    CYY('body', 18, 6, 0, -3, 20, 'white', 0.2, 0.5),
    TOR('rim', 18, 2, 0, -3, 20, 'y', 'dgrey', 0.4, 0.4),
    B('hand_h', 2, 2, 12, 0, -6, 20, 'black', 0.1, 0.6),
    B('hand_m', 8, 2, 2, 0, -6, 20, 'black', 0.1, 0.6)
  ] },
  { cat: 'House', name: 'Stairs', code: stairs },
  { cat: 'House', name: 'Fence', code: [
    ...fencePosts,
    B('rail_top', 70, 3, 4, 0, 0, 26, 'lwood', 0.1, 0.6),
    B('rail_bottom', 70, 3, 4, 0, 0, 10, 'lwood', 0.1, 0.6)
  ] },
  { cat: 'House', name: 'Floor lamp', code: [
    CY('base', 12, 4, 0, 0, 0, 'dgrey', 0.6, 0.4),
    CY('pole', 2, 60, 0, 0, 4, 'chrome', 0.9, 0.2),
    CONE('shade', 14, 9, 16, 0, 0, 60, 'cream', 0.1, 0.6)
  ] },
  { cat: 'House', name: 'Kitchen stove', code: [
    B('body', 60, 50, 12, 0, 0, 0, 'silver', 0.8, 0.3),
    B('back', 60, 6, 20, 0, 22, 12, 'silver', 0.8, 0.3),
    CY('burner_1', 8, 2, -14, -12, 12, 'dgrey', 0.4, 0.5),
    CY('burner_2', 8, 2, 14, -12, 12, 'dgrey', 0.4, 0.5),
    CY('burner_3', 8, 2, -14, 10, 12, 'dgrey', 0.4, 0.5),
    CY('burner_4', 8, 2, 14, 10, 12, 'dgrey', 0.4, 0.5),
    CY('knob_1', 2.6, 3, -16, 24, 32, 'black', 0.2, 0.5),
    CY('knob_2', 2.6, 3, 0, 24, 32, 'black', 0.2, 0.5),
    CY('knob_3', 2.6, 3, 16, 24, 32, 'black', 0.2, 0.5)
  ] },
  { cat: 'House', name: 'Fridge', code: [
    B('body', 50, 55, 110, 0, 0, 0, 'white', 0.2, 0.4),
    B('door_top', 48, 3, 44, 0, -28, 60, 'white', 0.2, 0.4),
    B('door_bottom', 48, 3, 54, 0, -28, 2, 'white', 0.2, 0.4),
    CY('handle_top', 1.6, 24, 18, -30, 70, 'chrome', 0.9, 0.2),
    CY('handle_bottom', 1.6, 24, 18, -30, 16, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'House', name: 'Washing machine', code: [
    B('body', 55, 55, 60, 0, 0, 0, 'white', 0.2, 0.4),
    CYY('door', 16, 4, 0, -28, 26, 'glass', 0.1, 0.1),
    TOR('door_rim', 17, 2, 0, -26, 26, 'y', 'dgrey', 0.4, 0.4),
    CY('knob', 6, 4, 16, -26, 50, 'dgrey', 0.4, 0.4)
  ] },
  { cat: 'House', name: 'Bathtub', code: [
    B('outer', 80, 40, 30, 0, 0, 0, 'white', 0.2, 0.35),
    B('inner', 70, 30, 26, 0, 0, 8, 'white', 0.2, 0.35),
    CUT('tub', 'outer', 'inner', 'white', 0.2, 0.35),
    CY('tap', 2, 12, -34, 0, 30, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'House', name: 'Toilet', code: [
    CY('bowl', 14, 14, 0, 0, 0, 'white', 0.2, 0.35),
    B('tank', 26, 10, 30, 0, 18, 10, 'white', 0.2, 0.35),
    TOR('seat', 13, 3, 0, 0, 14, 'z', 'white', 0.2, 0.35)
  ] },
  { cat: 'House', name: 'Wash basin', code: [
    B('outer', 50, 40, 18, 0, 0, 0, 'white', 0.2, 0.35),
    B('inner', 42, 32, 16, 0, 0, 6, 'white', 0.2, 0.35),
    CUT('basin', 'outer', 'inner', 'white', 0.2, 0.35),
    CY('tap', 2, 14, 0, 12, 18, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'House', name: 'Ceiling fan', code: [
    CY('hub', 8, 8, 0, 0, 0, 'silver', 0.8, 0.3),
    CY('rod', 2, 14, 0, 0, 8, 'silver', 0.8, 0.3),
    B('blade_1', 56, 12, 2, 0, -6, 2, 'white', 0.2, 0.5, '0,0,0'),
    B('blade_2', 56, 12, 2, 0, -6, 2, 'white', 0.2, 0.5, '0,0,120'),
    B('blade_3', 56, 12, 2, 0, -6, 2, 'white', 0.2, 0.5, '0,0,240')
  ] },
  { cat: 'House', name: 'Water tank', code: [
    CY('tank', 20, 30, 0, 0, 0, 'black', 0.1, 0.6),
    CY('lid', 21, 3, 0, 0, 30, 'dgrey', 0.3, 0.5),
    B('leg_1', 4, 4, 12, -14, -14, -12, 'dgrey', 0.5, 0.4),
    B('leg_2', 4, 4, 12, 14, -14, -12, 'dgrey', 0.5, 0.4),
    B('leg_3', 4, 4, 12, -14, 14, -12, 'dgrey', 0.5, 0.4),
    B('leg_4', 4, 4, 12, 14, 14, -12, 'dgrey', 0.5, 0.4)
  ] },
  { cat: 'Furniture', name: 'Bed', code: [
    B('frame', 90, 150, 12, 0, 0, 0, 'wood', 0.1, 0.6),
    B('mattress', 84, 140, 14, 0, 0, 12, 'white', 0.1, 0.7),
    B('pillow', 60, 24, 8, 0, -58, 26, 'white', 0.1, 0.7),
    B('headboard', 90, 6, 40, 0, -75, 0, 'wood', 0.1, 0.6)
  ] },
  { cat: 'Furniture', name: 'Sofa', code: [
    B('base', 110, 60, 26, 0, 0, 0, 'purple', 0.1, 0.6),
    B('back', 110, 10, 40, 0, 25, 26, 'purple', 0.1, 0.6),
    B('arm_l', 10, 60, 26, -55, 0, 26, 'purple', 0.1, 0.6),
    MIR('arm_r', 'arm_l', 'x', 'purple', 0.1, 0.6),
    B('cushion', 90, 44, 8, 0, -2, 26, 'pink', 0.1, 0.7)
  ] },
  { cat: 'Furniture', name: 'Chair', code: [
    B('seat', 44, 44, 6, 0, 0, 40, 'wood', 0.1, 0.6),
    B('back', 44, 6, 40, 0, 20, 46, 'wood', 0.1, 0.6),
    CY('leg_1', 2.5, 40, -18, -18, 0, 'wood', 0.1, 0.6),
    CY('leg_2', 2.5, 40, 18, -18, 0, 'wood', 0.1, 0.6),
    CY('leg_3', 2.5, 40, -18, 18, 0, 'wood', 0.1, 0.6),
    CY('leg_4', 2.5, 40, 18, 18, 0, 'wood', 0.1, 0.6)
  ] },
  { cat: 'Furniture', name: 'Table', code: [
    B('top', 110, 70, 6, 0, 0, 70, 'wood', 0.1, 0.6),
    CY('leg_1', 3.5, 70, -48, -28, 0, 'wood', 0.1, 0.6),
    CY('leg_2', 3.5, 70, 48, -28, 0, 'wood', 0.1, 0.6),
    CY('leg_3', 3.5, 70, -48, 28, 0, 'wood', 0.1, 0.6),
    CY('leg_4', 3.5, 70, 48, 28, 0, 'wood', 0.1, 0.6)
  ] },
  { cat: 'Furniture', name: 'Stool', code: [
    CY('seat', 18, 6, 0, 0, 42, 'wood', 0.1, 0.6),
    CY('leg_1', 2, 42, -12, -12, 0, 'wood', 0.1, 0.6),
    CY('leg_2', 2, 42, 12, -12, 0, 'wood', 0.1, 0.6),
    CY('leg_3', 2, 42, 0, 14, 0, 'wood', 0.1, 0.6)
  ] },
  { cat: 'Furniture', name: 'Bench', code: [
    B('seat', 120, 40, 6, 0, 0, 40, 'lwood', 0.1, 0.6),
    B('back', 120, 6, 26, 0, 17, 46, 'lwood', 0.1, 0.6),
    B('leg_1', 6, 36, 40, -52, 0, 0, 'dgrey', 0.5, 0.4),
    B('leg_2', 6, 36, 40, 52, 0, 0, 'dgrey', 0.5, 0.4)
  ] },
  { cat: 'Furniture', name: 'Bookshelf', code: [
    B('side_l', 4, 30, 120, -30, 0, 0, 'wood', 0.1, 0.6),
    MIR('side_r', 'side_l', 'x', 'wood', 0.1, 0.6),
    B('back', 64, 2, 120, 0, 14, 0, 'dwood', 0.1, 0.6),
    ...shelfBoards
  ] },
  { cat: 'Furniture', name: 'Wardrobe', code: [
    B('body', 100, 60, 180, 0, 0, 0, 'wood', 0.1, 0.6),
    B('door_l', 46, 4, 170, -24, -32, 5, 'lwood', 0.1, 0.6),
    MIR('door_r', 'door_l', 'x', 'lwood', 0.1, 0.6),
    CY('handle_l', 1.5, 14, -3, -35, 85, 'gold', 0.9, 0.2),
    CY('handle_r', 1.5, 14, 3, -35, 85, 'gold', 0.9, 0.2)
  ] },
  { cat: 'Furniture', name: 'Desk', code: [
    B('top', 120, 60, 6, 0, 0, 70, 'wood', 0.1, 0.6),
    B('panel_l', 4, 56, 70, -56, 0, 0, 'wood', 0.1, 0.6),
    MIR('panel_r', 'panel_l', 'x', 'wood', 0.1, 0.6),
    B('drawer', 46, 50, 14, 20, -2, 50, 'lwood', 0.1, 0.6),
    CX('handle', 1.5, 24, 8, -30, 57, 'gold', 0.9, 0.2)
  ] },
  { cat: 'Furniture', name: 'Drawer unit', code: [
    B('body', 50, 50, 62, 0, 0, 0, 'wood', 0.1, 0.6),
    ...drawers,
    CY('handle_1', 1.4, 20, 0, -27, 16, 'gold', 0.9, 0.2),
    CY('handle_2', 1.4, 20, 0, -27, 34, 'gold', 0.9, 0.2),
    CY('handle_3', 1.4, 20, 0, -27, 52, 'gold', 0.9, 0.2)
  ] },
  { cat: 'Furniture', name: 'Dressing table', code: [
    B('top', 90, 40, 6, 0, 0, 70, 'wood', 0.1, 0.6),
    B('leg_1', 6, 36, 70, -38, 0, 0, 'wood', 0.1, 0.6),
    B('leg_2', 6, 36, 70, 38, 0, 0, 'wood', 0.1, 0.6),
    B('mirror_frame', 62, 5, 62, 0, 16, 76, 'wood', 0.1, 0.6),
    B('mirror', 54, 2, 54, 0, 13, 80, 'glass', 0.1, 0.1)
  ] },
  { cat: 'Furniture', name: 'Swing', code: [
    CX('top_bar', 3, 110, -55, 0, 90, 'dgrey', 0.6, 0.4),
    B('leg_l1', 4, 4, 94, -55, -20, 0, 'dgrey', 0.6, 0.4, '14,0,0'),
    B('leg_l2', 4, 4, 94, -55, 20, 0, 'dgrey', 0.6, 0.4, '-14,0,0'),
    B('leg_r1', 4, 4, 94, 55, -20, 0, 'dgrey', 0.6, 0.4, '14,0,0'),
    B('leg_r2', 4, 4, 94, 55, 20, 0, 'dgrey', 0.6, 0.4, '-14,0,0'),
    B('seat', 50, 20, 4, 0, 0, 30, 'wood', 0.1, 0.6),
    CY('chain_l', 1, 56, -22, 0, 34, 'silver', 0.9, 0.2),
    CY('chain_r', 1, 56, 22, 0, 34, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Furniture', name: 'Rocking chair', code: [
    B('seat', 44, 44, 6, 0, 0, 34, 'lwood', 0.1, 0.6),
    B('back', 44, 6, 34, 0, 20, 40, 'lwood', 0.1, 0.6),
    B('runner_l', 5, 70, 5, -18, 0, 6, 'lwood', 0.1, 0.6, '0,0,0'),
    B('runner_r', 5, 70, 5, 18, 0, 6, 'lwood', 0.1, 0.6),
    CY('leg_1', 2, 30, -18, -18, 6, 'lwood', 0.1, 0.6),
    CY('leg_2', 2, 30, 18, -18, 6, 'lwood', 0.1, 0.6)
  ] },
  { cat: 'Furniture', name: 'Coffee table', code: [
    B('top', 90, 50, 5, 0, 0, 38, 'lwood', 0.1, 0.6),
    B('shelf', 70, 36, 4, 0, 0, 12, 'lwood', 0.1, 0.6),
    CY('leg_1', 2.5, 38, -40, -20, 0, 'dgrey', 0.6, 0.4),
    CY('leg_2', 2.5, 38, 40, -20, 0, 'dgrey', 0.6, 0.4),
    CY('leg_3', 2.5, 38, -40, 20, 0, 'dgrey', 0.6, 0.4),
    CY('leg_4', 2.5, 38, 40, 20, 0, 'dgrey', 0.6, 0.4)
  ] },
  { cat: 'Furniture', name: 'TV stand', code: [
    B('top', 120, 40, 6, 0, 0, 40, 'dwood', 0.1, 0.6),
    B('shelf', 110, 34, 4, 0, 0, 14, 'dwood', 0.1, 0.6),
    B('side_l', 5, 38, 46, -57, 0, 0, 'dwood', 0.1, 0.6),
    MIR('side_r', 'side_l', 'x', 'dwood', 0.1, 0.6)
  ] }
];
