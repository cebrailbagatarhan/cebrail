/*
 * Optional WebGL layer for the portfolio (three.js).
 * - Hero: a slowly turning dotted globe (Natural Earth land) with an
 *   atmosphere glow and light travelling along arcs from Antalya. Drag to spin.
 * - Lab: an illustrative loss surface with two runs descending into
 *   different minima (JEPA off reaches the deeper basin).
 * The page is complete without this file: if WebGL is missing or anything
 * fails, the original SVG art stays in place. With reduced motion a single
 * still frame is drawn.
 */
import {
  AdditiveBlending, BackSide, NormalBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group,
  IcosahedronGeometry, Line, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  PerspectiveCamera, Points, Scene, ShaderMaterial, SphereGeometry,
  Sprite, SpriteMaterial, Vector3, WebGLRenderer, WireframeGeometry,
} from "three";
import { LAND_COUNT, LAND_POINTS } from "./land-points.js";

const LIME = new Color("#c9f56f");
const AQUA = new Color("#6fe3d6");
const VIOLET = new Color("#a99bff");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const smallScreen = window.matchMedia("(max-width: 560px)").matches;

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch (_) {
    return false;
  }
}

let glowTexture = null;
function glow() {
  if (glowTexture) return glowTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  glowTexture = new CanvasTexture(canvas);
  return glowTexture;
}

function glowSprite(color, scale, opacity) {
  const sprite = new Sprite(new SpriteMaterial({
    map: glow(), color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false,
  }));
  sprite.scale.setScalar(scale);
  return sprite;
}

/* Soft round points with per-point colour, size and alpha. */
function pointMaterial(pixelRatio, baseSize) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: pixelRatio }, uSize: { value: baseSize } },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aPhase;
      attribute float aAlpha;
      attribute float aScale;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSize;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float twinkle = 0.72 + 0.28 * sin(uTime * 1.4 + aPhase);
        gl_PointSize = uSize * aScale * uPixelRatio * twinkle / -mv.z;
        gl_Position = projectionMatrix * mv;
        vColor = aColor;
        vAlpha = aAlpha * twinkle;
      }`,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vColor, a * a * vAlpha);
      }`,
  });
}

/* Shared canvas, renderer, resize, visibility and animation loop. */
function mount(host, build, { insertBefore = null } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "webgl-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.insertBefore(canvas, insertBefore);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  const update = build({ scene, camera, pixelRatio, host });

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!running) draw();
  };

  let running = false;
  let visible = true;
  let frame = 0;
  let last = performance.now();
  let time = 3.2; // start from the same settled state as the still frame
  const draw = () => renderer.render(scene, camera);
  const tick = (now) => {
    frame = 0;
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    time += dt;
    update(time, dt);
    draw();
    if (running) frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    const shouldRun = visible && !document.hidden && !reducedMotion.matches;
    if (shouldRun && !running) {
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && running) {
      running = false;
      cancelAnimationFrame(frame);
    }
  };

  new ResizeObserver(resize).observe(host);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    sync();
  }, { rootMargin: "120px" }).observe(host);
  document.addEventListener("visibilitychange", sync);
  reducedMotion.addEventListener("change", () => {
    sync();
    if (!running) { update(time, 0); draw(); }
  });

  resize();
  update(time, 0); // a settled still frame for reduced motion and the first paint
  draw();
  sync();
  return canvas;
}

/* ---------------------------------------------------------------- hero globe */
const DEG = Math.PI / 180;
const HUB = [36.9, 30.7]; // Antalya
const DESTINATIONS = [
  [52.5, 13.4], [51.5, -0.1], [40.7, -74.0], [37.8, -122.4],
  [35.7, 139.7], [25.2, 55.3], [1.35, 103.8], [-1.3, 36.8],
];

