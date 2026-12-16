/*
  The landing diorama: a couch on a floating island in a neon night, with Lemmy petting
  Ash, the gray cat (left), and Mia, the tabby-and-white cat (right). Everything is built from
  primitives in code; there are no model files or photos.

  createScene() returns a small controller: { exit(), dispose() }.
*/
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/* ───────────── palette (taken from the reference photos) ───────────── */
const C = {
  skin: "#efc6a2",
  hair: "#1c1817",
  frames: "#121212",
  tee: "#3c4535",
  shorts: "#b79d70",
  shoe: "#f1eee7",
  couch: "#8c8279",
  couchDark: "#766d65",
  plaidBase: "#ebe7e0",
  plaidLine: "#2a2a2a",
  fleece: "#6a6f75",
  gray: "#5b6269",
  grayDeep: "#5a6066",
  grayNose: "#3e4247",
  earInner: "#a08890",
  tabby: "#8a7966",
  tabbyStripe: "#2e2620",
  white: "#f6f3ee",
  pink: "#eba7a3",
  freckle: "#c98a4e",
  catEye: "#cfc86f",
  island: "#262048",
  rock: "#1a1533",
  neonPink: "#ff3d7f",
  neonCyan: "#3fd0ff",
  lamp: "#ffb46b",
};

const UP = new THREE.Vector3(0, 1, 0);
const TARGET = new THREE.Vector3(0, 1.05, 0);

