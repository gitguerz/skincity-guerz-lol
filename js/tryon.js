// tryon.js — the "try the flash on" stage.
// Without a camera it draws a forearm you can tilt with the mouse or phone.
// With the camera on, it finds the back of your hand and puts the piece there.
// Video never leaves the device: frames go to a hand tracker running in the page.

import { DESIGNS, drawDesign, AppliedTattoo } from './flash.js';  // the designs and the renderer

const stage = document.getElementById('tryon-canvas');             // the big canvas
const ctx = stage.getContext('2d');                                // its drawing context
const video = document.getElementById('cam');                      // hidden video element for the camera
const sheet = document.getElementById('flash-sheet');              // the row of flash buttons
const sizeInput = document.getElementById('tryon-size');           // size slider
const tones = document.getElementById('tryon-tones');              // skin tone swatches
const camOn = document.getElementById('cam-on');                   // "Use my camera" button
const camOff = document.getElementById('cam-off');                 // "Back to the drawn arm" button
const saveBtn = document.getElementById('tryon-save');             // "Save my mockup" button
const status = document.getElementById('tryon-status');            // live status line for screen readers too

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; // honor the user's motion setting
const tattoo = new AppliedTattoo(400);                             // the piece being applied
const state = {
  design: 'swallow',                                               // first design shown
  size: Number(sizeInput.value) / 100,                             // 0.6 to 1.2 of the arm's width
  tone: '#d9a07a',                                                 // default skin tone
  tilt: { x: 0, y: 0 },                                            // target tilt from mouse or phone
  smooth: { x: 0, y: 0 },                                          // eased tilt actually drawn
  camera: false,                                                   // camera mode on or off
  hand: null,                                                      // last hand position found
  lostAt: 0,                                                       // when the hand was last seen
};
let tracker = null;                                                // MediaPipe hand tracker, loaded on demand
let activeStream = null;                                           // live camera stream handle for instant shutoff
let camSession = 0;                                                // cancel token if user clicks off during init
let dpr = 1;                                                       // device pixel ratio

// ---------- flash sheet buttons ----------
for (const [key, design] of Object.entries(DESIGNS)) {             // one button per design
  const btn = document.createElement('button');                    // the button
  btn.type = 'button';                                             // not a form submit
  btn.className = 'flash-btn';                                     // sticker styling
  btn.dataset.design = key;                                        // which design it picks
  btn.setAttribute('aria-pressed', String(key === state.design));  // pressed state for screen readers
  const thumb = document.createElement('canvas');                  // small drawing of the design
  thumb.width = thumb.height = 120;                                // thumbnail resolution
  thumb.setAttribute('aria-hidden', 'true');                       // the label below says what it is
  const label = document.createElement('span');                    // visible name
  label.textContent = design.name;                                 // e.g. "Swallow"
  btn.append(thumb, label);                                        // assemble
  sheet.append(btn);                                               // add to the sheet
}
document.fonts.ready.then(drawThumbs);                             // the heart's lettering needs the font loaded

function drawThumbs() {                                            // paint every thumbnail
  for (const btn of sheet.querySelectorAll('.flash-btn')) {        // each button
    const c = btn.querySelector('canvas').getContext('2d');        // its thumbnail
    c.setTransform(0.6, 0, 0, 0.6, 0, 0);                          // 200 box into 120 pixels
    drawDesign(c, DESIGNS[btn.dataset.design]);                    // draw the design
  }
  tattoo.set(DESIGNS[state.design], performance.now(), reduced);   // apply the first design
}

sheet.addEventListener('click', (e) => {                           // one listener for all buttons
  const btn = e.target.closest('.flash-btn');                      // which button, if any
  if (!btn) return;                                                // clicked the gap between buttons
  state.design = btn.dataset.design;                               // remember the pick
  for (const b of sheet.children) b.setAttribute('aria-pressed', String(b === btn)); // update pressed states
  tattoo.set(DESIGNS[state.design], performance.now(), reduced);   // restart stencil to ink
  say(`${DESIGNS[state.design].name} applied.`);                   // announce it
});

// ---------- size and skin tone ----------
sizeInput.addEventListener('input', () => { state.size = Number(sizeInput.value) / 100; }); // live resize
tones.addEventListener('click', (e) => {                           // skin tone swatches
  const sw = e.target.closest('button[data-tone]');                // which swatch
  if (!sw) return;                                                 // not a swatch
  state.tone = sw.dataset.tone;                                    // use its color
  for (const b of tones.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === sw)); // pressed states
});

