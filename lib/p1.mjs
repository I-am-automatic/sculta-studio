import { B, CY, CX, CYY, SP, TOR, CONE, PIPE, GEAR, REV, TXT, ADD, CUT, MIR, P } from './common.mjs';

export const P1 = [
  { cat: 'Vehicles', name: 'Cycle', code: [
    TOR('wheel_f', 12, 1.6, 0, -22, 12, 'x', 'rubber', 0.1, 0.7),
    TOR('wheel_b', 12, 1.6, 0, 22, 12, 'x', 'rubber', 0.1, 0.7),
    B('frame', 3, 40, 3, 0, 0, 15, 'red', 0.6, 0.35),
    B('fork', 3, 3, 14, 0, -22, 16, 'red', 0.6, 0.35),
    B('handlebar', 18, 3, 3, 0, -22, 28, 'chrome', 0.9, 0.25),
    CY('seat_post', 1.4, 8, 0, 10, 18, 'chrome', 0.9, 0.25),
    B('seat', 7, 13, 3, 0, 10, 26, 'black', 0.1, 0.7),
    CYY('crank', 1.6, 16, 0, -8, 8, 'dgrey', 0.8, 0.3)
  ] },
  { cat: 'Vehicles', name: 'Car', code: [
    B('body', 60, 110, 20, 0, 0, 10, 'blue', 0.4, 0.35),
    B('cabin', 50, 55, 18, 0, -4, 30, 'sky', 0.1, 0.25),
    B('bumper_f', 58, 6, 8, 0, -55, 8, 'dgrey', 0.3, 0.5),
    CX('wheel_fl', 10, 7, -33, -35, 10, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_bl', 10, 7, -33, 35, 10, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Bus', code: [
    B('body', 70, 180, 50, 0, 0, 15, 'yellow', 0.3, 0.4),
    B('windows', 72, 150, 14, 0, -4, 40, 'glass', 0.1, 0.2),
    B('roof', 66, 170, 4, 0, 0, 65, 'white', 0.2, 0.5),
    CX('wheel_fl', 11, 8, -36, -60, 11, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_bl', 11, 8, -36, 55, 11, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Truck', code: [
    B('cab', 60, 50, 45, 0, -60, 12, 'red', 0.3, 0.4),
    B('windshield', 54, 4, 20, 0, -84, 32, 'glass', 0.1, 0.2),
    B('cargo', 64, 80, 55, 0, 15, 12, 'white', 0.2, 0.45),
    CX('wheel_fl', 11, 9, -34, -62, 11, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_bl', 11, 9, -34, 30, 11, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Ship', code: [
    B('hull', 50, 140, 20, 0, 0, 5, 'navy', 0.3, 0.45),
    B('deck', 44, 120, 6, 0, 0, 25, 'cream', 0.1, 0.6),
    B('cabin', 34, 34, 24, 0, -32, 31, 'white', 0.2, 0.45),
    CY('funnel', 6, 14, 0, -32, 55, 'red', 0.3, 0.4),
    CY('mast', 1.4, 26, 0, 40, 31, 'silver', 0.9, 0.3)
  ] },
  { cat: 'Vehicles', name: 'Rocket', code: [
    CY('body', 14, 60, 0, 0, 15, 'white', 0.3, 0.4),
    CONE('nose', 14, 0, 25, 0, 0, 75, 'red', 0.3, 0.4),
    B('fin_l', 3, 16, 16, 13, 0, 15, 'red', 0.3, 0.4),
    MIR('fin_r', 'fin_l', 'x', 'red', 0.3, 0.4),
    B('fin_b', 16, 3, 16, 0, -13, 15, 'red', 0.3, 0.4),
    SP('window', 6, 0, -11, 55, 'sky', 0.1, 0.2)
  ] },
  { cat: 'Vehicles', name: 'Aeroplane', code: [
    CYY('fuselage', 10, 110, 0, -55, 18, 'white', 0.3, 0.35),
    SP('nose', 10, 0, -58, 18, 'white', 0.3, 0.35),
    B('wing', 130, 22, 4, 0, 0, 14, 'silver', 0.7, 0.3),
    B('tailplane', 50, 14, 3, 0, 46, 18, 'silver', 0.7, 0.3),
    B('tail_fin', 4, 18, 18, 0, 46, 18, 'red', 0.3, 0.4),
    CYY('engine_l', 6, 16, -24, -10, 12, 'dgrey', 0.6, 0.35),
    CYY('engine_r', 6, 16, 24, -10, 12, 'dgrey', 0.6, 0.35)
  ] },
  { cat: 'Vehicles', name: 'Train engine', code: [
    B('body', 40, 80, 40, 0, 0, 12, 'navy', 0.4, 0.4),
    B('cab', 38, 28, 30, 0, 28, 52, 'navy', 0.4, 0.4),
    CY('chimney', 5, 16, 0, -26, 52, 'black', 0.3, 0.6),
    CX('wheel_1', 9, 6, -23, -24, 9, 'rubber', 0.1, 0.7),
    MIR('wheel_2', 'wheel_1', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_3', 9, 6, -23, 0, 9, 'rubber', 0.1, 0.7),
    MIR('wheel_4', 'wheel_3', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_5', 9, 6, -23, 24, 9, 'rubber', 0.1, 0.7),
    MIR('wheel_6', 'wheel_5', 'x', 'rubber', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Motorcycle', code: [
    TOR('wheel_f', 10, 1.8, 0, -28, 10, 'x', 'rubber', 0.1, 0.7),
    TOR('wheel_b', 10, 1.8, 0, 28, 10, 'x', 'rubber', 0.1, 0.7),
    B('body', 12, 46, 14, 0, 0, 14, 'red', 0.5, 0.35),
    B('seat', 10, 22, 5, 0, 6, 28, 'black', 0.1, 0.7),
    B('fork', 3, 3, 14, 0, -28, 14, 'chrome', 0.9, 0.25),
    B('handlebar', 22, 3, 3, 0, -28, 28, 'chrome', 0.9, 0.25),
    CYY('exhaust', 2.4, 30, 7, 0, 8, 'chrome', 0.9, 0.25)
  ] },
  { cat: 'Vehicles', name: 'Auto rickshaw', code: [
    B('body', 50, 80, 40, 0, 0, 14, 'green', 0.3, 0.4),
    B('roof', 54, 72, 6, 0, 0, 58, 'black', 0.2, 0.6),
    B('windshield', 44, 4, 22, 0, -40, 34, 'glass', 0.1, 0.2),
    CX('wheel_f', 8, 6, -3, -42, 8, 'rubber', 0.1, 0.7),
    CX('wheel_bl', 9, 7, -28, 24, 9, 'rubber', 0.1, 0.7),
    MIR('wheel_br', 'wheel_bl', 'x', 'rubber', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Helicopter', code: [
    SP('body', 20, 0, 0, 30, 'blue', 0.4, 0.35),
    B('tail', 8, 50, 8, 0, 16, 30, 'blue', 0.4, 0.35),
    B('rotor', 140, 6, 2, 0, 0, 52, 'dgrey', 0.6, 0.4),
    CY('mast', 3, 8, 0, 0, 46, 'dgrey', 0.8, 0.3),
    B('skid_l', 6, 50, 4, -14, 0, 0, 'dgrey', 0.7, 0.35),
    MIR('skid_r', 'skid_l', 'x', 'dgrey', 0.7, 0.35),
    B('window', 16, 4, 12, 0, -16, 26, 'glass', 0.1, 0.2)
  ] },
  { cat: 'Vehicles', name: 'Sailboat', code: [
    B('hull', 40, 110, 18, 0, 0, 0, 'white', 0.2, 0.4),
    B('keel', 8, 90, 8, 0, 0, -8, 'navy', 0.3, 0.5),
    CY('mast', 2, 80, 0, 6, 18, 'silver', 0.9, 0.3),
    B('sail', 2, 60, 62, 0, 14, 24, 'cream', 0.1, 0.7),
    B('boom', 2, 40, 2, 0, 14, 20, 'silver', 0.9, 0.3)
  ] },
  { cat: 'Vehicles', name: 'Tractor', code: [
    B('body', 50, 70, 30, 0, 0, 14, 'red', 0.4, 0.4),
    CX('wheel_rl', 18, 12, -31, 12, 18, 'rubber', 0.1, 0.7),
    MIR('wheel_rr', 'wheel_rl', 'x', 'rubber', 0.1, 0.7),
    CX('wheel_fl', 10, 8, -29, -28, 10, 'rubber', 0.1, 0.7),
    MIR('wheel_fr', 'wheel_fl', 'x', 'rubber', 0.1, 0.7),
    CY('chimney', 2.6, 16, 0, -20, 44, 'dgrey', 0.8, 0.3),
    B('seat', 16, 16, 6, 0, 20, 44, 'black', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Scooter', code: [
    B('deck', 16, 50, 6, 0, 0, 6, 'teal', 0.3, 0.4),
    B('column', 6, 6, 40, 0, -22, 10, 'teal', 0.3, 0.4),
    B('handlebar', 24, 4, 4, 0, -22, 50, 'dgrey', 0.7, 0.35),
    TOR('wheel_f', 10, 2.4, 0, -24, 10, 'x', 'rubber', 0.1, 0.7),
    TOR('wheel_b', 10, 2.4, 0, 24, 10, 'x', 'rubber', 0.1, 0.7),
    B('seat', 12, 20, 6, 0, 14, 26, 'black', 0.1, 0.7)
  ] },
  { cat: 'Vehicles', name: 'Rowboat', code: [
    B('hull', 50, 110, 20, 0, 0, 0, 'wood', 0.1, 0.6),
    B('seat_1', 44, 10, 4, 0, -20, 16, 'lwood', 0.1, 0.6),
    B('seat_2', 44, 10, 4, 0, 20, 16, 'lwood', 0.1, 0.6),
    CYY('oar_l', 2, 70, -26, -35, 12, 'lwood', 0.1, 0.6),
    CYY('oar_r', 2, 70, 26, -35, 12, 'lwood', 0.1, 0.6)
  ] },
  { cat: 'Space', name: 'Satellite', code: [
    B('body', 30, 30, 30, 0, 0, 0, 'silver', 0.8, 0.3),
    B('panel_l', 50, 24, 3, -46, 0, 13, 'navy', 0.6, 0.3),
    MIR('panel_r', 'panel_l', 'x', 'navy', 0.6, 0.3),
    CONE('dish', 12, 4, 8, 0, 0, 30, 'white', 0.2, 0.4),
    CY('antenna', 1, 14, 0, 0, 38, 'chrome', 0.9, 0.2)
  ] },
  { cat: 'Space', name: 'Lunar lander', code: [
    CY('base', 18, 10, 0, 0, 0, 'silver', 0.8, 0.3),
    SP('capsule', 12, 0, 0, 20, 'white', 0.3, 0.4),
    B('leg_l', 3, 3, 22, -16, 0, -14, 'dgrey', 0.7, 0.35),
    MIR('leg_r', 'leg_l', 'x', 'dgrey', 0.7, 0.35),
    B('leg_b', 3, 3, 22, 0, -16, -14, 'dgrey', 0.7, 0.35),
    CY('nozzle', 6, 8, 0, 0, -22, 'dgrey', 0.8, 0.3)
  ] },
  { cat: 'Space', name: 'Space shuttle', code: [
    CYY('fuselage', 12, 90, 0, -45, 20, 'white', 0.3, 0.35),
    SP('nose', 12, 0, -48, 20, 'white', 0.3, 0.35),
    B('wing', 90, 30, 4, 0, 0, 8, 'white', 0.3, 0.35),
    B('fin', 4, 20, 24, 0, 40, 20, 'white', 0.3, 0.35),
    CY('engine_1', 4, 10, -6, 45, 14, 'dgrey', 0.8, 0.3),
    CY('engine_2', 4, 10, 6, 45, 14, 'dgrey', 0.8, 0.3)
  ] },
  { cat: 'Space', name: 'Astronaut helmet', code: [
    SP('shell', 22, 0, 0, 22, 'white', 0.3, 0.4),
    TOR('visor_rim', 15, 3, 0, -6, 24, 'y', 'silver', 0.9, 0.2),
    SP('visor', 13, 0, -9, 24, 'glass', 0.1, 0.1),
    CY('neck', 14, 6, 0, 0, -2, 'grey', 0.4, 0.4)
  ] },
  { cat: 'Space', name: 'Planet with ring', code: [
    SP('planet', 22, 0, 0, 22, 'orange', 0.2, 0.5),
    TOR('ring', 34, 4, 0, 0, 22, 'z', 'cream', 0.3, 0.5),
    SP('moon', 5, 40, 0, 34, 'grey', 0.2, 0.5)
  ] },
  { cat: 'Space', name: 'Telescope', code: [
    CX('tube', 9, 60, -30, 0, 46, 'navy', 0.5, 0.35),
    CX('eyepiece', 4, 14, -44, 0, 46, 'dgrey', 0.7, 0.35),
    B('leg_1', 3, 3, 46, -8, -12, 0, 'wood', 0.1, 0.6, '0,0,12'),
    B('leg_2', 3, 3, 46, 8, -12, 0, 'wood', 0.1, 0.6, '0,0,-12'),
    B('leg_3', 3, 3, 46, 0, 14, 0, 'wood', 0.1, 0.6, '-14,0,0')
  ] },
  { cat: 'Space', name: 'Space station', code: [
    CY('hub', 10, 30, 0, 0, 0, 'silver', 0.8, 0.3),
    B('panel_l', 70, 20, 3, -75, 0, 14, 'navy', 0.6, 0.3),
    MIR('panel_r', 'panel_l', 'x', 'navy', 0.6, 0.3),
    TOR('ring', 26, 3, 0, 0, 16, 'z', 'silver', 0.9, 0.2),
    SP('dome', 8, 0, 0, 34, 'white', 0.3, 0.4)
  ] },
  { cat: 'Space', name: 'Moon base', code: [
    CY('pad', 24, 6, 0, 0, 0, 'grey', 0.3, 0.6),
    SP('dome', 20, 0, 0, 6, 'white', 0.3, 0.4),
    CYY('tunnel', 6, 40, 0, 10, 12, 'silver', 0.7, 0.3),
    CY('module', 10, 18, 0, 48, 6, 'silver', 0.7, 0.3)
  ] },
  { cat: 'Space', name: 'Alien', code: [
    CONE('body', 10, 14, 26, 0, 0, 0, 'green', 0.2, 0.5),
    SP('head', 12, 0, 0, 30, 'green', 0.2, 0.5),
    SP('eye_l', 4, -5, -9, 33, 'black', 0.4, 0.3),
    SP('eye_r', 4, 5, -9, 33, 'black', 0.4, 0.3),
    CY('leg_l', 3, 10, -5, 0, -10, 'green', 0.2, 0.5),
    CY('leg_r', 3, 10, 5, 0, -10, 'green', 0.2, 0.5)
  ] },
  { cat: 'Space', name: 'Launch pad', code: [
    B('pad', 90, 90, 8, 0, 0, 0, 'dgrey', 0.3, 0.6),
    B('tower', 10, 10, 70, -32, 0, 8, 'orange', 0.4, 0.4),
    CX('arm', 3, 30, -32, 0, 62, 'orange', 0.4, 0.4),
    CY('tank', 8, 20, 30, 30, 8, 'white', 0.3, 0.4)
  ] }
];
