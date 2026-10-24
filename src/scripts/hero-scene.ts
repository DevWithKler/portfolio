import * as THREE from 'three';
import { keyPosition } from '../lib/keyboard';

export interface HeroScene {
  /** Animate a keystroke for this character. */
  press(ch: string): void;
  /** Text shown on the monitor, one entry per line. */
  setScreen(lines: string[], caret: boolean): void;
  /** Stop rendering and free GPU resources. */
  destroy(): void;
}

const PITCH = 0.085;
const KB_X = 0.55;
const KEY_Y = 0.865;
const UP = new THREE.Vector3(0, 1, 0);

const keyWorld = (row: number, col: number) => new THREE.Vector3(KB_X + (1.5 - row) * PITCH, KEY_Y, (col - 4.5) * PITCH);

const mat = (color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, flatShading: true, ...extra });

function box(w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  return m;
}

function placeLimb(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
  const dir = b.clone().sub(a);
  const len = Math.max(dir.length(), 1e-4);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  m.scale.set(1, len, 1);
}

/** Two-bone IK: elbow position for a shoulder `s`, hand target `t`, segment lengths and a pole hint. */
function solveElbow(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) {
  const d = t.clone().sub(s);
  const dist = THREE.MathUtils.clamp(d.length(), 0.05, l1 + l2 - 0.002);
  const dir = d.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const side = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return s.clone().addScaledVector(dir, a).addScaledVector(side, h);
}

interface Hand {
  shoulder: THREE.Vector3;
  pole: THREE.Vector3;
  home: THREE.Vector3;
  cur: THREE.Vector3;
  goal: THREE.Vector3;
  down: number;
  upper: THREE.Mesh;
  fore: THREE.Mesh;
  elbow: THREE.Mesh;
  hand: THREE.Mesh;
}