// ---------- mouse and phone tilt for the drawn arm ----------
addEventListener('pointermove', (e) => {                           // anywhere on the page
  if (reduced || document.body.classList.contains('motion-paused')) return;
  state.tilt.x = e.clientX / innerWidth - 0.5;                     // -0.5 left to 0.5 right
  state.tilt.y = e.clientY / innerHeight - 0.5;                    // -0.5 top to 0.5 bottom
  document.documentElement.style.setProperty('--lx', `${e.clientX}px`); // the hero's lamp follows the cursor (x)
  document.documentElement.style.setProperty('--ly', `${e.clientY}px`); // and (y)
});
addEventListener('deviceorientation', (e) => {                     // phones and tablets
  if (e.gamma == null) return;                                     // no sensor data
  state.tilt.x = clamp(e.gamma / 60, -0.5, 0.5);                   // left and right tilt
  state.tilt.y = clamp((e.beta - 40) / 80, -0.5, 0.5);             // forward and back, from a normal holding angle
});

// ---------- camera mode (instant shutoff + zero data collection) ----------
camOn.addEventListener('click', startCamera);
camOff.addEventListener('click', () => {
  stopCamera();
  say('Camera off. Back to the drawn arm.');
});
addEventListener('pagehide', stopCamera);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (state.camera || activeStream)) stopCamera();
});

async function startCamera() {
  const mySession = ++camSession;
  camOn.disabled = true;
  camOn.setAttribute('aria-pressed', 'true');
  say('Starting the camera…');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 960, height: 720 }, audio: false });
    if (mySession !== camSession) {
      stream.getTracks().forEach((t) => { t.enabled = false; t.stop(); });
      return;
    }
    activeStream = stream;
    video.srcObject = stream;
    await video.play();
    if (!tracker) tracker = await loadTracker();
    if (mySession !== camSession) {
      stopCamera();
      return;
    }
    state.camera = true;
    document.body.classList.add('is-camera');
    camOff.hidden = false;
    camOn.hidden = true;
    say('Hold up the back of your hand.');
  } catch (err) {
    say('The camera did not start. The drawn arm still works.');
    stopCamera();
  } finally {
    camOn.disabled = false;
  }
}

function stopCamera() {
  camSession++;
  const streams = new Set([activeStream, video.srcObject].filter(Boolean));
  for (const s of streams) {
    s.getTracks().forEach((t) => { t.enabled = false; t.stop(); });
  }
  activeStream = null;
  try { video.pause(); } catch (_) {}
  video.srcObject = null;
  state.camera = false;
  state.hand = null;
  document.body.classList.remove('is-camera');
  camOff.hidden = true;
  camOn.hidden = false;
  camOn.setAttribute('aria-pressed', 'false');
}

async function loadTracker() {                                     // MediaPipe Hand Landmarker
  const base = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'; // pinned version
  const { FilesetResolver, HandLandmarker } = await import(`${base}/vision_bundle.mjs`); // load the library
  const files = await FilesetResolver.forVisionTasks(`${base}/wasm`); // its WebAssembly files
  return HandLandmarker.createFromOptions(files, {                 // build the tracker
    baseOptions: {
      modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', // Google's hosted model
      delegate: 'GPU',                                             // use the graphics chip when it can
    },
    runningMode: 'VIDEO',                                          // frame by frame
    numHands: 1,                                                   // one hand is enough
  });
}

// ---------- save ----------
saveBtn.addEventListener('click', () => {                          // download what's on the stage
  stage.toBlob((blob) => {                                         // PNG of the canvas
    const a = document.createElement('a');                         // temporary link
    a.href = URL.createObjectURL(blob);                            // point it at the image
    a.download = `skin-city-${state.design}-mockup.png`;           // file name
    a.click();                                                     // trigger the download
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);           // free the memory afterwards
  });
  say('Saved. Show it to your artist when you come in.');          // what to do with it
});

// ---------- sizing ----------
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);                        // cap at 2x to keep phones fast
  const r = stage.getBoundingClientRect();                         // on-screen size
  stage.width = Math.round(r.width * dpr);                         // sharp backing store
  stage.height = Math.round(r.height * dpr);                       // same for height
}
new ResizeObserver(resize).observe(stage);                         // re-measure whenever the layout changes

// ---------- the drawing loop ----------
function loop(now) {
  const W = stage.width, H = stage.height;                         // canvas size in device pixels
  ctx.setTransform(1, 0, 0, 1, 0, 0);                              // reset
  ctx.clearRect(0, 0, W, H);                                       // wipe the last frame
  const art = tattoo.frame(now);                                   // this frame of the piece
  if (state.camera && video.readyState >= 2) drawCamera(now, W, H, art); // camera mode
  else drawArm(W, H, art);                                         // drawn-arm mode
  requestAnimationFrame(loop);                                     // next frame
}
requestAnimationFrame(loop);                                       // start

