import { CROPS } from './config.js';
import { ready } from './world.js';

const LEAF = ['#3a6240', '#528947', '#76ad4b', '#a4c753'];

export function createArt({ ctx, box, oval, poly, line, at }) {
  function leaf(x, y, size, angle, tint = 2) {
    at(x, y, size, () => {
      poly([[0, 0], [-13, -7], [-19, -21], [-4, -23], [7, -14], [7, -5]], LEAF[tint]);
      line([[0, 0], [-9, -13]], LEAF[Math.max(0, tint - 1)], 1.6);
    }, angle);
  }

  function sparkle(x, y, size, color) {
    poly([[x, y-size], [x+size/4, y-size/4], [x+size, y], [x+size/4, y+size/4],
      [x, y+size], [x-size/4, y+size/4], [x-size, y], [x-size/4, y-size/4]], color);
  }

  function sun(x, y, scale, color = '#f5ce70') {
    at(x, y, scale, () => {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        line([[Math.cos(a)*15, Math.sin(a)*15], [Math.cos(a)*20, Math.sin(a)*20]], color, 3);
      }
      oval(0, 0, 10, 10, color);
      oval(-3, -4, 3, 2, '#fff3be');
    });
  }

  function drop(x, y, scale, color = '#65d5e6') {
    at(x, y, scale, () => {
      poly([[0,-12], [7,-1], [8,4], [4,9], [-4,9], [-8,4], [-7,-1]], color);
      oval(-2, 2, 2, 3, '#c9f4ed', .35);
    });
  }

  function produce(id, x, y, scale) {
    const { color, shade } = CROPS[id];
    at(x, y, scale, () => {
      if (id === 'carrot') {
        leaf(1, -10, .58, -.6, 1);
        leaf(3, -10, .68, .7);
        poly([[-13,-10], [-1,-15], [13,-8], [8,3], [-5,17], [-12,20], [-15,6]], shade);
        poly([[-12,-9], [0,-13], [10,-7], [3,7], [-12,18], [-13,5]], color);
        line([[-11,-3], [-5,0]], shade, 2);
        line([[2,3], [-2,7]], shade, 2);
      } else if (id === 'berry') {
        poly([[-15,-6], [-11,-13], [8,-14], [16,-7], [13,4], [3,16], [-4,15], [-14,5]], shade);
        poly([[-14,-7], [-10,-11], [7,-12], [13,-6], [10,4], [2,12], [-5,12], [-12,4]], color);
        poly([[-12,-11], [-4,-15], [0,-20], [3,-14], [12,-14], [7,-8], [-2,-10], [-8,-7]], LEAF[2]);
        for (const [sx, sy] of [[-7,-3], [2,-5], [7,1], [-5,5], [2,7]]) oval(sx, sy, 1.3, 2, '#ffe49c', -.3);
      } else if (id === 'pea') {
        poly([[-18,-10], [-5,-13], [8,-6], [21,5], [17,12], [7,14], [-7,7], [-15,0]], shade);
        poly([[-17,-9], [-6,-11], [6,-5], [18,5], [11,10], [2,7], [-9,2]], color);
        for (const [px, py] of [[-9,-5], [0,0], [9,5]]) oval(px, py, 4, 4, '#cbeb7b');
        line([[-16,-9], [-20,-16]], LEAF[2], 2);
      } else if (id === 'kale') {
        poly([[0,17], [-10,12], [-12,6], [-20,3], [-17,-3], [-22,-10], [-14,-15],
          [-8,-14], [-5,-21], [4,-21], [8,-15], [16,-16], [22,-8], [15,-2],
          [18,4], [10,6], [9,12]], shade);
        poly([[0,14], [-9,8], [-7,4], [-16,-1], [-14,-8], [-18,-10], [-9,-12],
          [-3,-10], [-2,-17], [5,-16], [7,-10], [15,-12], [17,-7], [11,1], [12,5], [5,10]], color);
        line([[0,16], [0,2], [4,-12]], '#c7dea5', 2.4);
        line([[-10,-5], [0,2], [10,-4]], '#c7dea5', 1.8);
      } else if (id === 'leek') {
        poly([[-6,17], [-8,6], [-8,-7], [-18,-19], [-12,-23], [0,-11], [8,-25], [14,-25],
          [9,-9], [18,-17], [24,-15], [10,1], [6,13], [0,18]], shade);
        poly([[-6,14], [-7,3], [4,1], [8,5], [5,13], [0,17]], color);
        line([[0,8],[3,-4],[12,-19]], '#aec982', 2.5);
      } else {
        const broad = id === 'pumpkin' || id === 'melon';
        const radius = broad ? 20 : 15;
        oval(0, 2, radius, 14, shade);
        oval(-2, 0, radius - 2, 12, color);
        if (broad) {
          const stripe = id === 'melon' ? '#51804d' : '#e47e31';
          line([[-9,-8], [-12,0], [-11,7]], stripe, 2);
          line([[8,-8], [11,0], [9,7]], stripe, 2);
        }
        oval(-6, -5, 4, 2, '#fff0a8', -.45);
        line([[1,-10], [3,-17], [7,-18]], LEAF[0], 3);
        leaf(2, -10, .43, 1, 2);
        if (id === 'turnip') line([[2,14], [-2,18], [-1,20]], shade);
      }
    });
  }

  function crop(plot, x, y, scale) {
    const ripe = ready(plot);
    const age = plot.age;
    at(x, y, scale, () => {
      oval(0, 4, ripe ? 29 : 19 + age * 2, 6, '#4b2b22');
      const tall = age === 0 ? 16 : 27 + age * 2;
      line([[0,6], [1,-7], [-2,-tall]], LEAF[0], 7);
      line([[0,3], [1,-8], [-2,-tall]], LEAF[2], 3);
      leaf(0, -8, age ? .85 : .55, -.27, 1);
      leaf(0, -11, age ? .97 : .57, 1.4);
      if (age) {
        leaf(-3, -tall + 6, .87, -.4);
        leaf(-2, -tall, .82, .68, 3);
      }
      if (ripe) {
        produce(plot.crop, -17, -19, .88);
        produce(plot.crop, 14, -8, 1.07);
      } else if (age > 1) {
        produce(plot.crop, 11, -11, .55);
      }
    });
  }

  function wateringCan(x, y, scale, hand = false, angle = 0) {
    at(x, y, scale, () => {
      if (hand) {
        poly([[21,4], [41,1], [53,12], [72,17], [65,30], [45,26], [33,20], [20,18]], '#cb7149');
        poly([[23,4], [42,2], [49,10], [45,15], [39,12], [32,15], [24,14]], '#ffca87');
        poly([[55,13], [72,17], [65,30], [50,27]], '#eea24f');
      }
      ctx.save();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#197c88';
      ctx.beginPath();
      ctx.arc(18, 2, 15, -1.65, 1.54);
      ctx.stroke();
      ctx.restore();
      poly([[-17,5], [-44,-9], [-44,-17], [-11,-6], [-8,11]], '#217688');
      poly([[-17,0], [-45,-13], [-42,-18], [-11,-7]], '#58cbd2');
      oval(-44, -15, 4, 8, '#14828b', .15);
      box(-20,-11,43,30,9,'#187689');
      box(-19,-13,40,26,8,'#43b9bc');
      box(-13,-11,26,19,5,'#6cdbcf');
      oval(1,-12,14,4,'#176b76');
      line([[-11,3],[-11,8]], '#b8eee0', 3.5);
      if (hand) {
        box(27,0,13,7,3,'#ffcf91');
        box(30,7,10,5,2,'#f3a66e');
      }
    }, angle);
  }

  function trouble(type, x, y) {
    at(x, y, 1, () => {
      oval(0, 0, 14, 14, '#301f22');
      if (type === 'weed') {
        leaf(0, 7, .48, -.32);
        leaf(0, 7, .53, .95, 3);
      } else {
        for (const dx of [-1, 1]) line([[dx*4,-1],[dx*9,-5],[dx*10,-7]], '#e97b6a');
        oval(0, 1, 7, 8, '#e96b58');
        oval(0, -6, 4, 4, '#f1b886');
        line([[0,-2],[0,7]], '#7a3e45');
        oval(-3, 1, 1.1, 1.1, '#522c34');
        oval(3, 4, 1.1, 1.1, '#522c34');
      }
    });
  }

  function flower(x, y, size, color) {
    at(x, y, size, () => {
      line([[0,8], [0,-3]], '#59804f', 2);
      for (const [dx,dy] of [[-3,0],[0,-3],[3,0],[0,3]]) oval(dx,dy,2.8,2.8,color);
      oval(0,0,1.8,1.8,'#f0ad60');
    });
  }

  return { sparkle, sun, drop, produce, crop, wateringCan, trouble, flower };
}
