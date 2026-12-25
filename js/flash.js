// flash.js — the flash sheet. Six original designs drawn in code (no photos),
// plus the "stencil to ink" renderer that makes each one look applied to skin.

// Every design lives in a 200 x 200 box. Layers are filled in order, then
// every outline is stroked in black on top, like real flash.
export const DESIGNS = {
  // A classic rose: two leaves, a round bloom, swirl lines for the petals.
  rose: {
    name: 'Rose',                                                  // label on the flash sheet
    layers: [
      { d: 'M62 138 C30 152 16 126 28 110 C46 116 56 126 62 138 Z', fill: '#2f9e44' },   // left leaf
      { d: 'M138 138 C170 152 184 126 172 110 C154 116 144 126 138 138 Z', fill: '#2f9e44' }, // right leaf
      { d: 'M100 46 C142 46 164 80 152 112 C140 144 60 144 48 112 C36 80 58 46 100 46 Z', fill: '#e3342f' }, // bloom
    ],
    lines: [                                                       // stroke-only details
      'M100 68 C122 68 132 90 118 102 C106 112 84 104 88 88 C90 80 102 80 104 88', // center swirl
      'M66 100 C78 126 122 126 134 100',                           // lower petal edge
      'M62 80 C70 66 84 58 100 58',                                // upper petal edge
    ],
  },
  // A swallow in flight: two wings, a body with a pale belly, forked tail.
  swallow: {
    name: 'Swallow',
    layers: [
      { d: 'M98 100 C78 60 48 40 18 46 C44 60 60 82 80 106 Z', fill: '#1d5fd1' },     // back wing
      { d: 'M106 94 C132 58 162 44 186 50 C160 70 140 92 116 112 Z', fill: '#1d5fd1' }, // front wing
      { d: 'M72 110 L34 136 L54 118 L28 120 L68 102 Z', fill: '#1d5fd1' },          // forked tail
      { d: 'M70 110 C86 94 120 90 136 104 C126 126 94 130 70 110 Z', fill: '#1d5fd1' }, // body
      { d: 'M82 114 C96 124 118 122 128 110 C112 118 96 120 82 114 Z', fill: '#fff3d6' }, // belly
      { d: 'M134 104 C140 94 156 94 160 102 L174 102 L160 110 C154 118 140 118 134 104 Z', fill: '#e3342f' }, // red head
    ],
    lines: [],
    dots: [[150, 102, 2.6]],                                       // the eye: x, y, radius
  },
  // A dagger: steel blade, gold guard and pommel, wrapped grip.
  dagger: {
    name: 'Dagger',
    layers: [
      { d: 'M100 14 L113 118 L100 134 L87 118 Z', fill: '#c9d3df' },                // blade
      { d: 'M62 118 L138 118 L138 132 L62 132 Z', fill: '#ffb21a' },                 // guard
      { d: 'M92 132 L108 132 L106 170 L94 170 Z', fill: '#7a4a2a' },                 // grip
      { d: 'M100 168 A10 10 0 1 1 99.9 168 Z', fill: '#ffb21a' },                    // pommel
    ],
    lines: ['M100 24 L100 116', 'M93 144 L107 144', 'M93 156 L107 156'],           // fuller + grip wraps
  },
  // An anchor: ring, stock, shank, curved arms, pointed flukes.
  anchor: {
    name: 'Anchor',
    layers: [
      { d: 'M93 44 L107 44 L107 156 L93 156 Z', fill: '#1d5fd1' },                   // shank
      { d: 'M66 58 L134 58 L134 70 L66 70 Z', fill: '#1d5fd1' },                     // stock
      { d: 'M40 118 C48 176 152 176 160 118 L146 118 C140 158 60 158 54 118 Z', fill: '#1d5fd1' }, // arms
      { d: 'M30 122 L50 100 L60 126 Z', fill: '#e3342f' },                           // left fluke
      { d: 'M170 122 L150 100 L140 126 Z', fill: '#e3342f' },                        // right fluke
    ],
    lines: ['M100 18 A12 12 0 1 1 99.9 18'],                                       // ring at the top
  },
  // A heart with a ribbon that reads the local area code.
  heart: {
    name: 'Heart',
    layers: [
      { d: 'M100 168 C40 124 28 82 58 66 C80 56 96 70 100 84 C104 70 120 56 142 66 C172 82 160 124 100 168 Z', fill: '#e3342f' }, // heart
      { d: 'M26 96 L174 96 L186 112 L174 128 L26 128 L14 112 Z', fill: '#fff3d6' },  // ribbon
    ],
    lines: ['M54 76 C66 70 76 74 80 82'],                                          // shine on the heart
    text: { value: '845', x: 100, y: 113, size: 26, fill: '#111' },                // area code on the ribbon
  },
  // A lightning bolt with a drop shadow, for anyone who wants something quick.
  bolt: {
    name: 'Bolt',
    layers: [
      { d: 'M122 28 L66 116 L100 116 L86 186 L152 88 L114 88 Z', fill: '#e3342f' }, // shadow, offset down-right
      { d: 'M114 18 L58 106 L92 106 L78 176 L144 78 L106 78 Z', fill: '#ffc93c' },  // bolt
    ],
    lines: [],
  },
};