export function createHeroScene(canvas: HTMLCanvasElement, stage: HTMLElement, animate: boolean): HeroScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(3.4, 2.3, 5.4);
  camera.lookAt(0.5, 1.2, 0);

  scene.add(new THREE.HemisphereLight(0xc7d2fe, 0x18181b, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 5, 4);
  scene.add(sun);
  const glow = new THREE.PointLight(0x22d3ee, 2.2, 3);
  glow.position.set(1.0, 1.2, 0.5);
  scene.add(glow);
  const rim = new THREE.PointLight(0x818cf8, 6, 6);
  rim.position.set(-2, 2.5, -1.5);
  scene.add(rim);

  // Floor ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.3, 2.38, 64),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0.4, 0.01, 0);
  scene.add(ring);
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(2.3, 64),
    new THREE.MeshBasicMaterial({ color: 0x111116, transparent: true, opacity: 0.85 }),
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(0.4, 0.005, 0);
  scene.add(disc);

  // Desk
  scene.add(box(2.4, 0.12, 1.6, 0x23232b, 1.1, 0.75, 0));
  for (const [x, z] of [[0.05, 0.7], [0.05, -0.7], [2.15, 0.7], [2.15, -0.7]]) scene.add(box(0.1, 0.7, 0.1, 0x18181d, x, 0.35, z));

  // Chair
  scene.add(box(0.85, 0.1, 0.85, 0x2e2e38, -0.25, 0.5, 0));
  scene.add(box(0.1, 0.95, 0.85, 0x2e2e38, -0.72, 1.0, 0));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 12), mat(0x18181d));
  post.position.set(-0.25, 0.25, 0);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 5), mat(0x18181d));
  base.position.set(-0.25, 0.04, 0);
  scene.add(post, base);

  // Typist
  const typist = new THREE.Group();
  scene.add(typist);
  const hoodie = 0x4f46e5;
  const skin = 0xf2c9a5;
  const torso = box(0.5, 0.85, 0.78, hoodie, -0.3, 1.1, 0);
  torso.rotation.z = -0.1;
  typist.add(torso);
  typist.add(box(0.2, 0.3, 0.5, 0x3730a3, -0.55, 1.45, 0)); // hood

  const head = new THREE.Group();
  head.position.set(-0.14, 1.78, 0);
  typist.add(head);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), mat(skin, { flatShading: false }));
  head.add(face);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mat(0x1b1b22, { flatShading: false }),
  );
  hair.rotation.z = 0.25;
  hair.position.set(-0.02, 0.03, 0);
  head.add(hair);
  for (const [x, y, z] of [[0.05, 0.3, 0.1], [-0.05, 0.31, -0.08], [0.12, 0.26, -0.15], [-0.12, 0.27, 0.14]]) {
    const tuft = box(0.09, 0.09, 0.09, 0x1b1b22, x, y, z);
    tuft.rotation.set(x * 4, y * 3, z * 5);
    head.add(tuft);
  }
  for (const z of [-0.1, 0.1]) {
    const lens = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20), mat(0x0b0b0f));
    lens.rotation.y = Math.PI / 2;
    lens.position.set(0.255, 0.04, z);
    head.add(lens);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), mat(0x0b0b0f));
    eye.position.set(0.255, 0.04, z);
    head.add(eye);
  }
  head.add(box(0.012, 0.012, 0.09, 0x0b0b0f, 0.255, 0.05, 0));
  head.add(box(0.05, 0.07, 0.04, 0xe3b48f, 0.27, -0.02, 0)); // nose
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 8, 24, Math.PI), mat(0x22d3ee));
  band.rotation.y = Math.PI / 2;
  band.position.y = 0.02;
  head.add(band);
  for (const z of [-0.31, 0.31]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16), mat(0x22d3ee));
    cup.rotation.x = Math.PI / 2;
    cup.position.set(0, 0.0, z);
    head.add(cup);
  }

  // Legs
  const jeans = 0x1e293b;
  for (const z of [-0.17, 0.17]) {
    typist.add(box(0.62, 0.18, 0.2, jeans, 0.02, 0.64, z));
    typist.add(box(0.18, 0.5, 0.2, jeans, 0.3, 0.36, z));
    typist.add(box(0.32, 0.1, 0.22, 0xe4e4e7, 0.38, 0.06, z));
  }

  // Arms
  const limbMat = hoodie;
  const hands: Hand[] = [-1, 1].map((side) => {
    const mk = (thick: number, color: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(thick, 1, thick), mat(color));
      typist.add(m);
      return m;
    };
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), mat(limbMat));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), mat(skin, { flatShading: false }));
    typist.add(elbow, hand);
    const home = new THREE.Vector3(KB_X + 0.02, 1.0, side * 0.26);
    return {
      shoulder: new THREE.Vector3(-0.28, 1.42, side * 0.42),
      pole: new THREE.Vector3(-0.4, -1, side * 0.9),
      home,
      cur: home.clone(),
      goal: home.clone(),
      down: 0,
      upper: mk(0.14, limbMat),
      fore: mk(0.12, limbMat),
      elbow,
      hand,
    };
  });

  // Keyboard
  scene.add(box(0.42, 0.04, 1.0, 0x15151a, KB_X + 0.02, 0.83, 0));
  const keys = new Map<string, THREE.Mesh>();
  const addKey = (id: string, row: number, col: number, wide = 1) => {
    const k = new THREE.Mesh(new THREE.BoxGeometry(PITCH * 0.78, 0.03, PITCH * 0.78 * wide + (wide - 1) * PITCH * 0.22), mat(0x2f2f3a));
    k.position.copy(keyWorld(row, col));
    scene.add(k);
    keys.set(id, k);
  };
  for (let c = 0; c < 10; c++) addKey(`0:${c}`, 0, c);
  for (let c = 0; c < 9; c++) addKey(`1:${c + 0.5}`, 1, c + 0.5);
  for (let c = 0; c < 9; c++) addKey(`2:${c + 1}`, 2, c + 1);
  addKey('3:4.5', 3, 4.5, 5);
  const pressedKeys: { mesh: THREE.Mesh; t: number }[] = [];

  // Monitor with a canvas texture
  const monitor = new THREE.Group();
  monitor.position.set(1.4, 0.81, 0.1);
  monitor.rotation.y = -0.55;
  monitor.scale.setScalar(1.2);
  scene.add(monitor);
  monitor.add(box(0.1, 0.4, 0.1, 0x18181d, -0.04, 0.2, 0));
  monitor.add(box(0.5, 0.03, 0.4, 0x18181d, -0.04, 0.015, 0));
  const bezel = box(1.42, 0.92, 0.06, 0x0b0b0f, 0, 0.88, 0);
  monitor.add(bezel);

  const sc = document.createElement('canvas');
  sc.width = 1024;
  sc.height = 640;
  const ctx = sc.getContext('2d')!;
  const tex = new THREE.CanvasTexture(sc);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.825), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(0, 0.88, 0.032);
  monitor.add(screen);

  let screenLines: string[] = [];
  let screenCaret = true;
  const drawScreen = () => {
    ctx.fillStyle = '#0b0f19';
    ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 1024, 64);
    ['#f87171', '#fbbf24', '#34d399'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(40 + i * 36, 32, 11, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#71717a';
    ctx.font = '28px ui-monospace, Menlo, monospace';
    ctx.fillText('prabhjot.dev', 400, 42);
    ctx.font = 'bold 54px ui-monospace, Menlo, monospace';
    const lines = screenLines.length ? screenLines : [''];
    lines.forEach((line, i) => {
      ctx.fillStyle = i === 0 ? '#e4e4e7' : '#22d3ee';
      ctx.fillText(line, 48, 190 + i * 96);
    });
    if (screenCaret) {
      const last = lines.length - 1;
      const w = ctx.measureText(lines[last]).width;
      ctx.fillStyle = '#34d399';
      ctx.fillRect(48 + w + 6, 190 + last * 96 - 46, 26, 56);
    }
    tex.needsUpdate = true;
  };
  drawScreen();

  // Resize
  const resize = () => {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(() => {
    resize();
    renderer.render(scene, camera);
  });
  ro.observe(stage);
  resize();

  const updateArms = (dt: number) => {
    for (const h of hands) {
      h.down = Math.max(0, h.down - dt);
      const hover = h.goal.y + (h.down > 0 ? -0.075 : 0);
      const k = 1 - Math.exp(-dt * 24);
      h.cur.x += (h.goal.x - h.cur.x) * k;
      h.cur.z += (h.goal.z - h.cur.z) * k;
      h.cur.y += (hover - h.cur.y) * (1 - Math.exp(-dt * 40));
      const elbow = solveElbow(h.shoulder, h.cur, 0.5, 0.5, h.pole);
      placeLimb(h.upper, h.shoulder, elbow);
      placeLimb(h.fore, elbow, h.cur);
      h.elbow.position.copy(elbow);
      h.hand.position.copy(h.cur);
    }
  };

  let nod = 0;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible || document.hidden) return;
    const t = now / 1000;
    nod *= Math.exp(-dt * 10);
    head.rotation.z = -0.05 - nod + Math.sin(t * 1.4) * 0.012;
    head.rotation.y = -0.2 + Math.sin(t * 0.7) * 0.04;
    typist.position.y = Math.sin(t * 1.6) * 0.006;
    for (let i = pressedKeys.length - 1; i >= 0; i--) {
      const p = pressedKeys[i];
      p.t -= dt;
      if (p.t <= 0) {
        p.mesh.position.y = KEY_Y;
        (p.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
        pressedKeys.splice(i, 1);
      }
    }
    ring.material.opacity = 0.4 + Math.sin(t * 2) * 0.1;
    if (Math.floor(t * 2) % 2 !== (screenCaret ? 0 : 1)) {
      screenCaret = !screenCaret;
      drawScreen();
    }
    updateArms(dt);
    renderer.render(scene, camera);
  };

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
  });
  io.observe(stage);

  updateArms(0.016);
  renderer.render(scene, camera);
  if (animate) raf = requestAnimationFrame(frame);

  return {
    press(ch) {
      const pos = keyPosition(ch);
      if (!pos) return;
      const hand = hands[pos.col < 4.5 ? 0 : 1];
      const target = keyWorld(pos.row, pos.col);
      hand.goal.set(target.x, 1.0, target.z);
      hand.down = 0.09;
      nod = 0.05;
      const key = keys.get(`${pos.row}:${pos.col}`);
      if (key) {
        key.position.y = KEY_Y - 0.014;
        (key.material as THREE.MeshStandardMaterial).emissive.setHex(0x22d3ee);
        pressedKeys.push({ mesh: key, t: 0.12 });
      }
    },
    setScreen(lines, caret) {
      screenLines = lines;
      screenCaret = caret;
      drawScreen();
      if (!animate) renderer.render(scene, camera);
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
    },
  };
}