function latLon(lat, lon, r, out = new Vector3()) {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return out.set(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function decodeLand() {
  const bin = atob(LAND_POINTS);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return new Int16Array(bytes.buffer);
}

function globeScene({ scene, camera, pixelRatio, host }) {
  const R = 1.5;
  camera.position.set(0, 0, 6.6);
  const tilt = new Group();
  tilt.rotation.set(0.36, 0, -0.16);
  tilt.position.y = 0.08;
  scene.add(tilt);
  const spin = new Group();
  tilt.add(spin);

  // Ocean body with a soft rim light; it also hides dots on the far side.
  const body = new Mesh(new SphereGeometry(R * 0.995, 72, 54), new ShaderMaterial({
    transparent: true,
    uniforms: { uBase: { value: new Color("#07120d") }, uRim: { value: AQUA.clone() } },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uBase;
      uniform vec3 uRim;
      varying vec3 vNormal;
      void main() {
        float rim = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.6);
        gl_FragColor = vec4(uBase + uRim * rim * 0.32, 0.95);
      }`,
  }));
  body.renderOrder = 0;
  spin.add(body);

  // Atmosphere halo
  const atmosphere = new Mesh(new SphereGeometry(R * 1.13, 64, 48), new ShaderMaterial({
    side: BackSide,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uColor: { value: AQUA.clone().lerp(LIME, 0.25) } },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec3 vNormal;
      void main() {
        float i = pow(max(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.4);
        gl_FragColor = vec4(uColor, 1.0) * i * 0.75;
      }`,
  }));
  tilt.add(atmosphere);

  // Graticule every 30 degrees
  const grid = [];
  const v = new Vector3();
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -90; lat < 90; lat += 3) {
      grid.push(latLon(lat, lon, R * 1.002).clone(), latLon(lat + 3, lon, R * 1.002).clone());
    }
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += 3) {
      grid.push(latLon(lat, lon, R * 1.002).clone(), latLon(lat, lon + 3, R * 1.002).clone());
    }
  }
  spin.add(new LineSegments(new BufferGeometry().setFromPoints(grid),
    new LineBasicMaterial({ color: AQUA, transparent: true, opacity: 0.07, depthWrite: false })));

  // Land dots
  const land = decodeLand();
  const step = smallScreen ? 2 : 1;
  const n = Math.floor(LAND_COUNT / step);
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const phase = new Float32Array(n);
  const alpha = new Float32Array(n);
  const scale = new Float32Array(n);
  const c = new Color();
  for (let k = 0; k < n; k += 1) {
    const i = k * step;
    const lat = land[i * 2] / 100;
    const lon = land[i * 2 + 1] / 100;
    latLon(lat, lon, R * 1.004, v);
    pos.set([v.x, v.y, v.z], k * 3);
    c.copy(AQUA).lerp(LIME, Math.min(1, Math.max(0, (lat + 10) / 70)));
    if (Math.random() < 0.06) c.lerp(VIOLET, 0.75);
    col.set([c.r, c.g, c.b], k * 3);
    phase[k] = Math.random() * Math.PI * 2;
    alpha[k] = 0.55 + Math.random() * 0.45;
    scale[k] = 0.7 + Math.random() * 0.5;
  }
  const dotsGeometry = new BufferGeometry();
  dotsGeometry.setAttribute("position", new BufferAttribute(pos, 3));
  dotsGeometry.setAttribute("aColor", new BufferAttribute(col, 3));
  dotsGeometry.setAttribute("aPhase", new BufferAttribute(phase, 1));
  dotsGeometry.setAttribute("aAlpha", new BufferAttribute(alpha, 1));
  dotsGeometry.setAttribute("aScale", new BufferAttribute(scale, 1));
  const dotMaterial = pointMaterial(pixelRatio, smallScreen ? 28 : 24);
  dotMaterial.blending = NormalBlending; // keeps the continents crisp
  const dots = new Points(dotsGeometry, dotMaterial);
  dots.renderOrder = 1;
  spin.add(dots);

  // Faint outer star field for depth
  const starCount = smallScreen ? 220 : 420;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starPhase = new Float32Array(starCount);
  const starAlpha = new Float32Array(starCount);
  const starScale = new Float32Array(starCount);
  for (let i = 0; i < starCount; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const b = Math.acos(Math.random() * 2 - 1);
    const r = 3.2 + Math.random() * 2.4;
    starPos.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a) - 1.5], i * 3);
    c.copy(LIME).lerp(AQUA, Math.random());
    starCol.set([c.r, c.g, c.b], i * 3);
    starPhase[i] = Math.random() * 6.28;
    starAlpha[i] = 0.2 + Math.random() * 0.4;
    starScale[i] = 0.5 + Math.random() * 0.8;
  }
  const starGeometry = new BufferGeometry();
  starGeometry.setAttribute("position", new BufferAttribute(starPos, 3));
  starGeometry.setAttribute("aColor", new BufferAttribute(starCol, 3));
  starGeometry.setAttribute("aPhase", new BufferAttribute(starPhase, 1));
  starGeometry.setAttribute("aAlpha", new BufferAttribute(starAlpha, 1));
  starGeometry.setAttribute("aScale", new BufferAttribute(starScale, 1));
  const starMaterial = pointMaterial(pixelRatio, 34);
  const stars = new Points(starGeometry, starMaterial);
  scene.add(stars);

  // Arcs from Antalya with travelling light
  const hub = latLon(HUB[0], HUB[1], R);
  const SEG = 72;
  const arcs = DESTINATIONS.map(([lat, lon], index) => {
    const end = latLon(lat, lon, R);
    const a = hub.clone().normalize();
    const b = end.clone().normalize();
    const angle = a.angleTo(b);
    const lift = 0.05 + angle * 0.15;
    const points = [];
    for (let i = 0; i <= SEG; i += 1) {
      const t = i / SEG;
      const p = new Vector3().copy(a).multiplyScalar(Math.sin((1 - t) * angle))
        .addScaledVector(b, Math.sin(t * angle)).divideScalar(Math.sin(angle)).normalize();
      p.multiplyScalar(R * (1 + lift * Math.sin(Math.PI * t)));
      points.push(p);
    }
    const geometry = new BufferGeometry().setFromPoints(points);
    const base = new Line(geometry, new LineBasicMaterial({ color: AQUA, transparent: true, opacity: 0.16, depthWrite: false }));
    const glowLine = new Line(geometry, new LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.95, depthWrite: false }));
    const head = glowSprite(LIME, 0.32, 0.9);
    const target = glowSprite(AQUA, 0.22, 0.5);
    target.position.copy(end).multiplyScalar(1.01);
    spin.add(base, glowLine, head, target);
    return { points, glowLine, head, target, offset: index * 0.37, speed: 0.32 + (index % 3) * 0.05 };
  });

  // Pulsing rings at the hub
  const hubGlow = glowSprite(LIME, 0.5, 0.95);
  hubGlow.position.copy(hub).multiplyScalar(1.01);
  spin.add(hubGlow);
  const circle = [];
  for (let i = 0; i < 48; i += 1) {
    const t0 = i / 48 * Math.PI * 2;
    const t1 = (i + 1) / 48 * Math.PI * 2;
    circle.push(new Vector3(Math.cos(t0), Math.sin(t0), 0), new Vector3(Math.cos(t1), Math.sin(t1), 0));
  }
  const circleGeometry = new BufferGeometry().setFromPoints(circle);
  const rings = [0, 0.5].map((delay) => {
    const ring = new LineSegments(circleGeometry, new LineBasicMaterial({ color: LIME, transparent: true, opacity: 0 }));
    ring.position.copy(hub).multiplyScalar(1.006);
    ring.lookAt(hub.clone().multiplyScalar(2));
    spin.add(ring);
    return { ring, delay };
  });

  // Face Turkey slightly left of centre, then turn slowly eastwards.
  const facing = latLon(0, HUB[1], 1);
  const baseSpin = -Math.atan2(facing.x, facing.z) - 0.55;

  // Drag to spin (horizontal), with inertia; vertical scrolling stays free.
  let dragging = false;
  let lastX = 0;
  let dragOffset = 0;
  let velocity = 0;
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
  host.style.touchAction = "pan-y";
  host.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    host.setPointerCapture?.(event.pointerId);
  });
  host.addEventListener("pointermove", (event) => {
    const box = host.getBoundingClientRect();
    parallax.tx = ((event.clientX - box.left) / box.width - 0.5) * 2;
    parallax.ty = ((event.clientY - box.top) / box.height - 0.5) * 2;
    if (!dragging) return;
    const dx = (event.clientX - lastX) / box.width;
    lastX = event.clientX;
    dragOffset += dx * 3.2;
    velocity = dx * 3.2 * 60;
  });
  const release = () => { dragging = false; };
  host.addEventListener("pointerup", release);
  host.addEventListener("pointercancel", release);
  host.addEventListener("pointerleave", () => { parallax.tx = 0; parallax.ty = 0; });

  return (time, dt) => {
    dotMaterial.uniforms.uTime.value = time;
    starMaterial.uniforms.uTime.value = time;
    if (!dragging && dt) {
      dragOffset += velocity * dt;
      velocity *= Math.pow(0.04, dt);
    }
    spin.rotation.y = baseSpin + time * 0.07 + dragOffset;
    const ease = dt ? Math.min(1, dt * 3) : 1;
    parallax.x += (parallax.tx - parallax.x) * ease;
    parallax.y += (parallax.ty - parallax.y) * ease;
    tilt.rotation.x = 0.36 + parallax.y * 0.12;
    tilt.rotation.z = -0.16 - parallax.x * 0.06;
    stars.rotation.y = time * 0.01 + parallax.x * 0.08;

    arcs.forEach((arc) => {
      const cycle = Math.abs(time * arc.speed + arc.offset) % 1.6; // travel during 0..1, rest after
      const t = Math.min(cycle, 1);
      const headIndex = Math.round(t * SEG);
      const tail = Math.max(0, headIndex - 18);
      const visible = cycle <= 1.05;
      arc.glowLine.geometry.setDrawRange(tail, Math.max(0, headIndex - tail + 1));
      arc.glowLine.material.opacity = visible ? 0.95 : 0;
      arc.head.position.copy(arc.points[headIndex]);
      arc.head.material.opacity = visible ? 0.95 : 0;
      const arrive = cycle > 1 ? Math.max(0, 1 - (cycle - 1) / 0.5) : 0;
      arc.target.material.opacity = 0.35 + arrive * 0.6;
      arc.target.scale.setScalar(0.22 + arrive * 0.25);
    });
    rings.forEach(({ ring, delay }) => {
      const p = ((time * 0.55 + delay) % 1);
      ring.scale.setScalar(0.03 + p * 0.22);
      ring.material.opacity = (1 - p) * 0.85;
    });
    hubGlow.material.opacity = 0.75 + 0.2 * Math.sin(time * 3);
  };
}