function drawArm(W, H, art) {
  const k = reduced ? 0 : 0.12;                                    // how quickly the tilt catches up
  state.smooth.x += (state.tilt.x - state.smooth.x) * k;           // ease left and right
  state.smooth.y += (state.tilt.y - state.smooth.y) * k;           // ease up and down
  const angle = (-24 + state.smooth.x * 10) * Math.PI / 180;       // arm runs on a diagonal, tilts with input
  const cx = W * (0.5 + state.smooth.x * 0.04);                    // center drifts a little
  const cy = H * (0.54 + state.smooth.y * 0.04);                   // same for height
  const lx = W * (0.5 + state.smooth.x * 0.9), ly = H * (0.35 + state.smooth.y * 0.7); // where the work lamp points
  const bg = ctx.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.75); // warm pool of light on the bench
  bg.addColorStop(0, '#4a3a2a');                                   // lit wood
  bg.addColorStop(0.45, '#221a14');                                // falling off
  bg.addColorStop(1, '#0c0a08');                                   // dark corners
  ctx.fillStyle = bg;                                              // use it
  ctx.fillRect(0, 0, W, H);                                        // paint the bench
  const len = Math.hypot(W, H) * 1.2;                              // long enough to run off both edges
  const wA = H * 0.42, wB = H * 0.32;                              // elbow end wider than wrist end
  ctx.save();                                                      // isolate the arm transform
  ctx.translate(cx, cy);                                           // move to the arm's center
  ctx.rotate(angle);                                               // lay it on the diagonal
  const grad = ctx.createLinearGradient(0, -wA / 2, 0, wA / 2);    // shade across the arm's width
  grad.addColorStop(0, shade(state.tone, -0.22));                  // top edge in shadow
  grad.addColorStop(0.35, shade(state.tone, -0.02));               // where the light hits
  grad.addColorStop(1, shade(state.tone, -0.3));                   // underside darker
  ctx.fillStyle = grad;                                            // use the shading
  ctx.beginPath();                                                 // the arm outline
  ctx.moveTo(-len / 2, -wA / 2);                                   // elbow end, top
  ctx.bezierCurveTo(-len / 6, -wA / 2 - H * 0.03, len / 6, -wB / 2, len / 2, -wB / 2); // top edge tapering
  ctx.lineTo(len / 2, wB / 2);                                     // wrist end
  ctx.bezierCurveTo(len / 6, wB / 2, -len / 6, wA / 2 + H * 0.02, -len / 2, wA / 2); // bottom edge back
  ctx.closePath();                                                 // seal it
  ctx.fill();                                                      // paint the arm
  ctx.lineWidth = 3 * dpr;                                         // sticker-style outline
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';                             // soft edge, not a cartoon outline
  ctx.stroke();                                                    // outline the arm
  ctx.save();                                                      // isolate the shine
  ctx.clip();                                                      // keep the shine inside the arm
  ctx.strokeStyle = 'rgba(255,235,210,0.07)';                      // faint light along the top of the arm
  ctx.lineWidth = H * 0.05;                                        // a wide, faint band
  ctx.beginPath();                                                 // the shine line
  ctx.moveTo(-len / 2, -wA * 0.22);                                // starts near the elbow
  ctx.bezierCurveTo(-len / 6, -wA * 0.24, len / 6, -wB * 0.2, len / 2, -wB * 0.2); // follows the taper
  ctx.stroke();                                                    // draw it
  ctx.restore();                                                   // end the clip
  if (art) {                                                       // the piece sits mid-forearm
    const size = wB * 1.75 * state.size;                            // scaled to the arm
    ctx.rotate(-angle * 0.6);                                      // turn it mostly upright so it reads like a photo of a real piece
    ctx.globalCompositeOperation = 'multiply';                     // ink sits in the skin, not on top
    ctx.globalAlpha = 0.94;                                        // a touch of skin shows through
    ctx.drawImage(art, -size / 2, -size / 2 - wA * 0.02, size, size); // place it
  }
  ctx.restore();                                                   // undo the arm transform
  const lamp = ctx.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.6); // the lamp light falling across the arm
  lamp.addColorStop(0, 'rgba(255,214,160,0.28)');                  // warm and bright where it points
  lamp.addColorStop(1, 'rgba(0,0,0,0.55)');                        // shadow toward the edges
  ctx.globalCompositeOperation = 'soft-light';                     // light the arm without washing out the ink
  ctx.fillStyle = lamp;                                            // use it
  ctx.fillRect(0, 0, W, H);                                        // over everything
  ctx.globalCompositeOperation = 'source-over';                    // back to normal
}

