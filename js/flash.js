// flash.js — the flash sheet. Six original traditional-style designs drawn in code,
// plus the "stencil to ink" renderer that makes each one look applied to skin.
//
// How a design is built, in the order it's painted (like a real tattoo):
//   layers      flat color fills
//   shades      black "whip shading": solid at one end, fading out into dots
//   ropes       twisted rope (the anchor)
//   outlines    heavy black line around every filled layer
//   lines       thinner black detail lines
//   dots        small solid dots (eyes, glints)
//   highlights  white dabs where light hits
//   text        lettering on a banner
// Every design lives in a 200 x 200 box.

const RED = '#c8201e', DEEP_RED = '#8e1210', YELLOW = '#e0a21c', GREEN = '#2f7a3a'; // classic flash palette
const BLUE = '#245a9c', STEEL = '#c9d1d8', BONE = '#efe2c2', CREAM = '#f1e3c3', BROWN = '#7a3f1d'; // and the rest

export const DESIGNS = {
  rose: {
    name: 'Rose',                                                                      // name on the sheet
    lineScale: 0.62,                                                                   // petal lines are heavier than other details
    layers: [
      { d: 'M70 134 C46 128 22 136 8 158 C32 166 56 158 76 142 Z', fill: GREEN },      // left leaf
      { d: 'M130 134 C154 128 178 136 192 158 C168 166 144 158 124 142 Z', fill: GREEN }, // right leaf
      { d: 'M100 38 C142 38 168 66 166 100 C164 136 134 156 100 156 C66 156 36 136 34 100 C32 66 58 38 100 38 Z', fill: RED }, // the bloom
    ],
    shades: [
      { d: 'M100 38 C142 38 168 66 166 100 C164 136 134 156 100 156 C66 156 36 136 34 100 C32 66 58 38 100 38 Z', from: [52, 146], to: [92, 110] }, // lower left of the bloom
      { d: 'M100 38 C142 38 168 66 166 100 C164 136 134 156 100 156 C66 156 36 136 34 100 C32 66 58 38 100 38 Z', from: [148, 140], to: [132, 120] }, // lower right fold
      { d: 'M70 134 C46 128 22 136 8 158 C32 166 56 158 76 142 Z', from: [74, 140], to: [36, 148] }, // leaf base
      { d: 'M130 134 C154 128 178 136 192 158 C168 166 144 158 124 142 Z', from: [126, 140], to: [164, 148] }, // other leaf base
    ],
    lines: [
      'M58 80 C70 58 130 58 142 80',                                                   // lip of the top petal
      'M100 70 C124 68 132 92 116 104 C100 114 80 104 84 88 C88 76 106 76 108 88 C110 96 100 100 96 94', // the spiral of petals at the center
      'M64 94 C68 72 92 62 110 64', 'M136 96 C136 114 118 126 98 124',                 // inner petals curling around it
      'M40 106 C52 126 70 136 88 136', 'M160 106 C148 126 130 136 112 136',            // side petals wrapping round
      'M64 142 C84 152 116 152 136 142',                                               // bottom petal lip
      'M50 70 C44 86 46 100 58 112', 'M150 70 C156 86 154 100 142 112',                // outer folds
      'M14 156 C34 150 54 144 72 138', 'M186 156 C166 150 146 144 128 138',            // leaf veins
    ],
    highlights: ['M64 54 C72 46 84 42 94 42', 'M120 70 C126 70 132 72 136 76', 'M112 124 C120 124 128 122 134 118'], // light on the petals
  },

  swallow: {
    name: 'Swallow',
    layers: [
      { d: 'M70 110 C58 118 44 128 26 150 C38 142 46 138 54 134 C48 146 44 156 42 168 C56 150 66 136 76 122 Z', fill: BLUE }, // forked tail
      { d: 'M96 98 C84 66 58 40 22 36 C30 46 34 52 40 56 C34 58 30 60 28 64 C38 66 44 68 48 72 C44 76 42 80 42 84 C56 84 66 88 74 96 C78 100 84 106 88 110 Z', fill: BLUE }, // back wing with feather tips
      { d: 'M68 112 C80 96 116 90 138 102 C132 122 102 132 72 122 C70 118 68 116 68 112 Z', fill: BLUE }, // body
      { d: 'M74 118 C88 126 114 126 134 106 C130 122 102 132 74 122 Z', fill: CREAM },  // pale belly
      { d: 'M110 92 C130 60 160 40 192 42 C186 50 182 56 176 58 C182 62 184 66 186 70 C176 70 168 72 164 76 C168 80 170 84 170 88 C156 88 144 92 134 100 C128 104 122 110 118 114 Z', fill: BLUE }, // front wing
      { d: 'M134 100 C140 88 158 88 164 98 C166 102 166 106 164 110 C156 118 142 118 136 110 Z', fill: BLUE }, // head
      { d: 'M146 112 C152 114 158 112 164 108 C162 116 152 120 144 118 Z', fill: RED }, // red throat
      { d: 'M164 98 L182 102 L164 108 Z', fill: YELLOW },                                 // beak
    ],
    shades: [
      { d: 'M96 98 C84 66 58 40 22 36 C30 46 34 52 40 56 C34 58 30 60 28 64 C38 66 44 68 48 72 C44 76 42 80 42 84 C56 84 66 88 74 96 C78 100 84 106 88 110 Z', from: [92, 106], to: [52, 62] }, // back wing root
      { d: 'M110 92 C130 60 160 40 192 42 C186 50 182 56 176 58 C182 62 184 66 186 70 C176 70 168 72 164 76 C168 80 170 84 170 88 C156 88 144 92 134 100 C128 104 122 110 118 114 Z', from: [116, 110], to: [160, 62] }, // front wing root
      { d: 'M70 110 C58 118 44 128 26 150 C38 142 46 138 54 134 C48 146 44 156 42 168 C56 150 66 136 76 122 Z', from: [74, 116], to: [40, 150] }, // tail root
      { d: 'M68 112 C80 96 116 90 138 102 C132 122 102 132 72 122 C70 118 68 116 68 112 Z', from: [104, 94], to: [104, 112] }, // back of the body
    ],
    lines: ['M60 60 C72 70 82 84 90 100', 'M150 58 C138 70 128 84 118 100', 'M40 56 C52 64 64 76 74 90', 'M176 58 C164 66 152 76 140 90'], // feather lines
    dots: [[152, 100, 3.2, '#111'], [150.8, 98.8, 1.1, '#fff']],                         // eye and its glint
    highlights: ['M108 104 C118 100 126 100 132 102', 'M140 94 C146 90 152 90 156 92'],    // shine on body and head
  },

  dagger: {
    name: 'Dagger',
    layers: [
      { d: 'M88 22 C88 12 112 12 112 22 C112 32 88 32 88 22 Z', fill: YELLOW },          // pommel
      { d: 'M93 32 L107 32 L108 64 L92 64 Z', fill: BROWN },                              // wrapped grip
      { d: 'M46 68 A6 6 0 1 0 58 68 A6 6 0 1 0 46 68 Z', fill: YELLOW },                  // left guard ball
      { d: 'M142 68 A6 6 0 1 0 154 68 A6 6 0 1 0 142 68 Z', fill: YELLOW },               // right guard ball
      { d: 'M56 68 C62 60 72 62 78 66 L122 66 C128 62 138 60 144 68 C138 76 128 78 122 74 L78 74 C72 78 62 76 56 68 Z', fill: YELLOW }, // the guard
      { d: 'M86 76 L114 76 L108 146 L100 184 L92 146 Z', fill: STEEL },                   // blade, tip down
      { d: 'M100 184 C104 189 104 194 100 196 C96 194 96 189 100 184 Z', fill: RED },     // a drop off the tip
      { d: 'M110 118 C112 124 112 130 109 132 C106 130 106 124 110 118 Z', fill: RED },   // a drip on the edge
    ],
    shades: [
      { d: 'M86 76 L100 76 L100 184 L92 146 Z', from: [86, 110], to: [100, 110] },        // left half of the blade
      { d: 'M56 68 C62 60 72 62 78 66 L122 66 C128 62 138 60 144 68 C138 76 128 78 122 74 L78 74 C72 78 62 76 56 68 Z', from: [100, 76], to: [100, 66] }, // under the guard
      { d: 'M93 32 L107 32 L108 64 L92 64 Z', from: [92, 48], to: [104, 48] },            // shadow side of the grip
    ],
    lines: ['M100 80 L100 172', 'M92 40 L108 44', 'M92 50 L108 54', 'M92 60 L108 63'],   // fuller line and grip wraps
    highlights: ['M106 88 L104 140', 'M96 18 C98 16 102 16 104 18', 'M64 66 C68 64 72 64 76 66'], // glints on steel and gold
  },

  anchor: {
    name: 'Anchor',
    layers: [
      { d: 'M100 12 A14 14 0 1 1 99.9 12 Z M100 18 A8 8 0 1 0 100.1 18 Z', fill: BLUE, rule: 'evenodd' }, // the ring
      { d: 'M94 40 L106 40 L106 160 L94 160 Z', fill: BLUE },                             // shank
      { d: 'M34 118 C38 166 82 180 100 180 C118 180 162 166 166 118 L152 120 C150 152 118 164 100 164 C82 164 50 152 48 120 Z', fill: BLUE }, // curved arms
      { d: 'M22 128 L44 98 L56 130 C46 124 34 124 22 128 Z', fill: BLUE },                // left fluke
      { d: 'M178 128 L156 98 L144 130 C154 124 166 124 178 128 Z', fill: BLUE },           // right fluke
      { d: 'M62 46 L138 46 C142 46 142 56 138 56 L62 56 C58 56 58 46 62 46 Z', fill: BROWN }, // wooden stock
    ],
    shades: [
      { d: 'M94 40 L106 40 L106 160 L94 160 Z', from: [106, 100], to: [96, 100] },        // shadow side of the shank
      { d: 'M34 118 C38 166 82 180 100 180 C118 180 162 166 166 118 L152 120 C150 152 118 164 100 164 C82 164 50 152 48 120 Z', from: [100, 182], to: [100, 160] }, // bottom of the arms
      { d: 'M22 128 L44 98 L56 130 C46 124 34 124 22 128 Z', from: [50, 128], to: [40, 108] }, // fluke
      { d: 'M178 128 L156 98 L144 130 C154 124 166 124 178 128 Z', from: [150, 128], to: [160, 108] }, // other fluke
    ],
    ropes: ['M100 30 C70 40 74 70 100 74 C128 78 130 104 100 108 C72 112 70 140 100 144 C124 148 132 168 118 182'], // rope wrapped down the shank
    lines: ['M70 46 L70 56', 'M84 46 L84 56', 'M116 46 L116 56', 'M130 46 L130 56'],     // wood grain on the stock
    highlights: ['M102 46 L102 70', 'M58 150 C70 162 84 166 94 168'],                     // light on the steel
  },

  heart: {
    name: 'Heart',
    layers: [
      { d: 'M100 176 C44 136 18 96 36 66 C52 42 86 46 100 70 C114 46 148 42 164 66 C182 96 156 136 100 176 Z', fill: RED }, // the heart
      { d: 'M32 100 L6 104 L16 116 L8 130 L36 128 Z', fill: '#d6c194' },                  // left banner tail, behind
      { d: 'M168 100 L194 104 L184 116 L192 130 L164 128 Z', fill: '#d6c194' },           // right banner tail, behind
      { d: 'M30 92 C70 84 130 84 170 92 L170 124 C130 116 70 116 30 124 Z', fill: CREAM }, // the banner
    ],
    shades: [
      { d: 'M100 176 C44 136 18 96 36 66 C52 42 86 46 100 70 C114 46 148 42 164 66 C182 96 156 136 100 176 Z', from: [150, 146], to: [112, 112] }, // lower right of the heart
      { d: 'M32 100 L6 104 L16 116 L8 130 L36 128 Z', from: [34, 120], to: [14, 112] },    // fold in the left tail
      { d: 'M168 100 L194 104 L184 116 L192 130 L164 128 Z', from: [166, 120], to: [186, 112] }, // fold in the right tail
    ],
    lines: ['M30 124 L36 128', 'M170 124 L164 128'],                                     // folds where the banner turns under
    highlights: ['M50 72 C56 60 68 54 80 56', 'M140 58 C146 58 152 62 154 66'],            // shine on the heart
    dots: [[58, 84, 3, '#fff']],                                                          // a white dab
    text: { value: "SINCE '92", x: 100, y: 105, size: 24, fill: '#111', font: '"Pirata One", serif' }, // the banner lettering
  },

  skull: {
    name: 'Skull',
    layers: [
      { d: 'M100 22 C62 22 40 50 42 86 C43 104 52 116 60 122 L62 140 C62 148 70 152 78 150 L122 150 C130 152 138 148 138 140 L140 122 C148 116 157 104 158 86 C160 50 138 22 100 22 Z', fill: BONE }, // cranium and cheeks
      { d: 'M70 150 L70 168 C70 178 130 178 130 168 L130 150 Z', fill: BONE },             // jaw
      { d: 'M60 84 C62 70 92 68 92 88 C92 104 64 104 60 84 Z', fill: '#111' },             // left eye socket
      { d: 'M140 84 C138 70 108 68 108 88 C108 104 136 104 140 84 Z', fill: '#111' },      // right eye socket
      { d: 'M100 108 L92 128 C96 130 104 130 108 128 Z', fill: '#111' },                   // nose
    ],
    shades: [
      { d: 'M100 22 C62 22 40 50 42 86 C43 104 52 116 60 122 L62 140 C62 148 70 152 78 150 L122 150 C130 152 138 148 138 140 L140 122 C148 116 157 104 158 86 C160 50 138 22 100 22 Z', from: [158, 96], to: [124, 92] }, // shadow side of the skull
      { d: 'M100 22 C62 22 40 50 42 86 C43 104 52 116 60 122 L62 140 C62 148 70 152 78 150 L122 150 C130 152 138 148 138 140 L140 122 C148 116 157 104 158 86 C160 50 138 22 100 22 Z', from: [100, 152], to: [100, 132] }, // under the cheekbones
      { d: 'M70 150 L70 168 C70 178 130 178 130 168 L130 150 Z', from: [100, 178], to: [100, 160] }, // bottom of the jaw
    ],
    lines: ['M78 150 L78 172', 'M89 150 L89 175', 'M100 150 L100 176', 'M111 150 L111 175', 'M122 150 L122 172', 'M70 160 L130 160', 'M112 26 L106 40 L114 48 L108 58'], // teeth and a crack
    dots: [[78, 86, 3.2, RED], [122, 86, 3.2, RED]],                                      // red glints in the eyes
    highlights: ['M64 46 C72 36 84 30 96 30', 'M56 64 C56 58 58 54 62 50'],               // light on the brow
  },
};