/* ───────────── small helpers ───────────── */
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261216);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ───────────── textures drawn on canvas ───────────── */
function canvasTexture(w, h, draw, { srgb = true, wrap = false } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// Tabby body: sphere with its poles along the body (x). u wraps around the body:
// u=0 belly, 0.25 the side facing the camera, 0.5 spine. v runs tail (top rows) → head.
function tabbyBodyTexture() {
  return canvasTexture(1024, 512, (g, W, H) => {
    g.fillStyle = C.tabby;
    g.fillRect(0, 0, W, H);
    // fur speckle
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = rand() > 0.5 ? "rgba(255,240,220,0.06)" : "rgba(30,20,10,0.08)";
      g.fillRect(rand() * W, rand() * H, 2 + rand() * 6, 1 + rand() * 2);
    }
    // stripes around the body
    g.strokeStyle = C.tabbyStripe;
    g.lineCap = "round";
    for (let i = 0; i < 17; i++) {
      const y0 = ((i + 0.5) / 17) * H + (rand() - 0.5) * 10;
      g.lineWidth = 7 + rand() * 9;
      g.globalAlpha = 0.78;
      g.beginPath();
      for (let x = 0; x <= W; x += 16) {
        const y = y0 + Math.sin(x * 0.018 + i) * 9 + Math.sin(x * 0.05) * 3;
        x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    // darker spine
    const spine = g.createLinearGradient(W * 0.42, 0, W * 0.58, 0);
    spine.addColorStop(0, "rgba(40,30,22,0)");
    spine.addColorStop(0.5, "rgba(40,30,22,0.55)");
    spine.addColorStop(1, "rgba(40,30,22,0)");
    g.fillStyle = spine;
    g.fillRect(W * 0.42, 0, W * 0.16, H);
    // white belly and chest, with a wavy edge; the tabby hip patch reaches further down near the tail
    g.fillStyle = C.white;
    g.beginPath();
    g.moveTo(0, 0);
    for (let y = 0; y <= H; y += 8) {
      const hip = y < H * 0.38 ? 0.12 : 0.3;
      g.lineTo((hip + Math.sin(y * 0.035) * 0.025) * W, y);
    }
    g.lineTo(0, H);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(W, 0);
    for (let y = 0; y <= H; y += 8) g.lineTo((0.84 + Math.sin(y * 0.03 + 1) * 0.02) * W, y);
    g.lineTo(W, H);
    g.closePath();
    g.fill();
  });
}

// Tabby head: default sphere, face toward +z at u=0.25. Tabby cap and eye patches,
// white blaze between the eyes, white muzzle.
function tabbyHeadTexture() {
  return canvasTexture(512, 256, (g, W, H) => {
    g.fillStyle = C.white;
    g.fillRect(0, 0, W, H);
    g.fillStyle = C.tabby;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(W, 0);
    g.lineTo(W, H * 0.62);
    // back of the head comes lower, the face side stops around the eyes
    for (let x = W; x >= 0; x -= 4) {
      const u = x / W;
      const face = Math.exp(-Math.pow((u - 0.25) / 0.13, 2));
      g.lineTo(x, H * (0.62 - face * 0.08));
    }
    g.closePath();
    g.fill();
    // white blaze up the middle of the face
    g.fillStyle = C.white;
    g.beginPath();
    g.moveTo(W * 0.25, H * 0.16);
    g.quadraticCurveTo(W * 0.262, H * 0.36, W * 0.288, H * 0.56);
    g.lineTo(W * 0.212, H * 0.56);
    g.quadraticCurveTo(W * 0.238, H * 0.36, W * 0.25, H * 0.16);
    g.fill();
    // muzzle
    g.beginPath();
    g.ellipse(W * 0.25, H * 0.6, W * 0.07, H * 0.09, 0, 0, Math.PI * 2);
    g.fill();
    // forehead stripes ("M")
    g.strokeStyle = C.tabbyStripe;
    g.lineCap = "round";
    g.globalAlpha = 0.75;
    for (const [x, w] of [
      [0.205, 4],
      [0.225, 3],
      [0.275, 3],
      [0.295, 4],
      [0.17, 5],
      [0.33, 5],
    ]) {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(W * x, H * 0.18);
      g.quadraticCurveTo(W * (x + (x < 0.25 ? -0.01 : 0.01)), H * 0.3, W * x, H * 0.42);
      g.stroke();
    }
    // stripes around the back of the head
    for (let i = 0; i < 8; i++) {
      const x = W * (0.45 + i * 0.065);
      g.lineWidth = 5 + rand() * 4;
      g.beginPath();
      g.moveTo(x, H * 0.12);
      g.quadraticCurveTo(x + 10, H * 0.35, x - 6, H * 0.58);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

function plaidTexture() {
  const t = canvasTexture(
    512,
    512,
    (g, W, H) => {
      g.fillStyle = C.plaidBase;
      g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(30,30,30,0.85)";
      for (const p of [60, 330]) {
        g.fillRect(p, 0, 70, H);
        g.fillRect(0, p, W, 70);
      }
      g.fillStyle = "rgba(20,20,20,0.55)";
      for (const p of [190, 210, 460, 480]) {
        g.fillRect(p, 0, 6, H);
        g.fillRect(0, p, W, 6);
      }
      // woven texture
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)";
        g.fillRect(rand() * W, rand() * H, 3, 1);
      }
    },
    { wrap: true }
  );
  t.repeat.set(1.6, 1.6);
  return t;
}

function rugTexture() {
  return canvasTexture(1024, 1024, (g, W, H) => {
    const cx = W / 2;
    const grad = g.createRadialGradient(cx, cx, 40, cx, cx, cx);
    grad.addColorStop(0, "#4a3a86");
    grad.addColorStop(0.65, "#2b2457");
    grad.addColorStop(1, "#1d1840");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(255,255,255,0.07)";
    g.lineWidth = 2;
    for (let r = 60; r < cx; r += 34) {
      g.beginPath();
      g.arc(cx, cx, r, 0, Math.PI * 2);
      g.stroke();
    }
    // terrazzo chips
    const chips = ["#ff6b9a", "#5fd4ff", "#ffd28a", "#ffffff"];
    for (let i = 0; i < 260; i++) {
      g.fillStyle = chips[i % chips.length];
      g.globalAlpha = 0.18 + rand() * 0.25;
      g.beginPath();
      g.ellipse(rand() * W, rand() * H, 3 + rand() * 9, 2 + rand() * 6, rand() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

function windowsTexture() {
  return canvasTexture(64, 256, (g, W, H) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, W, H);
    for (let y = 4; y < H; y += 10) {
      for (let x = 4; x < W; x += 10) {
        if (rand() < 0.32) {
          g.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.65})`;
          g.fillRect(x, y, 5, 6);
        }
      }
    }
  });
}

function glowSprite() {
  return canvasTexture(64, 64, (g, W) => {
    const r = W / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,255,255,0.6)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, W);
  });
}

function heartTexture() {
  return canvasTexture(128, 128, (g) => {
    g.shadowColor = "#ff2f6d";
    g.shadowBlur = 18;
    g.fillStyle = "#ff5c8a";
    g.beginPath();
    g.moveTo(64, 104);
    g.bezierCurveTo(10, 66, 22, 18, 64, 40);
    g.bezierCurveTo(106, 18, 118, 66, 64, 104);
    g.fill();
  });
}

function wordTexture(text, { font, color, w = 512, h = 160, stroke = false, letterSpacing = "0px" }) {
  return canvasTexture(w, h, (g, W, H) => {
    g.font = font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    if ("letterSpacing" in g) g.letterSpacing = letterSpacing;
    if (stroke) {
      g.strokeStyle = color;
      g.lineWidth = stroke;
      g.strokeText(text, W / 2, H / 2);
    } else {
      g.fillStyle = color;
      g.fillText(text, W / 2, H / 2);
    }
  });
}

function ringTextTexture() {
  const label = "LEMMY LIN  ✦  EMBEDDED SOFTWARE  ✦  ON-DEVICE AI  ✦  ASH & MIA  ✦  LANSING, MI  ✦  ";
  const t = canvasTexture(
    4096,
    128,
    (g, W, H) => {
      g.font = '700 58px Inter, "Helvetica Neue", Arial, sans-serif';
      if ("letterSpacing" in g) g.letterSpacing = "10px";
      g.fillStyle = "#ffffff";
      g.textBaseline = "middle";
      let x = 0;
      const step = g.measureText(label).width;
      while (x < W) {
        g.fillText(label, x, H / 2);
        x += step;
      }
    },
    { wrap: true }
  );
  return t;
}

/* ───────────── materials & meshes ───────────── */
function createKit() {
  const cache = new Map();
  const textures = [];
  const clay = (color, { rough = 0.82, sheen = 0, metal = 0, emissive, glow = 1, map } = {}) => {
    const key = [color, rough, sheen, metal, emissive, glow, map?.uuid].join("|");
    if (cache.has(key)) return cache.get(key);
    const opts = { color, roughness: rough, metalness: metal, map: map || null };
    const m = sheen
      ? new THREE.MeshPhysicalMaterial({
          ...opts,
          sheen,
          sheenRoughness: 0.55,
          sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.4),
        })
      : new THREE.MeshStandardMaterial(opts);
    if (emissive) {
      m.emissive = new THREE.Color(emissive);
      m.emissiveIntensity = glow;
    }
    cache.set(key, m);
    return m;
  };
  const mesh = (geo, mat, { cast = true, receive = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  };
  const tex = (t) => (textures.push(t), t);
  return { clay, mesh, tex, textures };
}

/* Cylinder from a to b (unit-height geometry, scaled). */
const _d = new THREE.Vector3();
function placeBetween(m, a, b) {
  _d.subVectors(b, a);
  const len = _d.length();
  m.position.copy(a).addScaledVector(_d, 0.5);
  m.quaternion.setFromUnitVectors(UP, _d.normalize());
  m.scale.set(1, Math.max(len, 1e-4), 1);
}

/* Two-bone IK: shoulder S, target T, bone lengths a/b, pole hint → elbow E, hand H. */
const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
function solveArm(S, T, a, b, pole, E, H) {
  _dir.subVectors(T, S);
  const d = Math.min(Math.max(_dir.length(), 0.05), a + b - 0.002);
  _dir.normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(a * a - along * along, 0));
  _pole.copy(pole).addScaledVector(_dir, -pole.dot(_dir)).normalize();
  E.copy(S).addScaledVector(_dir, along).addScaledVector(_pole, h);
  H.copy(S).addScaledVector(_dir, d);
}

/* ───────────── builders ───────────── */
function buildIsland(k) {
  const g = new THREE.Group();
  const top = k.mesh(new THREE.CylinderGeometry(3.4, 3.25, 0.4, 72), k.clay(C.island, { rough: 0.9 }));
  top.position.y = -0.2;
  g.add(top);
  const rug = k.mesh(new THREE.CircleGeometry(3.05, 72), k.clay("#ffffff", { rough: 0.95, map: k.tex(rugTexture()) }), {
    cast: false,
  });
  rug.rotation.x = -Math.PI / 2;
  rug.position.y = 0.004;
  g.add(rug);
  // low-poly rock underneath, flat shaded
  const rockGeo = new THREE.ConeGeometry(3.2, 2.6, 9, 3);
  rockGeo.rotateX(Math.PI);
  const pos = rockGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < 1.2) {
      pos.setX(i, pos.getX(i) * (0.85 + rand() * 0.3));
      pos.setZ(i, pos.getZ(i) * (0.85 + rand() * 0.3));
    }
  }
  rockGeo.computeVertexNormals();
  const rockMat = new THREE.MeshStandardMaterial({ color: C.rock, roughness: 1, flatShading: true });
  const rock = k.mesh(rockGeo, rockMat, { cast: false });
  rock.position.y = -1.7;
  g.add(rock);
  // neon rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.022, 8, 160),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(C.neonPink).multiplyScalar(2.2) })
  );
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const rim2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.27, 0.012, 8, 160),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(C.neonCyan).multiplyScalar(1.6) })
  );
  rim2.rotation.x = Math.PI / 2;
  rim2.position.y = -0.4;
  g.add(rim2);
  return g;
}

function buildCouch(k) {
  const g = new THREE.Group();
  const fab = k.clay(C.couch, { rough: 0.95, sheen: 0.35 });
  const fabD = k.clay(C.couchDark, { rough: 0.95, sheen: 0.35 });
  const base = k.mesh(new RoundedBoxGeometry(3.6, 0.36, 1.35, 4, 0.08), fabD);
  base.position.set(0, 0.3, 0);
  g.add(base);
  const legM = k.clay("#2a2420", { rough: 0.5 });
  for (const x of [-1.65, 1.65])
    for (const z of [-0.55, 0.55]) {
      const l = k.mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.14, 10), legM);
      l.position.set(x, 0.07, z);
      g.add(l);
    }
  for (const s of [-1, 1]) {
    const seat = k.mesh(new RoundedBoxGeometry(1.72, 0.22, 1.2, 4, 0.09), fab);
    seat.position.set(0.86 * s, 0.58, 0.06);
    g.add(seat);
    const back = k.mesh(new RoundedBoxGeometry(1.66, 0.64, 0.3, 4, 0.13), fab);
    back.position.set(0.86 * s, 1.02, -0.32);
    back.rotation.x = -0.14;
    g.add(back);
    const arm = k.mesh(new RoundedBoxGeometry(0.36, 0.68, 1.35, 4, 0.14), fabD);
    arm.position.set(1.98 * s, 0.62, 0);
    g.add(arm);
  }
  const backBase = k.mesh(new RoundedBoxGeometry(3.6, 0.82, 0.34, 4, 0.12), fabD);
  backBase.position.set(0, 0.86, -0.52);
  g.add(backBase);
  return g;
}

// A blanket: a subdivided plane laid on the seat, rumpled, draping over the front edge.
function blanket(k, mat, { w, d, seed = 1, drape = 0.55, rumple = 0.025 }) {
  const geo = new THREE.PlaneGeometry(w, d, 36, 28);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    let z = p.getZ(i);
    let y = Math.sin(x * 7 + seed) * rumple + Math.cos(z * 9 + seed * 2) * rumple * 0.8 + Math.sin((x + z) * 13) * rumple * 0.3;
    if (z > drape) {
      const over = z - drape;
      y -= over * 1.3;
      z = drape + over * 0.25;
    }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const m = k.mesh(geo, mat);
  m.material.side = THREE.DoubleSide;
  return m;
}

function buildPerson(k) {
  const g = new THREE.Group();
  const skin = k.clay(C.skin, { rough: 0.7 });
  const tee = k.clay(C.tee, { rough: 0.95, sheen: 0.4 });
  const shorts = k.clay(C.shorts, { rough: 0.9 });
  const hairM = k.clay(C.hair, { rough: 0.55 });
  const frames = k.clay(C.frames, { rough: 0.35 });
  const shoeM = k.clay(C.shoe, { rough: 0.6 });

  const hips = k.mesh(new THREE.SphereGeometry(0.27, 24, 16), shorts);
  hips.position.set(0, 0.84, 0.0);
  hips.scale.set(1.18, 0.72, 0.95);
  g.add(hips);

  const torso = k.mesh(new THREE.CapsuleGeometry(0.3, 0.42, 10, 24), tee);
  torso.position.set(0, 1.16, -0.04);
  torso.scale.set(1.1, 1, 0.8);
  torso.rotation.x = -0.07;
  g.add(torso);

  const neck = k.mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.2, 16), skin);
  neck.position.set(0, 1.66, -0.03);
  g.add(neck);

  // head on a pivot at the neck so it nods and turns naturally
  const pivot = new THREE.Group();
  pivot.position.set(0, 1.72, -0.03);
  g.add(pivot);
  const head = new THREE.Group();
  head.position.set(0, 0.3, 0.02);
  pivot.add(head);

  const skull = k.mesh(new THREE.SphereGeometry(0.4, 44, 30), skin);
  skull.scale.set(1, 0.98, 0.95);
  head.add(skull);
  const cap = k.mesh(new THREE.SphereGeometry(0.418, 44, 22, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM);
  cap.rotation.x = -0.34;
  cap.position.set(0, 0.025, -0.02);
  cap.scale.set(1.03, 1, 0.98);
  head.add(cap);
  const fringe = k.mesh(new THREE.SphereGeometry(0.2, 24, 16), hairM);
  fringe.position.set(0.06, 0.3, 0.22);
  fringe.scale.set(1.75, 0.55, 0.95);
  fringe.rotation.set(0.55, 0, -0.22);
  head.add(fringe);
  for (const s of [-1, 1]) {
    const ear = k.mesh(new THREE.SphereGeometry(0.075, 16, 12), skin);
    ear.position.set(0.395 * s, -0.03, -0.02);
    ear.scale.set(0.6, 1, 0.8);
    head.add(ear);
  }
  const eyes = [];
  const eyeM = k.clay("#151515", { rough: 0.3 });
  for (const s of [-1, 1]) {
    const e = k.mesh(new THREE.SphereGeometry(0.036, 16, 12), eyeM, { cast: false });
    e.position.set(0.14 * s, 0.0, 0.355);
    e.scale.set(0.85, 1.15, 0.5);
    head.add(e);
    eyes.push(e);
  }
  // glasses: two rounded-square frames, bridge, temples
  const shape = (w, h, r) => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const outer = shape(0.25, 0.205, 0.055);
  outer.holes.push(shape(0.19, 0.145, 0.035));
  const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.03, bevelEnabled: false, curveSegments: 6 });
  frameGeo.center();
  for (const s of [-1, 1]) {
    const f = k.mesh(frameGeo, frames, { cast: false });
    f.position.set(0.145 * s, 0.01, 0.395);
    f.rotation.y = 0.18 * s;
    head.add(f);
    const temple = k.mesh(new THREE.BoxGeometry(0.018, 0.02, 0.39), frames, { cast: false });
    temple.position.set(0.33 * s, 0.03, 0.185);
    temple.rotation.y = -0.314 * s;
    head.add(temple);
  }
  const bridge = k.mesh(new THREE.BoxGeometry(0.07, 0.024, 0.024), frames, { cast: false });
  bridge.position.set(0, 0.04, 0.41);
  head.add(bridge);
  const mouth = k.mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 20, Math.PI), k.clay("#7a3b33", { rough: 0.6 }), {
    cast: false,
  });
  mouth.rotation.set(-0.2, 0, Math.PI);
  mouth.position.set(0, -0.15, 0.365);
  head.add(mouth);
  const blushM = new THREE.MeshBasicMaterial({ color: "#ff8f8f", transparent: true, opacity: 0.28, depthWrite: false });
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), blushM);
    b.position.set(0.23 * s, -0.09, 0.31);
    b.scale.set(1, 0.6, 0.3);
    head.add(b);
  }

  // legs (static, seated)
  const cyl = (r, mat) => k.mesh(new THREE.CylinderGeometry(r, r, 1, 16), mat);
  const ball = (r, mat) => k.mesh(new THREE.SphereGeometry(r, 16, 12), mat);
  for (const s of [-1, 1]) {
    const hip = new THREE.Vector3(0.15 * s, 0.82, 0.08);
    const knee = new THREE.Vector3(0.19 * s, 0.8, 0.68);
    const ankle = new THREE.Vector3(0.2 * s, 0.17, 0.8);
    const thigh = cyl(0.15, shorts);
    placeBetween(thigh, hip, knee);
    g.add(thigh);
    const kneeBall = ball(0.1, skin);
    kneeBall.position.copy(knee);
    g.add(kneeBall);
    const shin = cyl(0.095, skin);
    placeBetween(shin, knee, ankle);
    g.add(shin);
    const shoe = k.mesh(new RoundedBoxGeometry(0.2, 0.14, 0.34, 3, 0.06), shoeM);
    shoe.position.set(0.2 * s, 0.08, 0.86);
    g.add(shoe);
  }

  // arms are posed every frame by IK
  const makeArm = () => {
    const parts = {
      shoulder: ball(0.105, tee),
      sleeve: cyl(0.105, tee),
      upper: cyl(0.074, skin),
      elbow: ball(0.074, skin),
      fore: cyl(0.07, skin),
      hand: k.mesh(new THREE.SphereGeometry(0.088, 18, 14), skin),
    };
    parts.hand.scale.set(1, 0.72, 1.18);
    Object.values(parts).forEach((p) => g.add(p));
    return parts;
  };
  const arms = { right: makeArm(), left: makeArm() };
  return { group: g, pivot, eyes, mouth, arms };
}

function poseArm(parts, S, E, H) {
  parts.shoulder.position.copy(S);
  const sleeveEnd = new THREE.Vector3().lerpVectors(S, E, 0.55);
  placeBetween(parts.sleeve, S, sleeveEnd);
  placeBetween(parts.upper, sleeveEnd, E);
  parts.elbow.position.copy(E);
  placeBetween(parts.fore, E, H);
  parts.hand.position.copy(H);
  parts.hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _d.subVectors(H, E).normalize());
}

/* Cat, built in local space: body along x, head at +x, face toward +z. */
function buildCat(k, kind) {
  const g = new THREE.Group();
  const tabby = kind === "tabby";
  const fur = tabby
    ? k.clay("#ffffff", { rough: 0.95, sheen: 0.6, map: k.tex(tabbyBodyTexture()) })
    : k.clay(C.gray, { rough: 0.92, sheen: 0.35 });
  const headFur = tabby ? k.clay("#ffffff", { rough: 0.95, sheen: 0.6, map: k.tex(tabbyHeadTexture()) }) : fur;
  const white = k.clay(C.white, { rough: 0.95, sheen: 0.5 });
  const earColor = tabby ? k.clay(C.tabby, { rough: 0.95, sheen: 0.5 }) : fur;
  const inner = k.clay(C.earInner, { rough: 0.9 });

  const bodyGeo = new THREE.SphereGeometry(1, 48, 32);
  bodyGeo.rotateZ(Math.PI / 2); // poles along x so texture stripes wrap around the body
  const body = k.mesh(bodyGeo, fur);
  body.scale.set(0.5, 0.3, 0.37);
  body.position.set(0, 0.27, 0);
  g.add(body);

  // head on a neck pivot
  const neck = new THREE.Group();
  neck.position.set(0.34, tabby ? 0.36 : 0.3, 0.12);
  g.add(neck);
  const head = new THREE.Group();
  head.position.set(0.1, tabby ? 0.16 : 0.07, 0.07);
  neck.add(head);
  const skull = k.mesh(new THREE.SphereGeometry(tabby ? 0.22 : 0.21, 40, 28), headFur);
  skull.scale.set(1.05, 0.92, 0.95);
  head.add(skull);
  // cheeks/muzzle bump
  const muzzle = k.mesh(new THREE.SphereGeometry(0.085, 20, 14), tabby ? white : fur);
  muzzle.position.set(0, -0.07, 0.15);
  muzzle.scale.set(1.25, 0.75, 0.8);
  head.add(muzzle);

  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(0.11 * s, 0.13, -0.01);
    ear.rotation.set(-0.15, 0, -0.38 * s);
    const outer = k.mesh(new THREE.ConeGeometry(0.085, 0.19, 16), earColor);
    outer.scale.z = 0.55;
    outer.position.y = 0.08;
    ear.add(outer);
    const inn = k.mesh(new THREE.ConeGeometry(0.058, 0.14, 16), inner, { cast: false });
    inn.scale.z = 0.3;
    inn.position.set(0, 0.065, 0.025);
    ear.add(inn);
    head.add(ear);
    ears.push(ear);
  }

  const eyes = [];
  if (tabby) {
    const eyeM = k.clay(C.catEye, { rough: 0.25, emissive: C.catEye, glow: 0.25 });
    const pupilM = k.clay("#0d0d0d", { rough: 0.2 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(0.085 * s, 0.015, 0.178);
      eye.rotation.y = 0.32 * s;
      const ball = k.mesh(new THREE.SphereGeometry(0.052, 20, 16), eyeM, { cast: false });
      ball.scale.set(1, 1, 0.55);
      eye.add(ball);
      const pupil = k.mesh(new THREE.SphereGeometry(0.035, 16, 12), pupilM, { cast: false });
      pupil.position.z = 0.022;
      pupil.scale.set(0.82, 1, 0.4);
      eye.add(pupil);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
      glint.position.set(0.012, 0.016, 0.035);
      eye.add(glint);
      head.add(eye);
      eyes.push(eye);
    }
  } else {
    // closed, content eyes
    const lidM = k.clay("#2c2f33", { rough: 0.5 });
    for (const s of [-1, 1]) {
      const arc = k.mesh(new THREE.TorusGeometry(0.035, 0.0075, 6, 18, Math.PI), lidM, { cast: false });
      arc.position.set(0.08 * s, 0.0, 0.183);
      arc.rotation.set(-0.1, 0.32 * s, Math.PI);
      head.add(arc);
      eyes.push(arc);
    }
  }
  const nose = k.mesh(new THREE.ConeGeometry(0.026, 0.03, 3), k.clay(tabby ? C.pink : C.grayNose, { rough: 0.5 }), {
    cast: false,
  });
  nose.rotation.set(Math.PI + 0.25, 0, 0);
  nose.scale.z = 0.6;
  nose.position.set(0, -0.035, 0.212);
  head.add(nose);
  if (tabby) {
    const freckle = k.mesh(new THREE.SphereGeometry(0.012, 10, 8), k.clay(C.freckle, { rough: 0.6 }), { cast: false });
    freckle.position.set(0.017, -0.032, 0.214);
    freckle.scale.z = 0.5;
    head.add(freckle);
  }
  // whiskers
  const wpts = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      wpts.push(new THREE.Vector3(0.05 * s, -0.06 - i * 0.012, 0.19));
      wpts.push(new THREE.Vector3(0.24 * s, -0.04 - i * 0.035, 0.12));
    }
  const whiskers = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(wpts),
    new THREE.LineBasicMaterial({ color: tabby ? "#d8d4cc" : "#d0d4d8", transparent: true, opacity: 0.7 })
  );
  head.add(whiskers);

  // paws tucked in front
  const pawM = tabby ? white : fur;
  for (const [x, z] of [
    [0.3, 0.26],
    [0.12, 0.3],
  ]) {
    const paw = k.mesh(new THREE.SphereGeometry(0.075, 16, 12), pawM);
    paw.position.set(x, 0.05, z);
    paw.scale.set(1.25, 0.6, 0.9);
    g.add(paw);
  }
  if (!tabby) {
    // little white chest patch
    const patch = k.mesh(new THREE.SphereGeometry(0.06, 14, 10), white, { cast: false });
    patch.position.set(0.36, 0.2, 0.24);
    patch.scale.set(0.8, 1, 0.3);
    g.add(patch);
  }

  // tail: a chain of spheres along a curve that wraps around the front of the body
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.44, 0.12, -0.05),
    new THREE.Vector3(-0.42, 0.07, 0.2),
    new THREE.Vector3(-0.2, 0.05, 0.36),
    new THREE.Vector3(0.08, 0.05, 0.4),
    new THREE.Vector3(0.26, 0.06, 0.38),
  ]);
  const tail = [];
  const N = 22;
  const ringDark = k.clay(C.tabbyStripe, { rough: 0.95, sheen: 0.4 });
  const ringLight = k.clay("#9b8a74", { rough: 0.95, sheen: 0.4 });
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const mat = tabby ? (Math.floor(i / 2.5) % 2 ? ringDark : ringLight) : fur;
    const s = k.mesh(new THREE.SphereGeometry(0.068 - u * 0.022, 14, 10), mat);
    s.userData.base = curve.getPoint(u);
    s.userData.u = u;
    g.add(s);
    tail.push(s);
  }

  // anchor for speech bubbles / effects
  const anchor = new THREE.Object3D();
  anchor.position.set(0, 0.42, 0);
  head.add(anchor);

  return { group: g, body, neck, head, ears, eyes, tail, anchor, kind };
}

function buildLamp(k) {
  const g = new THREE.Group();
  const metal = k.clay("#26222b", { rough: 0.4, metal: 0.6 });
  const base = k.mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 32), metal);
  base.position.y = 0.025;
  g.add(base);
  const pole = k.mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.2, 12), metal);
  pole.position.y = 1.12;
  g.add(pole);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: "#f4e6d0",
    roughness: 0.9,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(C.lamp),
    emissiveIntensity: 0.9,
  });
  const shade = k.mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.42, 32, 1, true), shadeMat, { cast: false });
  shade.position.y = 2.3;
  g.add(shade);
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.lamp).multiplyScalar(4) });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), bulbMat);
  bulb.position.y = 2.18;
  g.add(bulb);
  const light = new THREE.PointLight(C.lamp, 0, 9, 1.6);
  light.position.y = 2.1;
  g.add(light);
  return { group: g, light, shadeMat, bulbMat };
}

function buildSideTable(k) {
  const g = new THREE.Group();
  const wood = k.clay("#5a3d2b", { rough: 0.6 });
  const top = k.mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 40), wood);
  top.position.y = 0.66;
  g.add(top);
  const leg = k.mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.64, 12), wood);
  leg.position.y = 0.33;
  g.add(leg);
  const foot = k.mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 32), wood);
  foot.position.y = 0.015;
  g.add(foot);
  // the Mac mini that runs the home server
  const mini = k.mesh(new RoundedBoxGeometry(0.38, 0.085, 0.38, 4, 0.04), k.clay("#c9ccd1", { rough: 0.32, metal: 0.7 }));
  mini.position.set(0, 0.73, 0);
  mini.rotation.y = 0.35;
  g.add(mini);
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff").multiplyScalar(3) });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), ledMat);
  led.position.set(0.11, 0.73, 0.18);
  g.add(led);
  // a mug
  const mug = k.mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 20), k.clay("#ff3000", { rough: 0.5 }));
  mug.position.set(-0.18, 0.755, 0.12);
  g.add(mug);
  return { group: g, mini, ledMat };
}

function buildSky(k) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
        return v;
      }
      void main() {
        float h = vDir.y;
        vec3 horizon = vec3(0.085, 0.022, 0.07);
        vec3 mid = vec3(0.035, 0.018, 0.075);
        vec3 top = vec3(0.006, 0.004, 0.016);
        vec3 col = mix(horizon, mid, smoothstep(-0.05, 0.28, h));
        col = mix(col, top, smoothstep(0.28, 0.9, h));
        // aurora ribbons drifting across the upper sky
        float n = fbm(vDir.xz * 2.2 + vec2(uTime * 0.018, h * 3.0 - uTime * 0.03));
        float band = smoothstep(0.52, 0.8, n) * smoothstep(0.08, 0.32, h) * (1.0 - smoothstep(0.55, 0.95, h));
        col += band * mix(vec3(0.55, 0.06, 0.32), vec3(0.06, 0.45, 0.55), smoothstep(0.55, 0.75, n)) * 0.55;
        // below the horizon: dark haze
        col = mix(col, vec3(0.012, 0.008, 0.025), smoothstep(0.0, -0.45, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), mat);
  return { mesh: sky, mat };
}

function buildSkyline(k) {
  const g = new THREE.Group();
  const win = k.tex(windowsTexture());
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, 0.5, 0);
  const tints = ["#ffb46b", "#3fd0ff", "#ff5c8a"];
  const dummy = new THREE.Object3D();
  tints.forEach((tint, ti) => {
    const mat = new THREE.MeshStandardMaterial({
      color: "#0b0918",
      roughness: 0.9,
      emissive: new THREE.Color(tint),
      emissiveMap: win,
      emissiveIntensity: 0.85,
    });
    const n = 80;
    const inst = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.02 + rand() * 0.96);
      const r = 26 + rand() * 22;
      dummy.position.set(Math.cos(a) * r, -22, -Math.sin(a) * r);
      dummy.rotation.y = rand() * Math.PI;
      const h = 3 + Math.pow(rand(), 1.4) * 10 + ti;
      dummy.scale.set(0.7 + rand() * 1.2, h, 0.7 + rand() * 1.2);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    g.add(inst);
  });

  // abstract nods to the travel photos: a pearl tower (Shanghai) and a lattice tower (Macau)
  const pearl = new THREE.Group();
  const glow = (hex, k2 = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k2) });
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 17, 10), new THREE.MeshStandardMaterial({ color: "#2a1d3a", emissive: new THREE.Color("#ff5c8a"), emissiveIntensity: 0.35 }));
  spire.position.y = 8.5;
  pearl.add(spire);
  for (const [y, r, hex] of [
    [4.5, 1.5, "#ff4fa3"],
    [11, 0.95, "#ff7ac0"],
    [14.6, 0.42, "#ffd0e6"],
  ]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), glow(hex, 2.6));
    s.position.y = y;
    pearl.add(s);
  }
  for (let i = 0; i < 3; i++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 6, 8), new THREE.MeshStandardMaterial({ color: "#21162f", emissive: new THREE.Color("#ff5c8a"), emissiveIntensity: 0.25 }));
    const a = (i / 3) * Math.PI * 2;
    leg.position.set(Math.cos(a) * 0.9, 2.4, Math.sin(a) * 0.9);
    leg.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
    pearl.add(leg);
  }
  pearl.position.set(13, -22, -50);
  pearl.scale.setScalar(1.5);
  g.add(pearl);

  const lattice = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 17, 4, 10, true),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(C.neonCyan).multiplyScalar(1.4), wireframe: true })
  );
  lattice.position.set(-26, -14, -46);
  lattice.scale.setScalar(1.4);
  lattice.rotation.y = Math.PI / 4;
  g.add(lattice);
  return g;
}

function buildParticles(k, count) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const seeds = [];
  const palette = [new THREE.Color("#ffb46b"), new THREE.Color("#ff5c8a"), new THREE.Color("#5fd4ff"), new THREE.Color("#ffffff")];
  for (let i = 0; i < count; i++) {
    const r = 3.6 + rand() * 7;
    const a = rand() * Math.PI * 2;
    const y = -2 + rand() * 8;
    seeds.push({ r, a, y, speed: 0.08 + rand() * 0.25, wob: rand() * 6 });
    const c = palette[i % palette.length];
    col.set([c.r * 1.6, c.g * 1.6, c.b * 1.6], i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.11,
    map: k.tex(glowSprite()),
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  const update = (t) => {
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const y = ((s.y + t * s.speed + 2) % 8) - 2;
      const a = s.a + t * 0.03 + Math.sin(t * 0.3 + s.wob) * 0.05;
      pos[i * 3] = Math.cos(a) * s.r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * s.r;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return { points: pts, update };
}

function buildStars(count) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const y = 0.08 + Math.abs(u) * 0.92;
    const r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(th) * r * 70, y * 70, Math.sin(th) * r * 70], i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ size: 0.32, color: "#ffffff", transparent: true, opacity: 0.75, depthWrite: false, fog: false })
  );
}

/* Grain + vignette + a hint of chromatic aberration, applied after tone mapping. */
const FilmShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAmount: { value: 0.055 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uAmount;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 c = vUv - 0.5;
      float d = dot(c, c);
      vec2 off = c * d * 0.006;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      col *= 1.0 - smoothstep(0.18, 0.75, d) * 0.55;
      col += (hash(vUv * 1000.0 + fract(uTime)) - 0.5) * uAmount;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

/* ───────────── the scene ───────────── */
export async function createScene({ canvas, overlay, reducedMotion = false, onReady, onHover, onPet, onError }) {
  // Canvas text (ring, name, "prrr") wants the web fonts; don't wait long for them.
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('italic 80px "Instrument Serif"'),
        document.fonts.load('700 58px Inter'),
      ]),
      sleep(1500),
    ]);
  } catch {
    /* fall back to system fonts */
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const k = createKit();
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#170d29", 20, 70);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

  /* sky, city, atmosphere */
  const sky = buildSky(k);
  scene.add(sky.mesh);
  scene.add(buildStars(700));
  scene.add(buildSkyline(k));
  const particles = buildParticles(k, coarse ? 90 : 150);
  scene.add(particles.points);

  // giant outlined name floating behind the island
  const nameTex = k.tex(
    wordTexture("Lemmy Lin", {
      font: 'italic 400 330px "Instrument Serif", Georgia, serif',
      color: "rgba(255,255,255,0.95)",
      w: 2048,
      h: 512,
      stroke: 3,
    })
  );
  const namePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 3.25),
    new THREE.MeshBasicMaterial({ map: nameTex, transparent: true, opacity: 0.2, depthWrite: false })
  );
  namePlane.position.set(0.6, 0.9, -10);
  scene.add(namePlane);

  /* the floating diorama */
  const world = new THREE.Group();
  scene.add(world);
  world.add(buildIsland(k));

  // rotating ring of text around the rock
  const ringTex = k.tex(ringTextTexture());
  const ring = new THREE.Mesh(
    new THREE.CylinderGeometry(3.75, 3.75, 0.3, 160, 1, true),
    new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, opacity: 0.85, depthWrite: false, color: "#ffe3d6" })
  );
  ring.position.y = -0.6;
  ring.rotation.z = 0.06;
  world.add(ring);

  const couch = buildCouch(k);
  world.add(couch);

  const plaid = blanket(k, k.clay("#ffffff", { rough: 0.95, sheen: 0.5, map: k.tex(plaidTexture()) }), {
    w: 1.55,
    d: 1.2,
    seed: 2,
  });
  plaid.position.set(-0.95, 0.705, 0.04);
  plaid.rotation.y = 0.12;
  world.add(plaid);
  const fleeceM = k.clay(C.fleece, { rough: 1, sheen: 0.9 });
  const fleece = blanket(k, fleeceM, { w: 1.6, d: 1.2, seed: 5, rumple: 0.035 });
  fleece.position.set(0.95, 0.705, 0.04);
  fleece.rotation.y = -0.1;
  world.add(fleece);
  for (const [x, z, r, len, rot] of [
    [1.0, -0.2, 0.13, 1.1, 0.1],
    [1.45, 0.05, 0.11, 0.6, 1.2],
  ]) {
    const roll = k.mesh(new THREE.CapsuleGeometry(r, len, 8, 16), fleeceM);
    roll.rotation.set(0, rot, Math.PI / 2);
    roll.position.set(x, 0.79, z);
    world.add(roll);
  }

  const person = buildPerson(k);
  world.add(person.group);

  const gray = buildCat(k, "gray");
  gray.group.position.set(-1.02, 0.7, 0.12);
  gray.group.rotation.y = 0.06;
  world.add(gray.group);

  const tabby = buildCat(k, "tabby");
  tabby.group.position.set(1.0, 0.7, 0.1);
  tabby.group.scale.set(-1, 1, 1); // mirrored so the head faces Lemmy
  tabby.group.rotation.y = 0.05;
  world.add(tabby.group);

  const lamp = buildLamp(k);
  lamp.group.position.set(-2.55, 0, -0.35);
  world.add(lamp.group);

  const table = buildSideTable(k);
  table.group.position.set(2.62, 0, 0.1);
  world.add(table.group);

  /* lights */
  scene.add(new THREE.HemisphereLight("#8f86ff", "#2a1630", 0.75));
  const key = new THREE.DirectionalLight("#ffe9d8", 1.6);
  key.position.set(3.5, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -2;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.target = world;
  scene.add(key);
  const rimPink = new THREE.DirectionalLight(C.neonPink, 2.2);
  rimPink.position.set(-6, 4, -6);
  scene.add(rimPink);
  const rimCyan = new THREE.DirectionalLight(C.neonCyan, 1.4);
  rimCyan.position.set(6, 3, -5);
  scene.add(rimCyan);

  /* post-processing */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.5, 0.88);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const film = new ShaderPass(FilmShader);
  composer.addPass(film);

  /* camera rig */
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.minPolarAngle = 0.95;
  controls.maxPolarAngle = 1.48;
  controls.minAzimuthAngle = -0.75;
  controls.maxAzimuthAngle = 0.75;
  controls.target.copy(TARGET);
  controls.enabled = false;

  const view = { radius: 15, polar: 1.2 };
  const sph = new THREE.Spherical();
  const setCam = (r, polar, az) => {
    sph.set(r, polar, az);
    camera.position.setFromSpherical(sph).add(TARGET);
    camera.lookAt(TARGET);
  };

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const aspect = w / h;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = aspect;
    camera.fov = aspect >= 1 ? 30 : 38;
    view.radius = aspect >= 1.2 ? 15 : aspect >= 0.8 ? 17 : 21;
    // shift the diorama away from the headline: right on wide screens, up on tall ones
    if (aspect >= 1.2) camera.setViewOffset(w, h, -w * 0.17, h * 0.07, w, h);
    else if (aspect < 0.8) camera.setViewOffset(w, h, 0, h * 0.17, w, h);
    else camera.setViewOffset(w, h, -w * 0.06, h * 0.06, w, h);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  /* effects: purr rings, "prrr" words, hearts, speech bubbles */
  const fx = [];
  const ringGeo = new THREE.TorusGeometry(1, 0.01, 6, 72);
  const spawnRing = (pos) => {
    const m = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff8fb3").multiplyScalar(1.2), transparent: true, depthWrite: false })
    );
    m.position.copy(pos);
    m.rotation.x = Math.PI / 2;
    world.add(m);
    fx.push({ obj: m, life: 1.6, age: 0, kind: "ring" });
  };
  const prrrTex = k.tex(
    wordTexture("prrr", { font: 'italic 400 120px "Instrument Serif", Georgia, serif', color: "#ffd1e0", w: 320, h: 160 })
  );
  const heartTex = k.tex(heartTexture());
  const spawnSprite = (tex, pos, { scale = 0.4, life = 2, vel = new THREE.Vector3(0, 0.45, 0), spin = 0 } = {}) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.position.copy(pos);
    s.scale.set(scale * (tex.image.width / tex.image.height), scale, 1);
    world.add(s);
    fx.push({ obj: s, life, age: 0, kind: "sprite", vel, base: s.scale.clone(), spin });
  };
  const burstHearts = (pos, n = 7) => {
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2;
      spawnSprite(heartTex, pos, {
        scale: 0.16 + rand() * 0.14,
        life: 1.4 + rand() * 0.8,
        vel: new THREE.Vector3(Math.cos(a) * 0.5, 0.7 + rand() * 0.6, Math.sin(a) * 0.3),
        spin: (rand() - 0.5) * 2,
      });
    }
  };

  const bubbles = [];
  const say = (anchor, text) => {
    if (!overlay) return;
    // one bubble per speaker at a time
    for (const b of bubbles) if (b.anchor === anchor) b.age = b.life;
    const el = document.createElement("div");
    el.className = "scene-bubble";
    el.textContent = text;
    overlay.appendChild(el);
    bubbles.push({ el, anchor, age: 0, life: 2.8 });
  };

  /* interaction */
  const pickables = [
    { obj: gray.group, id: "gray", label: "pet Ash" },
    { obj: tabby.group, id: "tabby", label: "pet Mia" },
    { obj: person.group, id: "person", label: "say hi" },
    { obj: table.group, id: "mini", label: "ping" },
    { obj: lamp.group, id: "lamp", label: "lamp" },
  ];
  pickables.forEach((p) => p.obj.traverse((o) => (o.userData.pick = p)));
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(0, 0);
  let pointerActive = false;
  let hoverId = null;
  let down = null;
  const pick = () => {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      pickables.map((p) => p.obj),
      true
    );
    return hits.length ? hits[0].object.userData.pick : null;
  };
  const toNdc = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const onMove = (e) => {
    toNdc(e);
    pointerActive = true;
  };
  const onLeave = () => {
    pointerActive = false;
    if (hoverId) {
      hoverId = null;
      onHover?.(null);
    }
  };
  const onDown = (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onUp = (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 450;
    down = null;
    if (moved > 6 || !quick) return;
    toNdc(e);
    const hit = pick();
    if (hit) interact(hit.id);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);

  let pets = 0;
  const pet = () => {
    pets += 1;
    onPet?.(pets);
  };
  const lines = {
    gray: ["prrrrrrr", "mrrp.", "Ash: five more minutes", "*Ash headbutts your hand*", "do not stop."],
    tabby: ["meow?", "*slow blink*", "Mia: is that a treat", "pspsps yourself", "Mia saw that."],
    person: ["hi! I'm Lemmy.", "the portfolio's that way →", "Ash and Mia help me debug.", "say hi to Ash and Mia"],
    mini: ["pong.", "home server: awake", "running a 35B model, don't mind me"],
  };
  const pickLine = (id) => lines[id][Math.floor(rand() * lines[id].length)];
  const state = {
    wave: 0,
    tabbyBlink: 0,
    grayBump: 0,
    lampOn: true,
    lampLevel: 0,
    ledFlash: 0,
    lookAtCamera: 0,
  };
  const interact = (id) => {
    const p = new THREE.Vector3();
    if (id === "gray") {
      gray.anchor.getWorldPosition(p);
      world.worldToLocal(p);
      burstHearts(p);
      state.grayBump = 1;
      say(gray.anchor, pickLine("gray"));
      pet();
    } else if (id === "tabby") {
      tabby.anchor.getWorldPosition(p);
      world.worldToLocal(p);
      burstHearts(p);
      state.tabbyBlink = 1;
      say(tabby.anchor, pickLine("tabby"));
      pet();
    } else if (id === "person") {
      state.wave = 2.6;
      state.lookAtCamera = 2.6;
      say(personAnchor, pickLine("person"));
    } else if (id === "mini") {
      state.ledFlash = 1.2;
      say(miniAnchor, pickLine("mini"));
    } else if (id === "lamp") {
      state.lampOn = !state.lampOn;
    }
  };
  const personAnchor = new THREE.Object3D();
  personAnchor.position.set(0, 0.75, 0);
  person.pivot.add(personAnchor);
  const miniAnchor = new THREE.Object3D();
  miniAnchor.position.set(0, 1.05, 0);
  table.group.add(miniAnchor);

  /* animation */
  const timer = new THREE.Timer();
  const intro = { t: reducedMotion ? 99 : 0, dur: 3.8 };
  const exit = { active: false, t: 0 };
  let autoDir = 1;
  let idleSince = 0;
  controls.addEventListener("start", () => (idleSince = Infinity));
  controls.addEventListener("end", () => (idleSince = timer.getElapsed()));

  const S_R = new THREE.Vector3(-0.35, 1.43, -0.03);
  const S_L = new THREE.Vector3(0.35, 1.43, -0.03);
  const poleR = new THREE.Vector3(-0.5, -1, -0.55);
  const poleL = new THREE.Vector3(0.5, -1, -0.55);
  const tR = new THREE.Vector3();
  const tL = new THREE.Vector3();
  const E = new THREE.Vector3();
  const Hh = new THREE.Vector3();
  const strokeR = { a: new THREE.Vector3(-0.66, 1.22, 0.26), b: new THREE.Vector3(-1.22, 1.21, 0.05), lift: 0.2 };
  const strokeL = { a: new THREE.Vector3(1.0, 1.2, 0.02), b: new THREE.Vector3(1.32, 1.17, -0.06), lift: 0.12 };
  const STROKE = 2.7;
  let lastStroke = 0;
  let nextEar = 2;
  let nextBlink = 3;
  let nextTabbyBlink = 4;
  let nextGlance = 6;
  let glance = 0; // -1 gray, +1 tabby
  const headLook = { yaw: -0.38, pitch: 0.28 };
  const tabbyLook = { yaw: 0, pitch: 0 };
  const camLocal = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let readySent = false;

  const strokeTarget = (out, s, p) => {
    if (p < 0.62) {
      const q = easeInOut(p / 0.62);
      out.lerpVectors(s.a, s.b, q);
      out.y += Math.sin(q * Math.PI) * 0.05;
      return true;
    }
    const q = easeInOut((p - 0.62) / 0.38);
    out.lerpVectors(s.b, s.a, q);
    out.y += Math.sin(q * Math.PI) * s.lift;
    return false;
  };

  const loop = (now) => {
    timer.update(now);
    const rawDt = timer.getDelta();
    const dt = Math.min(rawDt, 0.05); // physics-ish things stay stable on slow frames
    const t = timer.getElapsed();
    const motion = reducedMotion ? 0.35 : 1;

    // camera: intro swoop, idle sway, exit push-in
    if (intro.t < intro.dur) {
      intro.t += rawDt;
      const q = easeInOut(clamp01(intro.t / intro.dur));
      setCam(THREE.MathUtils.lerp(30, view.radius, q), THREE.MathUtils.lerp(0.25, view.polar, q), THREE.MathUtils.lerp(-1.6, 0, q));
      if (intro.t >= intro.dur) {
        controls.enabled = true;
        controls.update();
      }
    } else if (exit.active) {
      exit.t += rawDt;
      const q = easeInOut(clamp01(exit.t / 0.9));
      tmp.copy(camera.position).lerp(new THREE.Vector3(0, 2.0, 3.2), q * 0.12);
      camera.position.copy(tmp);
      camera.lookAt(TARGET);
      bloom.strength = 0.6 + q * 2.6;
      renderer.toneMappingExposure = 1.0 + q * 0.9;
    } else {
      if (!reducedMotion && t - idleSince > 3) {
        const az = controls.getAzimuthalAngle();
        if (az > 0.5) autoDir = -1;
        if (az < -0.5) autoDir = 1;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.35 * autoDir;
      } else controls.autoRotate = false;
      controls.update();
    }

    // the island floats
    world.position.y = Math.sin(t * 0.55) * 0.07 * motion;
    world.rotation.y = Math.sin(t * 0.2) * 0.02 * motion;
    ring.rotation.y = t * 0.12 * motion;
    namePlane.position.x = Math.sin(t * 0.15) * 0.3 * motion;
    sky.mat.uniforms.uTime.value = t;
    film.uniforms.uTime.value = t;
    particles.update(t * motion);

    // lamp switches on during the intro
    const lampTarget = state.lampOn && t > (reducedMotion ? 0 : 1.4) ? 1 : 0;
    state.lampLevel = damp(state.lampLevel, lampTarget, lampTarget > state.lampLevel ? 4 : 8, dt);
    const flicker = state.lampLevel > 0.05 && state.lampLevel < 0.9 ? 0.75 + Math.random() * 0.25 : 1;
    lamp.light.intensity = 10 * state.lampLevel * flicker;
    lamp.shadeMat.emissiveIntensity = 0.5 * state.lampLevel * flicker;
    lamp.bulbMat.color.set(C.lamp).multiplyScalar(0.3 + 1.9 * state.lampLevel * flicker);

    // Mac mini LED: slow "breathing", fast flash when pinged
    state.ledFlash = Math.max(0, state.ledFlash - dt);
    const ledLevel = state.ledFlash > 0 ? (Math.sin(t * 40) > 0 ? 4 : 0.5) : 1.2 + Math.sin(t * 1.6) * 1.0;
    table.ledMat.color.setScalar(ledLevel);

    /* petting: right hand strokes the gray cat */
    const phase = ((t + 0.4) % STROKE) / STROKE;
    const contact = strokeTarget(tR, strokeR, phase);
    const strokeIndex = Math.floor((t + 0.4) / STROKE);
    if (strokeIndex !== lastStroke && t > 2) {
      lastStroke = strokeIndex;
      pet();
      const at = new THREE.Vector3(-1.0, 0.95, 0.12);
      spawnRing(at);
      if (strokeIndex % 2 === 0) spawnSprite(prrrTex, new THREE.Vector3(-1.35, 1.45, 0.2), { scale: 0.28, life: 2.2 });
    }
    solveArm(S_R, tR, 0.52, 0.52, poleR, E, Hh);
    poseArm(person.arms.right, S_R, E, Hh);

    /* left hand: slow strokes on the tabby, or a wave when clicked */
    state.wave = Math.max(0, state.wave - dt);
    if (state.wave > 0) {
      const w = Math.min(1, state.wave / 0.4, (2.6 - state.wave) / 0.4);
      const waveT = new THREE.Vector3(0.78 + Math.sin(t * 12) * 0.12, 2.15, 0.35);
      strokeTarget(tL, strokeL, ((t * 0.8) % 3.4) / 3.4);
      tL.lerp(waveT, easeOut(w));
    } else {
      strokeTarget(tL, strokeL, ((t * 0.8) % 3.4) / 3.4);
    }
    solveArm(S_L, tL, 0.52, 0.52, poleL, E, Hh);
    poseArm(person.arms.left, S_L, E, Hh);

    /* Lemmy's head: watches the gray cat, glances at the tabby, looks at you when clicked */
    if (t > nextGlance) {
      glance = glance === 0 ? 1 : 0;
      nextGlance = t + (glance ? 2.2 : 5 + rand() * 4);
    }
    state.lookAtCamera = Math.max(0, state.lookAtCamera - dt);
    let yaw = glance ? 0.42 : -0.38;
    let pitch = glance ? 0.22 : 0.3;
    if (state.lookAtCamera > 0) {
      yaw = 0;
      pitch = -0.05;
    }
    headLook.yaw = damp(headLook.yaw, yaw, 3, dt);
    headLook.pitch = damp(headLook.pitch, pitch, 3, dt);
    person.pivot.rotation.set(headLook.pitch, headLook.yaw, -headLook.yaw * 0.12);
    if (t > nextBlink) nextBlink = t + 2.5 + rand() * 3;
    const blinkP = nextBlink - t < 0.14 ? 0.12 : 1;
    person.eyes.forEach((e) => (e.scale.y = 1.15 * blinkP));
    person.group.children[1].scale.y = 1 + Math.sin(t * 1.4) * 0.012; // breathing torso

    /* gray cat: breathing, purring head-push into the hand, tail swish, ear twitch */
    gray.body.scale.y = 0.3 * (1 + Math.sin(t * 1.8) * 0.035);
    state.grayBump = Math.max(0, state.grayBump - dt * 1.2);
    const push = contact ? Math.sin(clamp01(phase / 0.25) * Math.PI) : 0;
    gray.neck.rotation.z = 0.1 * push + 0.25 * Math.sin(state.grayBump * Math.PI);
    gray.neck.rotation.x = -0.06 * push;
    if (t > nextEar) {
      nextEar = t + 1.5 + rand() * 4;
      gray.ears[rand() > 0.5 ? 0 : 1].userData.twitch = 1;
    }
    for (const cat of [gray, tabby]) {
      cat.ears.forEach((ear, i) => {
        const tw = ear.userData.twitch || 0;
        ear.userData.twitch = Math.max(0, tw - dt * 4);
        ear.rotation.x = -0.15 - Math.sin(tw * Math.PI) * 0.5;
        ear.rotation.z = (-0.38 - Math.sin(tw * Math.PI) * 0.2) * (i ? 1 : -1);
      });
      cat.tail.forEach((s) => {
        const u = s.userData.u;
        const sway = Math.sin(t * (cat === gray ? 1.3 : 0.9) - u * 3.2) * 0.08 * u * u * motion;
        s.position.copy(s.userData.base);
        s.position.x += sway * 0.6;
        s.position.y += Math.max(0, sway) * 0.8 + (u > 0.75 ? Math.sin(t * 2.2) * 0.012 : 0);
      });
    }

    /* tabby: head follows the pointer (or the camera), slow blinks */
    tabby.body.scale.y = 0.3 * (1 + Math.sin(t * 1.5 + 1) * 0.03);
    if (pointerActive) {
      raycaster.setFromCamera(pointer, camera);
      camLocal.copy(raycaster.ray.origin).addScaledVector(raycaster.ray.direction, 9);
    } else camLocal.copy(camera.position);
    tabby.neck.worldToLocal(camLocal);
    const ty = Math.atan2(camLocal.x, camLocal.z);
    const tp = Math.atan2(-camLocal.y, Math.hypot(camLocal.x, camLocal.z));
    tabbyLook.yaw = damp(tabbyLook.yaw, THREE.MathUtils.clamp(ty, -0.6, 0.6), 4, dt);
    tabbyLook.pitch = damp(tabbyLook.pitch, THREE.MathUtils.clamp(tp, -0.35, 0.3), 4, dt);
    tabby.neck.rotation.set(tabbyLook.pitch, tabbyLook.yaw, 0);
    if (t > nextTabbyBlink) {
      nextTabbyBlink = t + 4 + rand() * 5;
      state.tabbyBlink = Math.max(state.tabbyBlink, 0.6);
    }
    state.tabbyBlink = Math.max(0, state.tabbyBlink - dt * 0.9);
    const lid = state.tabbyBlink > 0 ? 1 - Math.sin(clamp01(1 - state.tabbyBlink) * Math.PI) * 0.92 : 1;
    tabby.eyes.forEach((e) => (e.scale.y = lid));

    /* effects */
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.age += dt;
      const q = f.age / f.life;
      if (q >= 1) {
        world.remove(f.obj);
        f.obj.material.dispose();
        fx.splice(i, 1);
        continue;
      }
      if (f.kind === "ring") {
        const s = 0.25 + easeOut(q) * 0.55;
        f.obj.scale.set(s, s, s);
        f.obj.material.opacity = (1 - q) * 0.55;
      } else {
        f.obj.position.addScaledVector(f.vel, dt);
        f.vel.multiplyScalar(0.985);
        f.obj.material.opacity = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85;
        f.obj.material.rotation += f.spin * dt;
      }
    }

    // hover detection (cheap enough at this scene size)
    if (pointerActive && !down && controls.enabled) {
      const hit = pick();
      const id = hit ? hit.id : null;
      if (id !== hoverId) {
        hoverId = id;
        onHover?.(hit ? hit.label : null);
        canvas.style.cursor = hit ? "pointer" : "grab";
      }
    }

    composer.render(dt);

    // speech bubbles follow their anchors on screen
    if (bubbles.length) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.age += dt;
        if (b.age >= b.life) {
          b.el.remove();
          bubbles.splice(i, 1);
          continue;
        }
        b.anchor.getWorldPosition(tmp).project(camera);
        b.el.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * w}px, ${(-tmp.y * 0.5 + 0.5) * h}px) translate(-50%, -100%)`;
        b.el.style.opacity = b.age < 0.15 ? b.age / 0.15 : b.age > b.life - 0.3 ? (b.life - b.age) / 0.3 : 1;
      }
    }

    if (!readySent) {
      readySent = true;
      onReady?.();
    }
  };

  // First frame before handing control back, so the canvas never flashes empty.
  setCam(reducedMotion ? view.radius : 30, reducedMotion ? view.polar : 0.25, reducedMotion ? 0 : -1.6);
  if (reducedMotion) {
    controls.enabled = true;
    controls.update();
  }
  renderer.setAnimationLoop(loop);

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    onError?.(new Error("WebGL context lost"));
  });

  return {
    /* Push the camera in and flare the bloom; resolves when it's mostly white-hot. */
    exit() {
      exit.active = true;
      controls.enabled = false;
      return sleep(reducedMotion ? 0 : 650);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      controls.dispose();
      bubbles.forEach((b) => b.el.remove());
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      k.textures.forEach((t) => t.dispose());
      composer.dispose?.();
      renderer.dispose();
    },
  };
}
