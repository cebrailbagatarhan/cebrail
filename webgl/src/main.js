/*
 * Optional WebGL layer for the portfolio (three.js).
 * - Hero: a token "embedding cloud" around a router core; two of eight experts
 *   light up at a time (top-2 MoE routing) and tokens fly to them.
 * - Lab: an illustrative loss surface with two runs descending into
 *   different minima (JEPA off reaches the deeper basin).
 * The page is complete without this file: if WebGL is missing or anything
 * fails, the original SVG art stays in place. With reduced motion a single
 * still frame is drawn.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group,
  IcosahedronGeometry, Line, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  OctahedronGeometry, PerspectiveCamera, Points, Scene, ShaderMaterial, SphereGeometry,
  Sprite, SpriteMaterial, Vector3, WebGLRenderer, WireframeGeometry,
} from "three";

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
  let time = 0;
  const draw = () => renderer.render(scene, camera);
  const tick = (now) => {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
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
    if (!running) { update(time + 3.2, 0); draw(); }
  });

  resize();
  update(3.2, 0); // a settled still frame for reduced motion and the first paint
  draw();
  sync();
  return canvas;
}

/* ---------------------------------------------------------------- hero */
function heroScene({ scene, camera, pixelRatio, host }) {
  camera.position.set(0, 0, 7.4);
  const root = new Group();
  scene.add(root);

  // Embedding cloud
  const count = smallScreen ? 950 : 1700;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const alpha = new Float32Array(count);
  const scale = new Float32Array(count);
  const c = new Color();
  for (let i = 0; i < count; i += 1) {
    let x = 0, y = 0, z = 0, len = 0;
    while (len < 1e-3) {
      x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; z = Math.random() * 2 - 1;
      len = Math.hypot(x, y, z);
      if (len > 1) len = 0;
    }
    const r = 2.05 + Math.pow(Math.random(), 1.8) * 1.25;
    pos.set([x / len * r, y / len * r * 0.92, z / len * r], i * 3);
    const t = (y / len + 1) / 2;
    c.copy(LIME).lerp(AQUA, t);
    if (Math.random() < 0.18) c.lerp(VIOLET, 0.7);
    col.set([c.r, c.g, c.b], i * 3);
    phase[i] = Math.random() * Math.PI * 2;
    alpha[i] = 0.35 + Math.random() * 0.55;
    scale[i] = 0.55 + Math.random() * 0.9;
  }
  const cloudGeometry = new BufferGeometry();
  cloudGeometry.setAttribute("position", new BufferAttribute(pos, 3));
  cloudGeometry.setAttribute("aColor", new BufferAttribute(col, 3));
  cloudGeometry.setAttribute("aPhase", new BufferAttribute(phase, 1));
  cloudGeometry.setAttribute("aAlpha", new BufferAttribute(alpha, 1));
  cloudGeometry.setAttribute("aScale", new BufferAttribute(scale, 1));
  const cloudMaterial = pointMaterial(pixelRatio, smallScreen ? 50 : 58);
  const cloud = new Points(cloudGeometry, cloudMaterial);
  root.add(cloud);

  // Router core
  const core = new LineSegments(
    new WireframeGeometry(new IcosahedronGeometry(0.62, 1)),
    new LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.85 }),
  );
  const inner = new LineSegments(
    new WireframeGeometry(new IcosahedronGeometry(0.34, 0)),
    new LineBasicMaterial({ color: AQUA, transparent: true, opacity: 0.7 }),
  );
  const coreGlow = glowSprite(LIME, 2.6, 0.55);
  root.add(coreGlow, core, inner);

  // Experts on a tilted ring
  const ring = new Group();
  ring.rotation.set(1.08, 0, 0.32);
  root.add(ring);
  const EXPERTS = 8;
  const radius = 1.62;
  const ringPoints = [];
  for (let i = 0; i <= 96; i += 1) {
    const a = i / 96 * Math.PI * 2;
    ringPoints.push(new Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  ring.add(new Line(new BufferGeometry().setFromPoints(ringPoints),
    new LineBasicMaterial({ color: AQUA, transparent: true, opacity: 0.18 })));

  const experts = [];
  for (let i = 0; i < EXPERTS; i += 1) {
    const a = i / EXPERTS * Math.PI * 2;
    const p = new Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    const body = new Mesh(new OctahedronGeometry(0.13), new MeshBasicMaterial({ color: AQUA, transparent: true, opacity: 0.55 }));
    body.position.copy(p);
    const halo = glowSprite(LIME, 0.9, 0);
    halo.position.copy(p);
    const spoke = new Line(new BufferGeometry().setFromPoints([new Vector3(), p]),
      new LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.08 }));
    ring.add(spoke, halo, body);
    experts.push({ body, halo, spoke, weight: 0, pulse: 0 });
  }

  // Tokens travelling from the router to the active experts
  const TOKENS = smallScreen ? 28 : 46;
  const tokenPos = new Float32Array(TOKENS * 3);
  const tokenCol = new Float32Array(TOKENS * 3);
  const tokenPhase = new Float32Array(TOKENS);
  const tokenAlpha = new Float32Array(TOKENS);
  const tokenScale = new Float32Array(TOKENS).fill(1.6);
  const tokens = [];
  for (let i = 0; i < TOKENS; i += 1) {
    tokenCol.set([LIME.r, LIME.g, LIME.b], i * 3);
    tokens.push({ live: false, t: 0, speed: 1, expert: 0, bend: new Vector3() });
  }
  const tokenGeometry = new BufferGeometry();
  tokenGeometry.setAttribute("position", new BufferAttribute(tokenPos, 3));
  tokenGeometry.setAttribute("aColor", new BufferAttribute(tokenCol, 3));
  tokenGeometry.setAttribute("aPhase", new BufferAttribute(tokenPhase, 1));
  tokenGeometry.setAttribute("aAlpha", new BufferAttribute(tokenAlpha, 1));
  tokenGeometry.setAttribute("aScale", new BufferAttribute(tokenScale, 1));
  const tokenMaterial = pointMaterial(pixelRatio, 64);
  ring.add(new Points(tokenGeometry, tokenMaterial));

  let active = [1, 6];
  let nextSwitch = 1.6;
  let spawnCarry = 0;
  const rand = (() => { let seed = 7; return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); })();
  const spawn = () => {
    const token = tokens.find((tk) => !tk.live);
    if (!token) return;
    token.live = true;
    token.t = 0;
    token.speed = 0.9 + Math.random() * 0.6;
    token.expert = active[Math.random() < 0.5 ? 0 : 1];
    token.bend.set((Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 1.4);
  };

  // Gentle pointer parallax
  const target = { x: 0, y: 0 };
  const art = host;
  art.addEventListener("pointermove", (event) => {
    const box = art.getBoundingClientRect();
    target.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
    target.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
  });
  art.addEventListener("pointerleave", () => { target.x = 0; target.y = 0; });

  const tmp = new Vector3();
  const mid = new Vector3();
  return (time, dt) => {
    cloudMaterial.uniforms.uTime.value = time;
    tokenMaterial.uniforms.uTime.value = time;
    cloud.rotation.y = time * 0.06;
    cloud.rotation.x = Math.sin(time * 0.05) * 0.12;
    core.rotation.set(time * 0.25, time * 0.35, 0);
    inner.rotation.set(-time * 0.4, time * 0.2, 0);
    coreGlow.material.opacity = 0.45 + 0.12 * Math.sin(time * 2.1);
    ring.rotation.z = 0.32 + time * 0.12;
    root.rotation.y += ((target.x * 0.35) - root.rotation.y) * Math.min(1, dt * 2.5 || 1);
    root.rotation.x += ((target.y * 0.22) - root.rotation.x) * Math.min(1, dt * 2.5 || 1);

    // Top-2 routing switches every ~1.6 s
    if (time > nextSwitch) {
      nextSwitch = time + 1.6;
      const first = Math.floor(rand() * EXPERTS);
      let second = Math.floor(rand() * (EXPERTS - 1));
      if (second >= first) second += 1;
      active = [first, second];
    }
    if (dt === 0) {
      // Still frame: show a settled routing state with tokens in flight.
      experts.forEach((e, i) => { e.weight = active.includes(i) ? 1 : 0; });
      tokens.forEach((tk, i) => {
        if (i < 10) { tk.live = true; tk.t = (i + 0.5) / 10; tk.expert = active[i % 2]; tk.bend.set(0.25 * (i % 3 - 1), 0.2, 0.3 * ((i % 4) - 1.5)); }
      });
    } else {
      spawnCarry += dt * (smallScreen ? 10 : 16);
      while (spawnCarry > 1) { spawn(); spawnCarry -= 1; }
    }

    experts.forEach((e, i) => {
      const goal = active.includes(i) ? 1 : 0;
      e.weight += (goal - e.weight) * (dt ? Math.min(1, dt * 6) : 1);
      e.pulse = Math.max(0, e.pulse - dt * 2.5);
      const w = Math.min(1, e.weight + e.pulse * 0.6);
      e.body.material.color.copy(AQUA).lerp(LIME, w);
      e.body.material.opacity = 0.45 + 0.55 * w;
      e.body.scale.setScalar(1 + 0.55 * w);
      e.body.rotation.y = time * 0.8 + i;
      e.halo.material.opacity = 0.75 * w;
      e.spoke.material.opacity = 0.06 + 0.45 * e.weight;
    });

    tokens.forEach((tk, i) => {
      if (tk.live && dt) {
        tk.t += dt * tk.speed;
        if (tk.t >= 1) { tk.live = false; experts[tk.expert].pulse = 1; }
      }
      const target3 = experts[tk.expert].body.position;
      if (tk.live) {
        mid.copy(target3).multiplyScalar(0.5).add(tk.bend);
        const t = tk.t;
        const a = (1 - t) * (1 - t);
        const b = 2 * (1 - t) * t;
        const cc = t * t;
        tmp.set(0, 0, 0).multiplyScalar(a).addScaledVector(mid, b).addScaledVector(target3, cc);
        tokenPos.set([tmp.x, tmp.y, tmp.z], i * 3);
        tokenAlpha[i] = Math.sin(Math.PI * t) * 0.95 + 0.05;
      } else {
        tokenAlpha[i] = 0;
      }
    });
    tokenGeometry.attributes.position.needsUpdate = true;
    tokenGeometry.attributes.aAlpha.needsUpdate = true;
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
      mount(hero, heroScene, { insertBefore: hero.firstChild });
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