// ---------- Path2D cache ----------
const pathCache = new Map();                                       // path string to Path2D
function path(d) {                                                 // parse each path string once
  if (!pathCache.has(d)) pathCache.set(d, new Path2D(d));          // first use
  return pathCache.get(d);                                         // later uses
}

// ---------- whip-shading stipple, computed once per shade ----------
const hitCtx = document.createElement('canvas').getContext('2d');  // untransformed canvas for "is this point inside?"
const stippleCache = new Map();                                    // shade path to its dots
function stipple(shade) {                                          // dots for the faded end of a shade
  const key = shade.d + shade.from + shade.to;                     // one entry per shade
  if (stippleCache.has(key)) return stippleCache.get(key);         // already made
  const [fx, fy] = shade.from, [tx, ty] = shade.to;                // shading runs from -> to
  const vx = tx - fx, vy = ty - fy, len2 = vx * vx + vy * vy;      // direction and squared length
  let seed = (key.length * 9301) % 2147483647 || 1;                // seeded, so the dots never jump around
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); // simple repeatable random
  const dots = [];                                                 // results
  for (let i = 0; i < 5000; i++) {                                 // plenty of tries
    const x = rand() * 200, y = rand() * 200;                      // a random point in the box
    const t = ((x - fx) * vx + (y - fy) * vy) / len2;              // 0 at "from", 1 at "to"
    if (t < 0.4 || t > 1.2) continue;                              // only the fade zone gets dots
    if (rand() > (1.2 - t) * 0.75) continue;                       // fewer dots the further out
    if (!hitCtx.isPointInPath(path(shade.d), x, y)) continue;      // stay inside the shape
    dots.push([x, y, 0.9 + rand() * 1.1]);                         // keep it, with a small random size
  }
  stippleCache.set(key, dots);                                     // remember
  return dots;                                                     // done
}

