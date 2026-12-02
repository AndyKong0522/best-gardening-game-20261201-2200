import { varieties } from './almanac.js';

const STEM = '#3e6740';
const SHOOT = '#79ad4c';
const TIP = '#b5d063';
const TAU = Math.PI * 2;
const EFFECT_DURATION = 640;
const BED_CUES = new Set(['water', 'sow', 'clear', 'harvest']);

export function gardenIllustration(ink) {
  const { pen } = ink;

  function leaf(x, y, angle, scale, tone = SHOOT) {
    ink.stamp(x, y, scale, () => {
      pen.beginPath();
      pen.moveTo(0, 2);
      pen.quadraticCurveTo(-16, -4, -16, -22);
      pen.quadraticCurveTo(8, -21, 5, -5);
      pen.closePath();
      pen.fillStyle = tone;
      pen.fill();
      ink.line(STEM, 1.4, [[-1, 0], [-6, -8], [-10, -15]]);
    }, angle);
  }

  function glint(x, y, radius, tone) {
    const points = Array.from({ length: 8 }, (_, i) => {
      const a = i * TAU / 8;
      const length = radius * (i % 2 ? 0.31 : 1);
      return [x + Math.cos(a) * length, y + Math.sin(a) * length];
    });
    ink.polygon(tone, points);
  }

  function sun(x, y, scale, tone = '#f5ce70') {
    ink.stamp(x, y, scale, () => {
      for (let i = 0; i < 8; i += 1) {
        const angle = TAU * i / 8;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        ink.line(tone, 3.2, [[dx * 15, dy * 15], [dx * 20, dy * 20]]);
      }
      ink.oval(0, 0, 10.5, 10.5, tone);
      ink.oval(-3, -4, 3.4, 2.1, '#fff3be', -0.45);
    });
  }

  function droplet(x, y, scale, tone = '#65d5e6') {
    ink.stamp(x, y, scale, () => {
      pen.beginPath();
      pen.moveTo(0, -12);
      pen.bezierCurveTo(3, -6, 8, -2, 8, 3);
      pen.bezierCurveTo(8, 12, -8, 12, -8, 3);
      pen.bezierCurveTo(-8, -2, -3, -6, 0, -12);
      pen.closePath();
      pen.fillStyle = tone;
      pen.fill();
      ink.oval(-2.6, 2.4, 1.6, 2.7, '#c9f4ed', 0.27);
    });
  }

  function flower(x, y, scale, petal) {
    ink.stamp(x, y, scale, () => {
      ink.line('#61854d', 1.8, [[-2, 8], [0, 3], [0, 0]]);
      for (let i = 0; i < 5; i += 1) {
        const angle = i * TAU / 5;
        ink.oval(Math.cos(angle) * 3.6, Math.sin(angle) * 3.6, 2.8, 2.4, petal, angle);
      }
      ink.oval(0, 0, 2, 2, '#efac54');
    });
  }

  function carrot(color, shadow) {
    leaf(0, -9, -0.2, 0.66);
    leaf(3, -9, 0.95, 0.61, TIP);
    ink.polygon(shadow, [[-13, -9], [-6, -14], [8, -13], [14, -6], [-10, 21], [-15, 10]]);
    ink.polygon(color, [[-11, -8], [-4, -12], [7, -11], [11, -6], [-9, 17], [-12, 9]]);
    ink.line(shadow, 1.8, [[-10, -2], [-4, 1]]);
    ink.line(shadow, 1.5, [[3, 1], [-3, 6]]);
  }

  function strawberry(color, shadow) {
    pen.beginPath();
    pen.moveTo(0, 16);
    pen.bezierCurveTo(-9, 14, -19, 2, -16, -8);
    pen.bezierCurveTo(-13, -16, 13, -17, 16, -7);
    pen.bezierCurveTo(18, 1, 8, 14, 0, 16);
    pen.closePath();
    pen.fillStyle = shadow;
    pen.fill();
    ink.oval(-3, -2, 11, 13, color, -0.62);
    ink.polygon(SHOOT, [[-13, -12], [-4, -14], [0, -19], [3, -14], [12, -13],
      [6, -8], [0, -11], [-8, -8]]);
    for (const [x, y] of [[-8, -3], [0, -5], [6, 0], [-5, 5], [1, 8]]) {
      ink.oval(x, y, 1.2, 1.8, '#ffe7aa', 0.26);
    }
  }

  function pea(color, shadow) {
    ink.stamp(0, 0, 1, () => {
      ink.line(STEM, 2.1, [[-15, -1], [-21, -5], [-22, -9]]);
      pen.beginPath();
      pen.moveTo(-19, -2);
      pen.quadraticCurveTo(-6, -14, 20, -3);
      pen.quadraticCurveTo(10, 18, -15, 5);
      pen.closePath();
      pen.fillStyle = shadow;
      pen.fill();
      ink.oval(-1, -1, 17, 6, color);
      for (const x of [-10, 0, 10]) ink.oval(x, -1, 3.8, 3.6, '#cde980');
    }, 0.46);
  }

  function kale(color, shadow) {
    const frill = Array.from({ length: 22 }, (_, i) => {
      const a = i * TAU / 22;
      const scale = i % 2 ? 0.75 : 1;
      return [Math.cos(a) * 21 * scale, -3 + Math.sin(a) * 20 * scale];
    });
    ink.polygon(shadow, frill);
    ink.stamp(-1, -2, 0.81, () => ink.polygon(color, frill), -0.08);
    ink.line('#c6dfa5', 2.1, [[-2, 17], [0, 3], [3, -13]]);
    ink.line('#c6dfa5', 1.5, [[-11, -7], [0, 1], [10, -6]]);
  }

  function leek(color, shadow) {
    ink.polygon(shadow, [[-6, 17], [-9, 5], [-8, -4], [-20, -19], [-14, -23],
      [-1, -11], [6, -24], [14, -25], [10, -10], [21, -19], [24, -15], [7, 6],
      [4, 15], [-1, 19]]);
    ink.oval(-1, 9, 6.2, 10, color, 0.27);
    ink.line('#b1ca81', 2, [[-1, 8], [2, -5], [9, -20]]);
  }

  function roundFruit(id, color, shadow) {
    const broad = id === 'melon' || id === 'pumpkin';
    const radius = broad ? 21 : 15;
    ink.oval(0, 2, radius, 13, shadow);
    ink.oval(-1.5, 0, radius - 1.5, 11.8, color);
    if (broad) {
      const seam = id === 'melon' ? '#578346' : '#ea8933';
      ink.oval(0, 1, 10, 12, seam);
      ink.oval(0, 0, 7.5, 11.5, color);
    }
    ink.oval(-6, -5, 4, 2, '#fff0b4', -0.39);
    ink.line(STEM, 2.6, [[0, -10], [2, -16], [6, -18]]);
    leaf(1, -10, 1.15, 0.45);
    if (id === 'turnip') ink.line(shadow, 1.6, [[2, 13], [-2, 17], [-2, 20]]);
  }

  const signatures = { carrot, strawberry, pea, kale, leek };

  function produce(id, x, y, scale) {
    const { color, shadow } = varieties[id];
    ink.stamp(x, y, scale, () => {
      const signature = signatures[id];
      if (signature) signature(color, shadow);
      else roundFruit(id, color, shadow);
    });
  }

  function plant(bed, ripe, x, y) {
    ink.stamp(x, y, 1.12, () => {
      const age = bed.age;
      const height = age === 0 ? 16 : 26 + age * 2.5;
      ink.oval(1, 4, ripe ? 30 : 18 + age * 2, 6, '#4c2d25');
      const stalk = [[0, 4], [2, -8], [-2, -height]];
      ink.line(STEM, 7, stalk);
      ink.line('#91b85b', 2.7, stalk);
      leaf(0, -8, -0.3, age ? 0.91 : 0.52, '#5e9548');
      leaf(1, -10, 1.52, age ? 0.92 : 0.61);
      if (age) {
        leaf(-1, -height + 7, -0.49, 0.92);
        leaf(-2, -height + 2, 0.89, 0.77, TIP);
      }
      if (ripe) {
        produce(bed.plant, -18, -18, 0.92);
        produce(bed.plant, 15, -9, 1.08);
      } else if (age >= 2) {
        produce(bed.plant, 12, -12, 0.54);
      }
    });
  }

  function can(x, y, scale, tilt = 0) {
    ink.stamp(x, y, scale, () => {
      ink.polygon('#c3704c', [[18, 5], [37, -1], [55, 10], [74, 16], [66, 31], [47, 27], [29, 18], [18, 19]]);
      ink.polygon('#ffca8d', [[21, 5], [36, 1], [47, 7], [43, 14], [35, 12], [28, 17], [23, 14]]);
      ink.polygon('#eca050', [[54, 11], [74, 16], [66, 31], [48, 27]]);
      pen.beginPath();
      pen.arc(16, 2, 16, -1.46, 1.43);
      ink.stroke('#247d85', 6);
      ink.polygon('#328d92', [[-15, 9], [-42, -2], [-46, -12], [-38, -13], [-10, -1]]);
      ink.oval(-44, -9, 4.5, 8, '#5ec1c3', -0.44);
      ink.box(-22, -13, 45, 34, '#217884', 9);
      ink.box(-20, -15, 41, 32, '#4bb7bd', 9);
      ink.oval(0, -14, 15, 4.2, '#83dbd6');
      ink.oval(0, -14, 10.5, 2.1, '#326f76');
      ink.line('#93e0d7', 2.1, [[-15, -7], [-14, 8]]);
      glint(8, 1, 6, '#c5ebe0');
    }, tilt);
  }

  function trouble(problem, x, y) {
    ink.oval(x, y, 14, 14, '#36262a');
    if (problem === 'weed') {
      leaf(x, y + 7, -0.31, 0.55);
      leaf(x + 1, y + 7, 1.06, 0.59, TIP);
      return;
    }
    for (const side of [-1, 1]) {
      ink.line('#eb8f74', 1.7, [[x + side * 3, y], [x + side * 9, y - 4], [x + side * 10, y - 7]]);
    }
    ink.oval(x, y + 2, 7, 8, '#e96f5d');
    ink.oval(x, y - 5, 4, 4, '#f2b884');
    ink.line('#703e44', 1.4, [[x, y - 1], [x, y + 8]]);
    ink.oval(x - 3, y + 1, 1.3, 1.3, '#522c34');
    ink.oval(x + 3, y + 5, 1.3, 1.3, '#522c34');
  }

  function feedback(x, y, cue, elapsed) {
    if (elapsed >= EFFECT_DURATION || !BED_CUES.has(cue)) return;
    const progress = elapsed / EFFECT_DURATION;
    pen.save();
    pen.globalAlpha *= 1 - progress;
    for (let i = 0; i < 6; i += 1) {
      const dx = (i - 2.5) * (10 + progress * 12);
      const dy = (i % 2 ? -15 : 0) - progress * 23;
      if (cue === 'water') droplet(x + dx, y + dy + progress * 25, 0.64 + i % 2 * 0.2);
      else glint(x + dx, y + dy, 4 + i % 3 * 2, cue === 'sow' ? '#d3ed92' : '#ffe898');
    }
    pen.restore();
  }

  return { sun, droplet, flower, produce, plant, can, trouble, glint, feedback };
}