function drawCamera(now, W, H, art) {
  const vw = video.videoWidth, vh = video.videoHeight;             // camera frame size
  const s = Math.max(W / vw, H / vh);                              // cover the stage
  const dw = vw * s, dh = vh * s;                                  // drawn size
  const dx = (W - dw) / 2, dy = (H - dh) / 2;                      // centered
  ctx.save();                                                      // isolate the mirror
  ctx.translate(W, 0);                                             // mirror so it feels like a mirror
  ctx.scale(-1, 1);                                                // flip horizontally
  ctx.drawImage(video, dx, dy, dw, dh);                            // the live frame
  ctx.restore();                                                   // un-mirror
  const result = tracker.detectForVideo(video, now);               // find the hand in this frame
  const lm = result.landmarks && result.landmarks[0];              // 21 points, or nothing
  if (lm) {                                                        // a hand is in view
    const P = (i) => ({ x: W - (dx + lm[i].x * dw), y: dy + lm[i].y * dh }); // landmark to mirrored stage pixels
    const wrist = P(0), middle = P(9), index = P(5), pinky = P(17); // the points that frame the back of the hand
    const target = {
      x: wrist.x + (middle.x - wrist.x) * 0.55,                    // a little past halfway to the knuckles
      y: wrist.y + (middle.y - wrist.y) * 0.55,                    // same for y
      angle: Math.atan2(middle.y - wrist.y, middle.x - wrist.x) + Math.PI / 2, // design's up toward the fingers
      size: Math.hypot(index.x - pinky.x, index.y - pinky.y) * 1.25, // as wide as the knuckles, and a bit more
    };
    if (!state.hand) state.hand = target;                          // first sighting: jump straight there
    const k = 0.35;                                                // smoothing so it doesn't jitter
    state.hand.x += (target.x - state.hand.x) * k;                 // ease x
    state.hand.y += (target.y - state.hand.y) * k;                 // ease y
    state.hand.size += (target.size - state.hand.size) * k;        // ease size
    state.hand.angle += wrapAngle(target.angle - state.hand.angle) * k; // ease rotation the short way round
    state.lostAt = now;                                            // seen just now
  } else if (state.hand && now - state.lostAt > 600) {             // gone for more than a moment
    state.hand = null;                                             // stop drawing on empty air
    say('Hold up the back of your hand.');                         // gentle nudge
  }
  if (state.hand && art) {                                         // draw the piece on the hand
    const size = state.hand.size * state.size;                     // slider still applies
    ctx.save();                                                    // isolate
    ctx.translate(state.hand.x, state.hand.y);                     // move to the back of the hand
    ctx.rotate(state.hand.angle);                                  // turn with the hand
    ctx.globalCompositeOperation = 'multiply';                     // ink in the skin
    ctx.globalAlpha = 0.9;                                         // a little skin through it
    ctx.drawImage(art, -size / 2, -size / 2, size, size);          // place it
    ctx.restore();                                                 // undo
  }
}

// ---------- helpers ----------
function say(msg) { status.textContent = msg; }                    // update the live status line
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }    // keep v between a and b
function wrapAngle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); } // shortest signed angle
function shade(hex, amt) {                                         // lighten (+) or darken (-) a hex color
  const n = parseInt(hex.slice(1), 16);                            // hex to number
  const f = (c) => clamp(Math.round(c + (amt > 0 ? (255 - c) : c) * amt), 0, 255); // move toward white or black
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);     // each channel
  return `rgb(${r},${g},${b})`;                                    // CSS color
}

// ---------- open-now badges (desktop + mobile drawer) ----------
// The shop's own Facebook says walk-ins any day, 2 to 8 PM. Times are New York time.
const badges = document.querySelectorAll('[data-open-badge]');
function updateBadge() {
  const ny = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const h = ny.getHours() + ny.getMinutes() / 60;
  const open = h >= 14 && h < 20;
  const label = open ? 'Open now until 8 PM' : (h < 14 ? 'Opens today at 2 PM' : 'Opens tomorrow at 2 PM');
  for (const b of badges) {
    b.textContent = label;
    b.classList.toggle('is-open', open);
  }
}
updateBadge();
setInterval(updateBadge, 60000);

// ---------- accessible mobile menu disclosure ----------
const menuBtn = document.getElementById('menu-btn');
const mobileDrawer = document.getElementById('mobile-drawer');
if (menuBtn && mobileDrawer) {
  const setMenuOpen = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
  };
  menuBtn.addEventListener('click', () => {
    setMenuOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
  });
  mobileDrawer.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenuOpen(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuBtn.focus();
    }
  });
}