// ---------- one patch of whip shading: solid black fading out into dots ----------
function whip(ctx, s) {
  ctx.save();                                                      // isolate the clip
  ctx.clip(path(s.d));                                             // only inside its shape
  const g = ctx.createLinearGradient(s.from[0], s.from[1], s.to[0], s.to[1]); // solid to clear
  g.addColorStop(0, 'rgba(17,17,17,1)');                           // solid black at the start
  g.addColorStop(0.32, 'rgba(17,17,17,0.95)');                     // still solid a good way in
  g.addColorStop(0.58, 'rgba(17,17,17,0.35)');                     // softening
  g.addColorStop(0.72, 'rgba(17,17,17,0)');                        // the dots take over from here
  ctx.fillStyle = g;                                               // use it
  ctx.fillRect(0, 0, 200, 200);                                    // fill the clipped area
  ctx.fillStyle = '#111';                                          // stipple color
  for (const [x, y, r] of stipple(s)) {                            // the dotted fade
    ctx.beginPath();                                               // one dot
    ctx.arc(x, y, r, 0, Math.PI * 2);                              // round
    ctx.fill();                                                    // paint
  }
  ctx.restore();                                                   // drop the clip
}

// ---------- draw one design into a context set up for the 200 box ----------
export function drawDesign(ctx, design, { outline = '#111', withFill = true, lineWidth = 6.5 } = {}) {
  ctx.save();                                                      // keep the caller's state
  ctx.lineJoin = 'round';                                          // soft corners, like a liner needle
  ctx.lineCap = 'round';                                           // rounded line ends
  if (withFill) {
    const shades = design.shades || [];                            // all the shading for this design
    const shadeAll = (list) => list.forEach((s) => whip(ctx, s));  // paint a group of shades
    for (const l of design.layers) {                               // flat color first, layer by layer
      ctx.fillStyle = l.fill;                                      // the layer's ink
      ctx.fill(path(l.d), l.rule || 'nonzero');                    // evenodd for shapes with holes (the ring)
      shadeAll(shades.filter((s) => s.d === l.d));                 // shade it right away, so layers on top stay clean
    }
    shadeAll(shades.filter((s) => !design.layers.some((l) => l.d === s.d))); // shades with their own shape go last
    for (const d of design.ropes || []) {                          // twisted rope
      ctx.strokeStyle = '#111'; ctx.lineWidth = 13; ctx.stroke(path(d)); // black edge
      ctx.strokeStyle = '#c9a265'; ctx.lineWidth = 8; ctx.stroke(path(d)); // tan rope
      ctx.strokeStyle = '#6e4a1e'; ctx.lineWidth = 8; ctx.setLineDash([2.5, 5]); ctx.stroke(path(d)); // twist marks
      ctx.setLineDash([]);                                         // back to solid lines
    }
  }
  ctx.strokeStyle = outline;                                       // outline color: black, or stencil purple
  ctx.lineWidth = lineWidth;                                       // heavy traditional outline
  for (const l of design.layers) ctx.stroke(path(l.d));           // around every filled shape
  ctx.lineWidth = lineWidth * (design.lineScale || 0.48);          // details are thinner
  for (const d of design.lines || []) ctx.stroke(path(d));        // detail lines
  if (!withFill) {                                                 // the stencil also shows the rope's path
    for (const d of design.ropes || []) { ctx.lineWidth = lineWidth * 0.6; ctx.stroke(path(d)); } // rope line
  }
  for (const [x, y, r, c] of design.dots || []) {                  // small solid dots
    if (!withFill && c !== '#111') continue;                       // the stencil skips colored glints
    ctx.fillStyle = withFill ? c : outline;                        // their color
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); // one dot
  }
  if (withFill) {
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';                    // white highlights
    ctx.lineWidth = 3;                                             // a short brushy dab
    for (const d of design.highlights || []) ctx.stroke(path(d));  // each highlight
  }
  if (design.text) {                                               // banner lettering
    ctx.fillStyle = withFill ? design.text.fill : outline;         // black ink, or purple on the stencil
    ctx.font = `${design.text.size}px ${design.text.font}`;        // the lettering face
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';         // centered on its point
    ctx.fillText(design.text.value, design.text.x, design.text.y); // write it
  }
  ctx.restore();                                                   // hand the context back unchanged
}