/* ---------------------------------------------------------------- loss surface */
function height(x, z) {
  return 0.95
    - 1.25 * Math.exp(-((x - 1.55) ** 2 + (z + 0.25) ** 2) / 1.1)
    - 0.72 * Math.exp(-((x + 1.75) ** 2 + (z - 0.35) ** 2) / 0.85)
    + 0.09 * Math.sin(1.8 * x) * Math.cos(1.4 * z)
    + 0.018 * (x * x + z * z);
}

function descend(x, z, steps = 260, lr = 0.06) {
  const path = [];
  const e = 1e-3;
  for (let i = 0; i < steps; i += 1) {
    path.push(new Vector3(x, height(x, z) + 0.07, z));
    const gx = (height(x + e, z) - height(x - e, z)) / (2 * e);
    const gz = (height(x, z + e) - height(x, z - e)) / (2 * e);
    x -= lr * gx;
    z -= lr * gz;
  }
  return path;
}

function lossScene({ scene, camera }) {
  camera.fov = 36;
  camera.position.set(0, 2.55, 5.3);
  camera.lookAt(0, 0.3, 0.2);
  const root = new Group();
  scene.add(root);

  // Grid surface drawn as coloured line segments
  const W = 8.4, D = 4.6, NX = smallScreen ? 34 : 48, NZ = smallScreen ? 18 : 26;
  const verts = [];
  const cols = [];
  const c = new Color();
  const low = LIME.clone();
  const high = new Color("#3d6b4f");
  const pushVertex = (x, z) => {
    const y = height(x, z);
    verts.push(x, y, z);
    c.copy(low).lerp(high, Math.min(1, Math.max(0, (y + 0.35) / 1.25)));
    cols.push(c.r, c.g, c.b);
  };
  for (let iz = 0; iz <= NZ; iz += 1) {
    for (let ix = 0; ix < NX; ix += 1) {
      const z = -D / 2 + iz / NZ * D;
      pushVertex(-W / 2 + ix / NX * W, z);
      pushVertex(-W / 2 + (ix + 1) / NX * W, z);
    }
  }
  for (let ix = 0; ix <= NX; ix += 1) {
    for (let iz = 0; iz < NZ; iz += 1) {
      const x = -W / 2 + ix / NX * W;
      pushVertex(x, -D / 2 + iz / NZ * D);
      pushVertex(x, -D / 2 + (iz + 1) / NZ * D);
    }
  }
  const gridGeometry = new BufferGeometry();
  gridGeometry.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
  gridGeometry.setAttribute("color", new BufferAttribute(new Float32Array(cols), 3));
  root.add(new LineSegments(gridGeometry, new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.7 })));

  // Two runs: JEPA off finds the deeper basin, legacy JEPA settles higher.
  const runs = [
    { path: descend(0.35, 1.7), color: LIME, glowOpacity: 0.9 },
    { path: descend(-0.55, 1.6), color: new Color("#b7c7a4"), glowOpacity: 0.55 },
  ].map((run) => {
    const trailGeometry = new BufferGeometry().setFromPoints(run.path);
    trailGeometry.setDrawRange(0, 0);
    const trail = new Line(trailGeometry, new LineBasicMaterial({ color: run.color, transparent: true, opacity: 0.95 }));
    const ball = new Mesh(new SphereGeometry(0.085, 20, 14), new MeshBasicMaterial({ color: run.color }));
    const halo = glowSprite(run.color, 0.75, run.glowOpacity);
    root.add(trail, ball, halo);
    return { ...run, trail, ball, halo };
  });

  const CYCLE = 7;
  return (time) => {
    root.rotation.y = Math.sin(time * 0.18) * 0.22;
    const phaseTime = time % CYCLE;
    const progress = Math.min(1, phaseTime / 4.6);
    const eased = 1 - Math.pow(1 - progress, 2.2);
    runs.forEach((run) => {
      const idx = Math.max(1, Math.floor(eased * (run.path.length - 1)));
      const p = run.path[idx];
      run.ball.position.copy(p);
      run.halo.position.copy(p);
      run.trail.geometry.setDrawRange(0, idx + 1);
      const fade = phaseTime > CYCLE - 0.6 ? (CYCLE - phaseTime) / 0.6 : 1;
      run.trail.material.opacity = 0.95 * fade;
      run.ball.material.opacity = fade;
      run.ball.material.transparent = true;
      run.halo.material.opacity = run.glowOpacity * fade;
    });
  };
}

/* ---------------------------------------------------------------- start */
function start() {
  if (!webglAvailable()) return;
  try {
    const hero = document.querySelector('[data-webgl="hero"]');
    if (hero) {
      mount(hero, globeScene, { insertBefore: hero.firstChild });
      hero.classList.add("webgl-on");
    }
  } catch (error) {
    console.warn("Hero WebGL scene disabled:", error);
  }
  try {
    const loss = document.querySelector('[data-webgl="loss"]');
    if (loss) {
      loss.hidden = false;
      mount(loss.querySelector(".loss-canvas"), lossScene);
      loss.classList.add("webgl-on");
    }
  } catch (error) {
    const loss = document.querySelector('[data-webgl="loss"]');
    if (loss) loss.hidden = true;
    console.warn("Loss surface WebGL scene disabled:", error);
  }
}

if (document.readyState === "complete") start();
else window.addEventListener("load", start, { once: true });