// Cache Path2D objects so the browser parses each path string only once.
const pathCache = new Map();                                       // key: path string, value: Path2D
function path(d) {                                                 // returns a Path2D for a path string
  if (!pathCache.has(d)) pathCache.set(d, new Path2D(d));          // parse on first use
  return pathCache.get(d);                                         // reuse after that
}

// Draw one design at full color into a 2D context sized for a 200 x 200 box.
// `outline` is the outline color; `withFill` false draws only the lines.
export function drawDesign(ctx, design, { outline = '#111', withFill = true, lineWidth = 6 } = {}) {
  ctx.save();                                                      // keep the caller's state
  ctx.lineJoin = 'round';                                          // soft corners, like a liner needle
  ctx.lineCap = 'round';                                           // rounded line ends
  if (withFill) {                                                  // color pass
    for (const layer of design.layers) {                           // fill each layer in order
      ctx.fillStyle = layer.fill;                                  // the layer's ink color
      ctx.fill(path(layer.d));                                     // paint it
    }
    if (design.text) {                                             // optional lettering (the heart's ribbon)
      ctx.fillStyle = design.text.fill;                            // lettering color
      ctx.font = `${design.text.size}px "Titan One", sans-serif`;  // bubbly face, same as the headings
      ctx.textAlign = 'center';                                    // center on x
      ctx.textBaseline = 'middle';                                 // center on y
      ctx.fillText(design.text.value, design.text.x, design.text.y); // write it
    }
  }
  ctx.strokeStyle = outline;                                       // outline color (black, or stencil purple)
  ctx.lineWidth = lineWidth;                                       // bold flash outlines
  for (const layer of design.layers) ctx.stroke(path(layer.d));   // outline every filled shape
  ctx.lineWidth = lineWidth * 0.6;                                 // details are thinner
  for (const d of design.lines) ctx.stroke(path(d));              // stroke-only detail lines
  if (design.dots) {                                               // small solid dots (the swallow's eye)
    ctx.fillStyle = outline;                                       // same color as the outline
    for (const [x, y, r] of design.dots) {                         // each dot
      ctx.beginPath();                                             // new shape
      ctx.arc(x, y, r, 0, Math.PI * 2);                            // full circle
      ctx.fill();                                                  // fill it
    }
  }
  ctx.restore();                                                   // hand the context back unchanged
}

// The applied tattoo. It runs a short timeline when a new design is picked:
// 0 to 0.55 s  purple stencil lines appear
// 0.35 to 1.9 s soft ink dots bleed in until the color is solid
// after 1.9 s  the stencil fades and the finished piece stays
export class AppliedTattoo {
  constructor(resolution = 400) {
    this.res = resolution;                                         // offscreen canvas size in pixels
    this.art = makeCanvas(resolution);                             // finished color art
    this.stencil = makeCanvas(resolution);                         // purple transfer lines
    this.mask = makeCanvas(resolution);                            // where ink has landed so far
    this.out = makeCanvas(resolution);                             // what gets drawn on the stage
    this.dots = [];                                                // ink dots waiting to land
    this.start = 0;                                                // when the current design was picked
    this.design = null;                                            // the current design object
  }

  // Pick a new design and restart the stencil-to-ink timeline.
  set(design, now, instant = false) {
    this.design = design;                                          // remember it
    const k = this.res / 200;                                      // scale from the 200 box to the canvas
    paint(this.art, (c) => { c.scale(k, k); drawDesign(c, design); }); // full color art
    paint(this.stencil, (c) => {                                   // the thermal-paper stencil
      c.scale(k, k);                                               // same scale
      drawDesign(c, design, { outline: '#5b3fa8', withFill: false, lineWidth: 3.5 }); // thin purple lines
    });
    this.dots = makeInkDots(this.art, 900);                        // where ink will land, inside the art only
    clear(this.mask);                                              // no ink yet
    this.reset();                                                  // no dots landed yet
    this.start = instant ? now - 10 : now;                         // reduced motion skips straight to done
  }