// ---------- the applied piece: stencil first, then ink bleeding in ----------
// 0 to 0.55 s   purple stencil lines appear
// 0.35 to 1.9 s soft ink dots bleed in until the color is solid
// after 1.9 s   the stencil fades and the finished piece stays
export class AppliedTattoo {
  constructor(resolution = 420) {
    this.res = resolution;                                         // offscreen canvas size
    this.art = makeCanvas(resolution);                             // finished art
    this.stencil = makeCanvas(resolution);                         // purple transfer lines
    this.mask = makeCanvas(resolution);                            // where ink has landed
    this.out = makeCanvas(resolution);                             // what the stage draws
    this.dots = []; this.landed = 0; this.start = 0; this.design = null; // timeline state
  }

  set(design, now, instant = false) {                              // pick a design and restart
    this.design = design;                                          // remember it
    const k = this.res / 200;                                      // 200 box to canvas pixels
    paint(this.art, (c) => { c.scale(k, k); drawDesign(c, design); }); // full color
    paint(this.stencil, (c) => { c.scale(k, k); drawDesign(c, design, { outline: '#5b3fa8', withFill: false, lineWidth: 3.5 }); }); // purple lines
    this.dots = inkDots(this.art, 1100);                           // where ink lands, inside the art only
    clear(this.mask); this.landed = 0;                             // no ink yet
    this.start = instant ? now - 10000 : now;                      // reduced motion: straight to done
  }

