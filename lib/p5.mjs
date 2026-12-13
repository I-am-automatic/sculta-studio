import { B, CY, CX, CYY, SP, TOR, CONE, PIPE, GEAR, REV, TXT, ADD, CUT, MIR, P } from './common.mjs';

const springRings = [];
for (let i = 0; i < 10; i++) springRings.push(TOR(`coil_${i + 1}`, 10, 1.7, 0, 0, 2 + i * 4, 'z', 'silver', 0.9, 0.25));
const studs = [0, 90, 180, 270].map((a, i) => {
  const rad = (a * Math.PI) / 180;
  return CY(`stud_${i + 1}`, 3, 12, +(22 * Math.cos(rad)).toFixed(1), +(22 * Math.sin(rad)).toFixed(1), 8, 'silver', 0.9, 0.25);
});

export const P5 = [
  { cat: 'Mechanical', name: 'Hex nut', code: [
    CY('_nut', 12, 8, 0, 0, 0, 'silver', 0.9, 0.25, 6),
    P('_hole', 'cyl(6, 12, at=(0, 0, -2))'),
    CUT('nut', '_nut', '_hole', 'silver', 0.9, 0.25)
  ] },
  { cat: 'Mechanical', name: 'Bolt', code: [
    CY('head', 10, 8, 0, 0, 0, 'silver', 0.9, 0.25, 6),
    CY('shaft', 5, 44, 0, 0, 8, 'silver', 0.9, 0.25),
    TOR('thread_1', 5, 1.2, 0, 0, 16, 'z', 'silver', 0.9, 0.25),
    TOR('thread_2', 5, 1.2, 0, 0, 24, 'z', 'silver', 0.9, 0.25),
    TOR('thread_3', 5, 1.2, 0, 0, 32, 'z', 'silver', 0.9, 0.25),
    TOR('thread_4', 5, 1.2, 0, 0, 40, 'z', 'silver', 0.9, 0.25)
  ] },
  { cat: 'Mechanical', name: 'Gear', code: [
    GEAR('_gear', 18, 2, 10, 0, 0, 0, 'dgrey', 0.6, 0.35),
    P('_bore', 'cyl(4, 14, at=(0, 0, -2))'),
    CUT('gear', '_gear', '_bore', 'dgrey', 0.6, 0.35)
  ] },
  { cat: 'Mechanical', name: 'Bearing', code: [
    PIPE('outer_ring', 20, 15, 9, 0, 0, 0, 'chrome', 0.9, 0.2),
    PIPE('inner_ring', 11, 6, 9, 0, 0, 0, 'chrome', 0.9, 0.2),
    SP('ball_1', 2.8, 13, 0, 4.5, 'chrome', 0.9, 0.2),
    SP('ball_2', 2.8, 0, 13, 4.5, 'chrome', 0.9, 0.2),
    SP('ball_3', 2.8, -13, 0, 4.5, 'chrome', 0.9, 0.2),
    SP('ball_4', 2.8, 0, -13, 4.5, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Mechanical', name: 'Flange', code: [
    CY('disc', 30, 8, 0, 0, 0, 'silver', 0.9, 0.25),
    P('_bore', 'cyl(12, 14, at=(0, 0, -2))'),
    CUT('flange', 'disc', '_bore', 'silver', 0.9, 0.25),
    ...studs
  ] },
  { cat: 'Mechanical', name: 'Shaft coupling', code: [
    CY('body', 18, 46, 0, 0, 0, 'dgrey', 0.7, 0.35),
    CY('flange_a', 25, 7, 0, 0, 0, 'dgrey', 0.7, 0.35),
    CY('flange_b', 25, 7, 0, 0, 39, 'dgrey', 0.7, 0.35),
    CX('bolt_a', 2.5, 30, -15, 0, 20, 'silver', 0.9, 0.25),
    CYY('bolt_b', 2.5, 30, 0, -15, 20, 'silver', 0.9, 0.25)
  ] },
  { cat: 'Mechanical', name: 'L bracket', code: [
    B('base', 70, 70, 6, 0, 0, 0, 'dgrey', 0.7, 0.35),
    B('upright', 70, 6, 60, 0, 32, 6, 'dgrey', 0.7, 0.35),
    P('_hole_1', 'cyl(5, 12, at=(-22, -18, -3))'),
    CUT('plate', 'base', '_hole_1', 'dgrey', 0.7, 0.35),
    P('_hole_2', 'cyl(5, 14, at=(22, 32, 30))'),
    CUT('bracket', 'upright', '_hole_2', 'dgrey', 0.7, 0.35)
  ] },
  { cat: 'Mechanical', name: 'Hinge', code: [
    B('plate_l', 40, 40, 4, -22, 0, 0, 'silver', 0.9, 0.25),
    B('plate_r', 40, 40, 4, 22, 0, 0, 'silver', 0.9, 0.25),
    CX('barrel', 6, 46, -23, 0, 2, 'silver', 0.9, 0.25),
    CY('pin', 2, 14, -23, 0, 8, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Mechanical', name: 'Pulley', code: [
    CY('disc_a', 26, 8, 0, 0, 0, 'silver', 0.85, 0.3),
    CY('disc_b', 26, 8, 0, 0, 16, 'silver', 0.85, 0.3),
    CY('hub', 11, 24, 0, 0, 0, 'dgrey', 0.7, 0.35),
    CY('axle', 5, 34, 0, 0, -5, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Mechanical', name: 'Washer', code: [
    PIPE('washer', 16, 8, 3, 0, 0, 0, 'silver', 0.9, 0.25)
  ] },
  { cat: 'Mechanical', name: 'Pipe elbow', code: [
    CY('riser', 12, 40, 0, 0, 0, 'silver', 0.8, 0.3),
    CYY('branch', 12, 40, 0, -40, 40, 'silver', 0.8, 0.3),
    TOR('collar', 14, 3, 0, 0, 20, 'z', 'dgrey', 0.7, 0.35)
  ] },
  { cat: 'Mechanical', name: 'Spring', code: springRings },
  { cat: 'Boxes', name: 'Storage box', code: [
    B('_o', 120, 80, 60, 0, 0, 0, 'grey', 0.2, 0.5),
    B('_i', 112, 72, 58, 0, 0, 5, 'grey', 0.2, 0.5),
    CUT('box', '_o', '_i', 'grey', 0.2, 0.5),
    B('lid', 126, 86, 8, 0, 0, 60, 'dgrey', 0.2, 0.5)
  ] },
  { cat: 'Boxes', name: 'Box with lid', code: [
    B('_o', 90, 90, 50, 0, 0, 0, 'wood', 0.1, 0.6),
    B('_i', 82, 82, 48, 0, 0, 5, 'wood', 0.1, 0.6),
    CUT('base', '_o', '_i', 'wood', 0.1, 0.6),
    B('lid', 96, 96, 6, 0, 0, 50, 'lwood', 0.1, 0.6),
    B('knob', 16, 16, 8, 0, 0, 56, 'gold', 0.9, 0.2)
  ] },
  { cat: 'Boxes', name: 'Tray', code: [
    B('_o', 120, 80, 20, 0, 0, 0, 'cream', 0.1, 0.5),
    B('_i', 112, 72, 18, 0, 0, 4, 'cream', 0.1, 0.5),
    CUT('tray', '_o', '_i', 'cream', 0.1, 0.5)
  ] },
  { cat: 'Boxes', name: 'Pill box', code: [
    CY('_o', 26, 16, 0, 0, 0, 'white', 0.1, 0.4),
    CY('_i', 22, 14, 0, 0, 3, 'white', 0.1, 0.4),
    CUT('base', '_o', '_i', 'white', 0.1, 0.4),
    B('divider_1', 2, 42, 12, 0, 0, 2, 'white', 0.1, 0.4),
    B('divider_2', 42, 2, 12, 0, 0, 2, 'white', 0.1, 0.4),
    CY('lid', 27, 4, 0, 0, 16, 'blue', 0.2, 0.4)
  ] },
  { cat: 'Boxes', name: 'Electronics enclosure', code: [
    B('body', 110, 80, 40, 0, 0, 0, 'dgrey', 0.2, 0.5),
    B('lid', 114, 84, 4, 0, 0, 40, 'dgrey', 0.2, 0.5),
    CY('post_1', 4, 36, -46, -32, 2, 'dgrey', 0.3, 0.4),
    CY('post_2', 4, 36, 46, -32, 2, 'dgrey', 0.3, 0.4),
    CY('post_3', 4, 36, -46, 32, 2, 'dgrey', 0.3, 0.4),
    CY('post_4', 4, 36, 46, 32, 2, 'dgrey', 0.3, 0.4),
    B('vent', 40, 3, 12, 0, -40, 14, 'black', 0.3, 0.4)
  ] },
  { cat: 'Boxes', name: 'Toolbox', code: [
    B('body', 140, 60, 46, 0, 0, 0, 'red', 0.3, 0.45),
    B('lid', 144, 64, 8, 0, 0, 46, 'red', 0.3, 0.45),
    TOR('handle', 26, 3, 0, 0, 54, 'y', 'dgrey', 0.6, 0.4),
    B('latch_l', 12, 4, 10, -40, -32, 40, 'silver', 0.9, 0.2),
    B('latch_r', 12, 4, 10, 40, -32, 40, 'silver', 0.9, 0.2)
  ] },
  { cat: 'Stands', name: 'Phone stand', code: [
    B('base', 70, 90, 8, 0, 0, 0, 'dgrey', 0.3, 0.45),
    B('back', 70, 8, 80, 0, 32, 8, 'dgrey', 0.3, 0.45, '-16,0,0'),
    B('lip', 70, 12, 6, 0, -32, 8, 'dgrey', 0.3, 0.45)
  ] },
  { cat: 'Stands', name: 'Tablet stand', code: [
    B('base', 110, 110, 10, 0, 0, 0, 'silver', 0.6, 0.35),
    B('back', 110, 10, 110, 0, 42, 10, 'silver', 0.6, 0.35, '-20,0,0'),
    B('lip', 110, 16, 8, 0, -40, 10, 'silver', 0.6, 0.35),
    CY('foot_1', 10, 4, -44, -44, -4, 'black', 0.1, 0.7),
    CY('foot_2', 10, 4, 44, -44, -4, 'black', 0.1, 0.7)
  ] },
  { cat: 'Stands', name: 'Pen holder', code: [
    CY('_o', 26, 74, 0, 0, 0, 'teal', 0.2, 0.45),
    CY('_i', 23, 72, 0, 0, 4, 'teal', 0.2, 0.45),
    CUT('holder', '_o', '_i', 'teal', 0.2, 0.45)
  ] },
  { cat: 'Stands', name: 'Headphone stand', code: [
    CY('base', 40, 8, 0, 0, 0, 'dgrey', 0.5, 0.4),
    CY('pole', 5, 140, 0, 0, 8, 'silver', 0.9, 0.25),
    TOR('hook', 22, 5, 0, 0, 152, 'y', 'dgrey', 0.5, 0.4)
  ] },
  { cat: 'Stands', name: 'Book stand', code: [
    B('base', 120, 90, 6, 0, 0, 0, 'wood', 0.1, 0.6),
    B('back', 120, 6, 96, 0, 36, 6, 'wood', 0.1, 0.6, '-22,0,0'),
    B('lip', 120, 12, 8, 0, -40, 6, 'wood', 0.1, 0.6)
  ] },
  { cat: 'Stands', name: 'Cup holder', code: [
    CY('base', 30, 6, 0, 0, 0, 'dgrey', 0.4, 0.45),
    PIPE('ring', 26, 22, 30, 0, 0, 24, 'dgrey', 0.4, 0.45),
    CY('post', 3, 24, 0, 0, 6, 'dgrey', 0.4, 0.45)
  ] },
  { cat: 'Tags', name: 'Keychain tag', code: [
    B('tag', 40, 64, 4, 0, 0, 0, 'orange', 0.2, 0.45),
    P('_hole', 'cyl(4, 10, at=(0, -22, -1))'),
    CUT('tag_grip', 'tag', '_hole', 'orange', 0.2, 0.45),
    TOR('ring', 10, 2.5, 0, -32, 2, 'z', 'silver', 0.9, 0.2)
  ] },
  { cat: 'Tags', name: 'Luggage tag', code: [
    B('tag', 50, 84, 3, 0, 0, 0, 'red', 0.2, 0.45),
    P('_hole', 'cyl(4, 10, at=(0, -30, -1))'),
    CUT('tag_grip', 'tag', '_hole', 'red', 0.2, 0.45),
    TOR('strap', 12, 2, 0, -42, 1.5, 'z', 'black', 0.1, 0.6)
  ] },
  { cat: 'Tags', name: 'Cable label', code: [
    PIPE('ring', 12, 9, 8, 0, 0, 0, 'yellow', 0.1, 0.5),
    B('flag', 22, 14, 2, 14, 0, 3, 'yellow', 0.1, 0.5)
  ] },
  { cat: 'Tags', name: 'Pet tag', code: [
    TOR('body', 18, 6, 0, 0, 22, 'z', 'gold', 0.9, 0.2),
    CY('ring', 6, 3, 0, 0, 38, 'silver', 0.9, 0.2),
    TXT('name', 'RAJ', 8, 2, -9, 0, 22, 'gold', 0.9, 0.2)
  ] },
  { cat: 'Tags', name: 'Bottle opener', code: [
    B('body', 30, 90, 5, 0, 0, 0, 'silver', 0.9, 0.25),
    P('_slot', 'box(10, 26, 12, at=(0, 34, 0))'),
    CUT('opener', 'body', '_slot', 'silver', 0.9, 0.25),
    TOR('ring', 10, 2.5, 0, -46, 2.5, 'z', 'silver', 0.9, 0.2)
  ] },
  { cat: 'Tags', name: 'Nameplate', code: [
    B('plate', 100, 32, 6, 0, 0, 0, 'gold', 0.9, 0.25),
    TXT('text', 'RAJ', 18, 3, -18, 0, 6, 'gold', 0.9, 0.25)
  ] },
  { cat: 'Phone accessories', name: 'Phone case', code: [
    B('_o', 76, 152, 10, 0, 0, 0, 'navy', 0.2, 0.5),
    B('_i', 70, 146, 9, 0, 0, 1.5, 'navy', 0.2, 0.5),
    CUT('shell', '_o', '_i', 'navy', 0.2, 0.5),
    P('_cam', 'cyl(13, 14, at=(26, -56, 6))'),
    CUT('case', 'shell', '_cam', 'navy', 0.2, 0.5)
  ] },
  { cat: 'Phone accessories', name: 'Tripod mount', code: [
    B('clamp', 60, 40, 10, 0, 0, 0, 'black', 0.2, 0.5),
    B('jaw_l', 8, 40, 40, -26, 0, 10, 'black', 0.2, 0.5),
    B('jaw_r', 8, 40, 40, 26, 0, 10, 'black', 0.2, 0.5),
    CY('screw', 4, 26, 34, 0, 6, 'silver', 0.9, 0.25),
    CY('socket', 10, 10, 0, 0, -10, 'silver', 0.9, 0.25)
  ] },
  { cat: 'Phone accessories', name: 'Cable clip', code: [
    B('base', 26, 22, 4, 0, 0, 0, 'dgrey', 0.3, 0.45),
    PIPE('clip', 11, 7.5, 10, 0, 0, 4, 'dgrey', 0.3, 0.45)
  ] },
  { cat: 'Phone accessories', name: 'Earbud case', code: [
    B('_o', 60, 46, 26, 0, 0, 0, 'white', 0.1, 0.4),
    B('_i', 54, 40, 24, 0, 0, 3, 'white', 0.1, 0.4),
    CUT('case', '_o', '_i', 'white', 0.1, 0.4),
    B('lid', 62, 48, 4, 0, 0, 26, 'white', 0.1, 0.4)
  ] },
  { cat: 'Phone accessories', name: 'Wireless charger', code: [
    CY('disc', 36, 8, 0, 0, 0, 'white', 0.1, 0.4),
    CY('rim', 38, 3, 0, 0, 8, 'dgrey', 0.3, 0.45),
    CX('cable', 3, 44, 34, 0, 4, 'black', 0.1, 0.6)
  ] },
  { cat: 'Phone accessories', name: 'Selfie stick', code: [
    CX('pole', 5, 160, 0, 0, 0, 'silver', 0.9, 0.25),
    B('handle', 26, 26, 56, -54, 0, -26, 'black', 0.2, 0.5),
    B('clamp', 12, 60, 16, 160, 0, -8, 'black', 0.2, 0.5),
    B('jaw', 12, 6, 26, 160, -30, -20, 'black', 0.2, 0.5)
  ] }
];