  // Advance the timeline and return the canvas to draw, or null if empty.
  frame(now) {
    if (!this.design) return null;                                 // nothing picked yet
    const t = (now - this.start) / 1000;                           // seconds since the pick
    const m = this.mask.getContext('2d');                          // ink mask context
    const inkT = clamp((t - 0.35) / 1.55, 0, 1);                   // 0 to 1 across the ink phase
    const target = Math.floor(easeOut(inkT) * this.dots.length);  // how many dots should be down by now
    while (this.landed < target) {                                 // drop the missing dots
      const [x, y, r] = this.dots[this.landed++];                  // next dot
      const g = m.createRadialGradient(x, y, 0, x, y, r);          // soft round splat
      g.addColorStop(0, 'rgba(0,0,0,1)');                          // solid center
      g.addColorStop(1, 'rgba(0,0,0,0)');                          // feathered edge
      m.fillStyle = g;                                             // use the splat
      m.fillRect(x - r, y - r, r * 2, r * 2);                      // stamp it
    }
    const o = this.out.getContext('2d');                           // output context
    o.clearRect(0, 0, this.res, this.res);                         // start clean
    if (inkT >= 1) {                                               // ink phase finished
      o.drawImage(this.art, 0, 0);                                 // show the crisp art
    } else {                                                       // ink still landing
      o.drawImage(this.mask, 0, 0);                                // where ink has landed
      o.globalCompositeOperation = 'source-in';                    // keep color only inside those dots
      o.drawImage(this.art, 0, 0);                                 // the color art
      o.globalCompositeOperation = 'source-over';                  // back to normal drawing
    }
    const stencilA = t < 0.55 ? t / 0.55 : 1 - clamp((t - 1.5) / 0.6, 0, 1); // fade in, hold, fade out
    if (stencilA > 0) {                                            // stencil still visible
      o.globalAlpha = stencilA;                                    // its current opacity
      o.drawImage(this.stencil, 0, 0);                             // purple lines on top
      o.globalAlpha = 1;                                           // reset
    }
    return this.out;                                               // the stage draws this
  }

  get landed() { return this._landed || 0; }                       // dots landed so far
  set landed(v) { this._landed = v; }                              // updated as dots land
  reset() { this._landed = 0; }                                    // used when a design restarts
}

// Pick random points that sit inside the colored art, so ink never lands on bare skin.
function makeInkDots(artCanvas, count) {
  const size = artCanvas.width;                                    // canvas is square
  const px = artCanvas.getContext('2d').getImageData(0, 0, size, size).data; // read every pixel once
  const dots = [];                                                 // results
  let tries = 0;                                                   // safety limit
  while (dots.length < count && tries < count * 40) {              // keep sampling until we have enough
    tries++;                                                       // count the attempt
    const x = Math.random() * size;                                // random x
    const y = Math.random() * size;                                // random y
    const alpha = px[((y | 0) * size + (x | 0)) * 4 + 3];          // alpha of the art at that point
    if (alpha > 40) dots.push([x, y, size * (0.025 + Math.random() * 0.05)]); // keep it, with a random splat size
  }
  return dots;                                                     // ink lands in this order
}

// Small helpers.
function makeCanvas(size) {                                        // square offscreen canvas
  const c = document.createElement('canvas');                      // not attached to the page
  c.width = c.height = size;                                       // set both sides
  return c;                                                        // hand it back
}
function paint(canvas, fn) {                                       // clear a canvas, then draw into it
  const c = canvas.getContext('2d');                               // its context
  c.setTransform(1, 0, 0, 1, 0, 0);                                // reset any scale
  c.clearRect(0, 0, canvas.width, canvas.height);                  // wipe it
  c.save();                                                        // isolate the drawing
  fn(c);                                                           // draw
  c.restore();                                                     // undo the scale
}
function clear(canvas) {                                           // wipe a canvas
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); // all of it
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));            // keep v between a and b
const easeOut = (t) => 1 - Math.pow(1 - t, 2);                     // fast start, gentle finish