  frame(now) {                                                     // one frame of the timeline
    if (!this.design) return null;                                 // nothing picked yet
    const t = (now - this.start) / 1000;                           // seconds since the pick
    const m = this.mask.getContext('2d');                          // ink mask
    const inkT = clamp((t - 0.35) / 1.55, 0, 1);                   // 0 to 1 through the ink phase
    const target = Math.floor((1 - (1 - inkT) ** 2) * this.dots.length); // dots that should be down by now
    while (this.landed < target) {                                 // drop the missing dots
      const [x, y, r] = this.dots[this.landed++];                  // next dot
      const g = m.createRadialGradient(x, y, 0, x, y, r);          // soft splat
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); // solid center, feathered edge
      m.fillStyle = g; m.fillRect(x - r, y - r, r * 2, r * 2);     // stamp it
    }
    const o = this.out.getContext('2d');                           // output
    o.clearRect(0, 0, this.res, this.res);                         // start clean
    if (inkT >= 1) o.drawImage(this.art, 0, 0);                    // finished: crisp art
    else {                                                         // still landing
      o.drawImage(this.mask, 0, 0);                                // where ink is
      o.globalCompositeOperation = 'source-in';                    // color only inside it
      o.drawImage(this.art, 0, 0);                                 // the art
      o.globalCompositeOperation = 'source-over';                  // back to normal
    }
    const sA = t < 0.55 ? t / 0.55 : 1 - clamp((t - 1.5) / 0.6, 0, 1); // stencil fades in, holds, fades out
    if (sA > 0) { o.globalAlpha = sA; o.drawImage(this.stencil, 0, 0); o.globalAlpha = 1; } // purple lines on top
    return this.out;                                               // the stage draws this
  }
}

// ---------- helpers ----------
function inkDots(art, count) {                                     // random points inside the art
  const s = art.width, px = art.getContext('2d').getImageData(0, 0, s, s).data; // read pixels once
  const dots = [];                                                 // results
  for (let tries = 0; dots.length < count && tries < count * 40; tries++) { // sample until full
    const x = Math.random() * s, y = Math.random() * s;            // random point
    if (px[((y | 0) * s + (x | 0)) * 4 + 3] > 40) dots.push([x, y, s * (0.022 + Math.random() * 0.045)]); // keep it if it's on the art
  }
  return dots;                                                     // ink lands in this order
}
function makeCanvas(n) { const c = document.createElement('canvas'); c.width = c.height = n; return c; } // square offscreen canvas
function paint(cv, fn) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.save(); fn(c); c.restore(); } // wipe, draw
function clear(cv) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); } // wipe
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));            // keep v between a and b
