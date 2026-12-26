// Skin City Tattoos & Piercing — Full-Bleed 3D Parlor & Work-Lamp Gaussian Splatting Backdrop
// Renders depth-sorted 3D Gaussian splats in Three.js (WebGL):
// warm brass work-lamp dust motes, hectograph stencil-violet halos, and subtle sailor-crimson neon drift.
// Accessibility: Honors prefers-reduced-motion and syncs Pause motion buttons (WCAG 2.2 SC 2.2.2).

const canvas = document.getElementById('splat-bg');
const toggleBtns = Array.from(document.querySelectorAll('[data-motion-toggle]'));
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let paused = prefersReduced;

function syncMotionUI() {
  document.body.classList.toggle('motion-paused', paused);
  for (const btn of toggleBtns) {
    btn.setAttribute('aria-pressed', String(paused));
    btn.textContent = paused ? 'Resume motion' : 'Pause motion';
  }
}

syncMotionUI();
for (const btn of toggleBtns) {
  btn.addEventListener('click', () => {
    paused = !paused;
    syncMotionUI();
  });
}

if (canvas) {
  initParlorSplats().catch(() => {
    // Graceful fallback if WebGL is unavailable; Pause motion still freezes cursor lamp.
  });
}

async function initParlorSplats() {
  const THREE = await import('https://esm.sh/three@0.170.0');

  const isCompact = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d0c0b');
  scene.fog = new THREE.FogExp2('#0d0c0b', 0.055);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0, 0.1, 7.4);

  const splats = [];
  let seed = 19920287;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // tag: 0 = deep parlor backdrop haze, 1 = brass work-lamp dust motes, 2 = stencil-violet & crimson neon halos
  const pushSplat = (x, y, z, r, g, b, size, alpha, tag = 0) => {
    splats.push({ x, y, z, r, g, b, size, alpha, tag });
  };

  // 1. Subtle soot-and-brass atmospheric wash behind the bench
  const hazeCount = isCompact ? 380 : 680;
  for (let i = 0; i < hazeCount; i++) {
    const x = (rnd() - 0.5) * 19;
    const y = (rnd() - 0.5) * 11;
    const z = -4.2 + (rnd() - 0.5) * 1.6;
    const brassWash = Math.max(0, 1 - Math.hypot(x - 2.4, y - 1.2) / 6.2);
    const violetWash = Math.max(0, 1 - Math.hypot(x + 3.8, y + 1.4) / 5.4);
    pushSplat(
      x, y, z,
      0.08 + brassWash * 0.24 + violetWash * 0.12,
      0.06 + brassWash * 0.16 + violetWash * 0.08,
      0.05 + violetWash * 0.28,
      1.0 + rnd() * 1.4,
      0.16 + rnd() * 0.14,
      0
    );
  }

  // 2. Floating brass work-lamp dust motes catching warm tungsten light
  const moteCount = isCompact ? 180 : 340;
  for (let i = 0; i < moteCount; i++) {
    pushSplat(
      (rnd() - 0.5) * 14.5,
      (rnd() - 0.5) * 8.4,
      -1.2 + rnd() * 4.5,
      0.95,
      0.72 + rnd() * 0.18,
      0.28 + rnd() * 0.18,
      0.09 + rnd() * 0.20,
      0.24 + rnd() * 0.34,
      1
    );
  }

  // 3. Hectograph stencil-violet & sailor-crimson neon accent halos
  const haloCount = isCompact ? 90 : 170;
  for (let i = 0; i < haloCount; i++) {
    const isCrimson = rnd() < 0.42;
    pushSplat(
      (rnd() - 0.5) * 15,
      (rnd() - 0.5) * 8.8,
      -2.4 + rnd() * 3.8,
      isCrimson ? 0.90 : 0.66,
      isCrimson ? 0.18 : 0.52,
      isCrimson ? 0.16 : 0.98,
      0.20 + rnd() * 0.48,
      0.16 + rnd() * 0.24,
      2
    );
  }

  splats.sort((a, b) => a.z - b.z);

  const count = splats.length;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const tags = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const s = splats[i];
    positions[i * 3] = s.x;
    positions[i * 3 + 1] = s.y;
    positions[i * 3 + 2] = s.z;
    colors[i * 3] = s.r;
    colors[i * 3 + 1] = s.g;
    colors[i * 3 + 2] = s.b;
    sizes[i] = s.size;
    alphas[i] = s.alpha;
    tags[i] = s.tag;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geometry.setAttribute('aTag', new THREE.BufferAttribute(tags, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uPixelRatio: { value: renderer.getPixelRatio() },
      uTime: { value: 0 }
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aAlpha;
      attribute float aTag;
      uniform float uPixelRatio;
      uniform float uTime;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        vec3 pos = position;

        // Tag 1: slow warm dust motes drifting up under the bench lamp
        if (aTag > 0.5 && aTag < 1.5) {
          float span = 8.4;
          float speed = 0.16 + fract(abs(pos.x * 0.23 + pos.z * 0.31)) * 0.18;
          pos.y = mod(pos.y + uTime * speed + span * 0.5, span) - span * 0.5;
          pos.x += sin(uTime * 0.55 + pos.y * 0.7) * 0.12;
        }
        // Tag 2: gentle breathing neon & stencil halos
        if (aTag > 1.5) {
          pos.x += cos(uTime * 0.35 + pos.y * 0.6) * 0.10;
          pos.y += sin(uTime * 0.42 + pos.x * 0.5) * 0.08;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp((aSize * 290.0 * uPixelRatio) / max(-mvPosition.z, 0.6), 2.0, 190.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;
        float gauss = exp(-r2 * 18.5);
        gl_FragColor = vec4(vColor, gauss * vAlpha);
      }
    `
  });

  scene.add(new THREE.Points(geometry, material));

  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;
  const clock = new THREE.Clock();

  function resize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  }

  window.addEventListener('pointermove', (e) => {
    if (paused) return;
    targetX = ((e.clientX / window.innerWidth) * 2 - 1);
    targetY = -((e.clientY / window.innerHeight) * 2 - 1);
  });

  function renderFrame() {
    curX += (targetX - curX) * 0.06;
    curY += (targetY - curY) * 0.06;
    camera.position.x = curX * 0.85;
    camera.position.y = 0.1 + curY * 0.38;
    camera.lookAt(0, 0, -1.8);
    renderer.render(scene, camera);
  }

  function loop() {
    if (!paused) {
      material.uniforms.uTime.value = clock.getElapsedTime();
      renderFrame();
    }
    requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize);
  renderFrame();
  requestAnimationFrame(loop);
}
