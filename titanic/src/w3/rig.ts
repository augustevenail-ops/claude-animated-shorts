// Articulated 3D figure in the proportions of the validated 2D kit (head ~1/4 of the height, tube limbs, round
// torso, pale grey-white skin, dark grey hands). Joints are real groups, so poses and walk cycles bend the limbs.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mat } from "../common";

export type Expr = "neutre" | "inquiet" | "peur" | "crie" | "triste" | "determine" | "soulage" | "dort";
export type Look = {
  style?: "jacket" | "tail" | "gown" | "blouse" | "singlet" | "coat" | "uniform" | "kid";
  top: string; sleeve?: string; legs?: string; shoes?: string; skirt?: string; shawl?: string; scarf?: string;
  hair?: "cap" | "officer" | "top" | "bun" | "updo" | "crop" | "bald" | "kidcap" | "bowler" | "wool" | "none";
  hairCol?: string; hatCol?: string; moustache?: boolean; beard?: boolean; beardCol?: string; browCol?: string;
  pearls?: boolean; buttons?: string; kid?: boolean; capLow?: boolean; lifejacket?: boolean; feather?: boolean;
  expr?: Expr; skin?: string; frost?: boolean; collar?: string; apron?: string;
};
export type Pose = Partial<{
  hipL: number[]; hipR: number[]; kneeL: number; kneeR: number; shL: number[]; shR: number[]; elL: number; elR: number;
  spine: number[]; head: number[]; drop: number; wristL: number[]; wristR: number[];
}>;

const SKIN = "#eef0f3", HAND = "#43454d", INK = "#15110d";
const mcache = new Map<string, THREE.Material>();
export const M = (c: string, o: THREE.MeshLambertMaterialParameters = {}) => {
  const k = c + JSON.stringify(o); let m = mcache.get(k);
  if (!m) { m = mat(c, o); mcache.set(k, m); }
  return m;
};

// ---------------- face texture: kit front-view features painted on an equirect map ----------------
const fcache = new Map<string, THREE.Texture>();
function faceTex(L: Look) {
  const key = [L.expr, L.hair, L.hairCol, L.moustache, L.beard, L.beardCol, L.capLow, L.browCol, L.frost, L.kid].join("|");
  const hit = fcache.get(key); if (hit) return hit;
  // 1) front view in kit units (centre 0,0, R 100, y down), 2 px/unit
  const F = document.createElement("canvas"); F.width = F.height = 440; const g = F.getContext("2d")!;
  g.translate(220, 220); g.scale(2, 2); g.lineCap = "round"; g.lineJoin = "round";
  const ex = L.expr ?? "neutre", dark = "#0d0b09";
  const eyesY = -6, mY = L.moustache ? 50 : 40;
  if (!L.capLow) {
    for (const x of [-30, 30]) {
      g.fillStyle = dark; g.strokeStyle = dark; g.lineWidth = 5;
      if (ex === "triste") { g.beginPath(); g.moveTo(x - 8, eyesY - 2); g.quadraticCurveTo(x, eyesY + 12, x + 8, eyesY - 2); g.closePath(); g.fill(); }
      else if (ex === "soulage" || ex === "dort") { g.beginPath(); g.moveTo(x - 9, eyesY + 2); g.quadraticCurveTo(x, ex === "dort" ? eyesY + 9 : eyesY - 9, x + 9, eyesY + 2); g.stroke(); }
      else { const big = ex === "peur" || ex === "crie"; g.beginPath(); g.ellipse(x, eyesY, big ? 8.5 : 6.8, big ? 12.5 : 10, 0, 0, 7); g.fill();
        if (big) { g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 2.5, eyesY - 4, 2.8, 0, 7); g.fill(); } }
    }
    const B: Record<string, number[]> = { inquiet: [-34, -24], peur: [-42, -32], crie: [-20, -36], triste: [-30, -20], determine: [-20, -30], soulage: [-32, -30] };
    const b = B[ex]; g.strokeStyle = L.browCol ?? INK; g.lineWidth = L.beard || L.moustache ? 9 : 7;
    if (b) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 24, b[0]); g.lineTo(s * 44, b[1]); g.stroke(); }
    else if (L.beard || L.moustache) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -26); g.lineTo(s * 42, -26); g.stroke(); }
  }
  // beard / moustache painted on the skin
  if (L.beard) { g.fillStyle = L.beardCol ?? L.hairCol ?? "#3a2a22"; g.beginPath(); g.moveTo(-92, 0); g.quadraticCurveTo(-80, 96, 0, 104); g.quadraticCurveTo(80, 96, 92, 0); g.lineTo(70, 10); g.quadraticCurveTo(60, 60, 0, 62); g.quadraticCurveTo(-60, 60, -70, 10); g.closePath(); g.fill(); g.fillRect(-26, 58, 52, 40); }
  g.strokeStyle = dark; g.fillStyle = dark; g.lineWidth = 5;
  if (ex === "inquiet") { g.beginPath(); g.moveTo(-12, mY); g.quadraticCurveTo(-4, mY - 6, 0, mY); g.quadraticCurveTo(4, mY + 6, 12, mY); g.stroke(); }
  else if (ex === "peur") { g.fillStyle = "#2a1416"; g.beginPath(); g.ellipse(0, mY + 4, 11, 15, 0, 0, 7); g.fill(); g.stroke(); }
  else if (ex === "crie") { g.fillStyle = "#2a1416"; g.beginPath(); g.moveTo(-28, mY - 6); g.quadraticCurveTo(0, mY - 12, 28, mY - 6); g.quadraticCurveTo(22, mY + 40, 0, mY + 42); g.quadraticCurveTo(-22, mY + 40, -28, mY - 6); g.fill(); g.stroke();
    g.fillStyle = "#c95a62"; g.beginPath(); g.ellipse(0, mY + 30, 12, 7, 0, 0, 7); g.fill(); }
  else if (ex === "triste") { g.beginPath(); g.moveTo(-16, mY + 10); g.quadraticCurveTo(0, mY - 2, 16, mY + 10); g.stroke(); }
  else if (ex === "determine") { g.beginPath(); g.moveTo(-15, mY + 4); g.lineTo(15, mY + 4); g.stroke(); }
  else if (ex === "soulage") { g.beginPath(); g.moveTo(-18, mY); g.quadraticCurveTo(0, mY + 20, 18, mY); g.stroke(); }
  else if (ex === "dort") { g.beginPath(); g.moveTo(-8, mY + 4); g.lineTo(8, mY + 4); g.stroke(); }
  if (L.moustache) { g.fillStyle = L.beardCol ?? L.hairCol ?? "#3a2a22"; g.beginPath(); g.moveTo(-34, 40); g.quadraticCurveTo(-20, 22, 0, 30); g.quadraticCurveTo(20, 22, 34, 40); g.quadraticCurveTo(16, 36, 0, 42); g.quadraticCurveTo(-16, 36, -34, 40); g.fill(); }
  if (L.frost) { g.fillStyle = "rgba(235,245,255,0.9)"; for (let i = 0; i < 40; i++) { const a = Math.PI * (1.05 + 0.9 * Math.random()), r = 70 + 26 * Math.random(); g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r * 0.9 - 10, 2 + 3 * Math.random(), 0, 7); g.fill(); } }
  const fd = g.getImageData(0, 0, 440, 440).data;
  // 2) equirect sphere map: skin, hair painted on the skull, front features reprojected
  const EW = 1024, EH = 512, E = document.createElement("canvas"); E.width = EW; E.height = EH;
  const eg = E.getContext("2d")!, img = eg.createImageData(EW, EH), d = img.data;
  const sk = new THREE.Color(L.skin ?? SKIN), hc = new THREE.Color(L.hairCol ?? "#3a2a22");
  const toB = (c: THREE.Color) => { const s = c.clone().convertLinearToSRGB(); return [s.r * 255, s.g * 255, s.b * 255]; };
  const SK = toB(sk), HC = toB(hc), hair = L.hair ?? "crop";
  for (let j = 0; j < EH; j++) for (let i = 0; i < EW; i++) {
    const ph = (i / EW) * Math.PI * 2, th = (j / EH) * Math.PI;
    const x = -Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th);
    let c = SK;
    // hairline height as a function of how frontal the point is
    const f = z, side = Math.abs(x);
    let line = 9;
    if (hair === "crop" || hair === "cap" || hair === "officer" || hair === "kidcap" || hair === "bowler" || hair === "wool") line = f > 0 ? -0.05 + 0.55 * Math.pow(f, 1.4) - 0.1 * side * (f > 0.5 ? 0 : 1) : -0.08 + 0.72 * f;
    else if (hair === "top") line = f > 0 ? 0.05 + 0.5 * Math.pow(f, 1.4) : -0.05 + 0.7 * f;
    else if (hair === "bun" || hair === "updo") line = f > 0 ? -0.15 + 0.62 * Math.pow(f, 1.2) - 0.08 * Math.max(0, 1 - Math.abs(x) * 6) * (f > 0.8 ? 1 : 0) : -0.15 + 0.68 * f;
    else if (hair === "bald") line = 9;
    if (y > line) c = HC;
    if (hair === "bald" && f < 0.35 && y > -0.42 + 0.2 * Math.max(f, 0) && y < 0.12) c = HC;
    if (z > 0.05) {
      const X = x * 100, Y = -y * 100; const px = Math.round(220 + X * 2), py = Math.round(220 + Y * 2);
      if (px >= 0 && px < 440 && py >= 0 && py < 440) { const k = (py * 440 + px) * 4, a = fd[k + 3] / 255; if (a > 0) c = [c[0] * (1 - a) + fd[k] * a, c[1] * (1 - a) + fd[k + 1] * a, c[2] * (1 - a) + fd[k + 2] * a]; }
    }
    const k = (j * EW + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
  }
  eg.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(E); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  fcache.set(key, t); return t;
}

// ---------------- geometry helpers ----------------
const cap = (r: number, len: number) => { const g = new THREE.CapsuleGeometry(r, len, 6, 14); g.translate(0, -len / 2, 0); return g; }; // hangs from the joint
const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const lathe = (pts: number[][], seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

export type Fig = THREE.Group & { J: Record<string, THREE.Object3D>; look: Look };

export function figure(L: Look, P: Pose = {}): Fig {
  const kid = !!L.kid, S = kid ? 0.62 : 1; // body scale; the kid keeps a larger head
  const root = new THREE.Group() as Fig; root.look = L; const J: Record<string, THREE.Object3D> = {}; root.J = J;
  const top = M(L.top), sleeve = M(L.sleeve ?? L.top), legs = M(L.legs ?? "#2a2c36"), shoe = M(L.shoes ?? "#1b1a1f"), hand = M(HAND), skin = M(L.skin ?? SKIN);
  const hipY = 0.715 * S, legR = 0.048 * S, armR = 0.05 * S;
  const pelvis = new THREE.Group(); pelvis.position.y = hipY; root.add(pelvis); J.pelvis = pelvis;
  const gown = L.style === "gown";
  // legs
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(0.088 * s * S, 0, 0); pelvis.add(hip); J[s > 0 ? "hipL" : "hipR"] = hip;
    if (!gown) hip.add(mesh(cap(legR * 1.08, 0.3 * S), legs));
    const knee = new THREE.Group(); knee.position.y = -0.33 * S; hip.add(knee); J[s > 0 ? "kneeL" : "kneeR"] = knee;
    if (!gown) knee.add(mesh(cap(legR, 0.29 * S), legs));
    const foot = mesh(new THREE.SphereGeometry(0.07 * S, 12, 8).scale(0.85, 0.6, 1.6), shoe); foot.position.set(0, -0.34 * S, 0.05 * S); knee.add(foot);
  }
  // torso
  const spine = new THREE.Group(); pelvis.add(spine); J.spine = spine;
  const tw = 0.2 * S;
  const torsoPts = [[0.001, -0.02], [0.17, -0.02], [0.185, 0.08], [0.19, 0.3], [0.2, 0.45], [0.19, 0.53], [0.15, 0.585], [0.07, 0.605], [0.001, 0.61]].map(([r, y]) => [r * S, y * S]);
  const torso = mesh(lathe(torsoPts), top); torso.scale.z = 0.72; spine.add(torso);
  if (L.style === "jacket" || L.style === "tail" || L.style === "uniform" || L.style === "coat") {
    // lapel V and shirt front
    const shirt = mesh(new THREE.PlaneGeometry(0.1 * S, 0.22 * S), M(L.collar ?? "#f1efe8", { side: THREE.DoubleSide }));
    shirt.position.set(0, 0.47 * S, 0.142 * S); shirt.rotation.x = -0.18; spine.add(shirt);
    if (L.buttons) for (let i = 0; i < (L.style === "uniform" ? 5 : 3); i++) for (const s of L.style === "uniform" ? [-1, 1] : [0]) {
      const b = mesh(new THREE.SphereGeometry(0.014 * S, 8, 6), M(L.buttons)); b.position.set(s * 0.05 * S, (0.36 - i * 0.075) * S, 0.142 * S); spine.add(b);
    }
  }
  if (L.style === "tail") for (const s of [1, -1]) { const t = mesh(new THREE.BoxGeometry(0.09 * S, 0.42 * S, 0.025 * S), top); t.position.set(s * 0.06 * S, -0.18 * S, -0.115 * S); t.rotation.x = 0.12; spine.add(t); }
  if (L.style === "coat") { const hem = mesh(lathe([[0.19, 0], [0.22, -0.4], [0.001, -0.4]].map(([r, y]) => [r * S, y * S])), top); hem.scale.z = 0.8; spine.add(hem); }
  if (gown || L.skirt) { const sk = mesh(lathe([[0.001, 0.12], [0.17, 0.12], [0.2, -0.1], [0.3, -0.5], [0.36, -0.7], [0.001, -0.7]].map(([r, y]) => [r * S, y * S]), 28), M(L.skirt ?? L.top)); sk.scale.z = 0.85; pelvis.add(sk); J.skirt = sk; }
  if (L.apron) { const a = mesh(new THREE.PlaneGeometry(0.26 * S, 0.55 * S), M(L.apron, { side: THREE.DoubleSide })); a.position.set(0, -0.15 * S, 0.24 * S); a.rotation.x = -0.18; pelvis.add(a); }
  if (L.lifejacket) {
    const lj = M("#f2efe4"); for (const z of [1, -1]) { const b = mesh(new THREE.BoxGeometry(0.36 * S, 0.34 * S, 0.07 * S), lj); b.position.set(0, 0.34 * S, z * 0.15 * S); spine.add(b); }
    for (const y of [0.24, 0.42]) { const st = mesh(new THREE.TorusGeometry(0.21 * S, 0.008, 4, 24), M("#6b5a46")); st.rotation.x = Math.PI / 2; st.scale.z = 0.8; st.position.y = y * S; spine.add(st); }
  }
  if (L.shawl) { const sh = mesh(lathe([[0.001, 0.66], [0.12, 0.64], [0.22, 0.56], [0.245, 0.4], [0.23, 0.3], [0.001, 0.3]].map(([r, y]) => [r * S, y * S])), M(L.shawl)); sh.scale.z = 0.8; spine.add(sh); }
  if (L.scarf) { const sc = mesh(new THREE.TorusGeometry(0.085 * S, 0.04 * S, 8, 18), M(L.scarf)); sc.rotation.x = Math.PI / 2; sc.position.y = 0.6 * S; spine.add(sc);
    const tail = mesh(cap(0.035 * S, 0.22 * S), M(L.scarf)); tail.position.set(0.06 * S, 0.58 * S, 0.12 * S); tail.rotation.z = 0.15; spine.add(tail); }
  if (L.pearls) for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; const p = mesh(new THREE.SphereGeometry(0.012, 6, 4), M("#fbf6ea")); p.position.set(Math.cos(a) * 0.08 * S, 0.585 * S - 0.04 * Math.max(0, Math.sin(a)), Math.sin(a) * 0.075 * S); spine.add(p); }
  // neck + head
  const neck = mesh(new THREE.CylinderGeometry(0.055 * S, 0.06 * S, 0.08 * S, 12), skin); neck.position.y = 0.63 * S; spine.add(neck);
  const headJ = new THREE.Group(); headJ.position.y = 0.62 * S; spine.add(headJ); J.head = headJ;
  const HR = kid ? 0.165 : 0.202;
  const head = mesh(new THREE.SphereGeometry(HR, 40, 28), M("#ffffff", { map: faceTex(L) })); head.position.y = HR + 0.012; headJ.add(head); J.skull = head;
  const hy = HR + 0.012, hat = M(L.hatCol ?? L.hairCol ?? "#2d2a2a");
  const hairM = M(L.hairCol ?? "#3a2a22");
  switch (L.hair) {
    case "cap": case "kidcap": {
      const c = mesh(new THREE.SphereGeometry(HR * 1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hat); c.scale.y = 0.62; c.position.y = hy + HR * 0.36; c.rotation.x = 0.16; headJ.add(c);
      const v = mesh(new THREE.CylinderGeometry(HR * 0.9, HR * 0.9, 0.012, 20, 1, false, -Math.PI / 2, Math.PI), hat); v.position.set(0, hy + HR * 0.4, HR * 0.38); v.rotation.x = 0.2; headJ.add(v); break; }
    case "officer": {
      const g = new THREE.Group(); g.position.y = hy + (L.capLow ? HR * 0.42 : HR * 0.6); g.rotation.x = L.capLow ? 0.3 : 0.06; if (L.capLow) g.scale.setScalar(1.14); headJ.add(g);
      const band = mesh(new THREE.CylinderGeometry(HR * 0.98, HR * 1.0, HR * 0.34, 28), M("#16192a")); g.add(band);
      const crown = mesh(new THREE.CylinderGeometry(HR * 1.18, HR * 0.98, HR * 0.34, 28), M(L.hatCol ?? "#1c2033")); crown.position.y = HR * 0.33; g.add(crown);
      const badge = mesh(new THREE.SphereGeometry(HR * 0.12, 10, 8), M("#e8c45a", { emissive: new THREE.Color(0.25, 0.16, 0.02) })); badge.scale.z = 0.4; badge.position.set(0, HR * 0.05, HR * 0.99); g.add(badge);
      const v = mesh(new THREE.CylinderGeometry(HR * 1.08, HR * 1.08, 0.014, 24, 1, false, -Math.PI / 2, Math.PI), M("#0c0c10")); v.position.set(0, -HR * 0.16, HR * 0.32); v.rotation.x = 0.32; g.add(v); break; }
    case "top": {
      const g = new THREE.Group(); g.position.y = hy + HR * 0.72; g.rotation.x = -0.05; headJ.add(g);
      const b = mesh(new THREE.CylinderGeometry(HR * 1.45, HR * 1.45, 0.016, 32), hat); g.add(b);
      const c = mesh(new THREE.CylinderGeometry(HR * 0.86, HR * 0.8, HR * 1.25, 28), hat); c.position.y = HR * 0.62; g.add(c);
      const rb = mesh(new THREE.CylinderGeometry(HR * 0.81, HR * 0.81, HR * 0.2, 28), M("#0b0b0e")); rb.position.y = HR * 0.12; g.add(rb); break; }
    case "bowler": {
      const g = new THREE.Group(); g.position.y = hy + HR * 0.62; headJ.add(g);
      g.add(mesh(new THREE.CylinderGeometry(HR * 1.3, HR * 1.3, 0.014, 28), hat));
      const c = mesh(new THREE.SphereGeometry(HR * 0.88, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hat); c.scale.y = 0.9; g.add(c); break; }
    case "wool": { const c = mesh(new THREE.SphereGeometry(HR * 1.07, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), hat); c.position.y = hy + HR * 0.1; c.rotation.x = 0.1; headJ.add(c);
      const rim = mesh(new THREE.TorusGeometry(HR * 1.0, HR * 0.12, 8, 28), hat); rim.rotation.x = Math.PI / 2 + 0.1; rim.position.y = hy + HR * 0.22; headJ.add(rim); break; }
    case "bun": { const b = mesh(new THREE.SphereGeometry(HR * 0.36, 16, 12), hairM); b.position.set(0, hy + HR * 0.62, -HR * 0.72); headJ.add(b); break; }
    case "updo": { const b = mesh(new THREE.SphereGeometry(HR * 0.62, 20, 14), hairM); b.scale.set(1.25, 0.8, 1); b.position.set(0, hy + HR * 0.82, -HR * 0.25); headJ.add(b); break; }
  }
  if (L.feather) { const f = mesh(cap(0.03, 0.22), M("#f6f1e6")); f.position.set(-HR * 0.5, hy + HR * 1.2, -HR * 0.3); f.rotation.set(0.5, 0, 0.7); headJ.add(f); }
  // arms
  for (const s of [1, -1]) {
    const sh = new THREE.Group(); sh.position.set(0.205 * s * S, 0.53 * S, 0); spine.add(sh); J[s > 0 ? "shL" : "shR"] = sh;
    sh.add(mesh(cap(armR * 1.05, 0.27 * S), sleeve));
    const el = new THREE.Group(); el.position.y = -0.29 * S; sh.add(el); J[s > 0 ? "elL" : "elR"] = el;
    el.add(mesh(cap(armR * 0.95, 0.24 * S), M(L.style === "singlet" ? (L.skin ?? SKIN) : (L.sleeve ?? L.top))));
    const wr = new THREE.Group(); wr.position.y = -0.27 * S; el.add(wr); J[s > 0 ? "wrL" : "wrR"] = wr;
    const h = mesh(new THREE.SphereGeometry(0.058 * S, 12, 10), hand); h.scale.set(0.85, 1.1, 0.7); h.position.y = -0.03 * S; wr.add(h);
  }
  pose(root, P);
  return root;
}

const rest: Pose = { hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: 0, kneeR: 0, shL: [0, 0, 0.07], shR: [0, 0, -0.07], elL: -0.12, elR: -0.12, spine: [0, 0, 0], head: [0, 0, 0], drop: 0, wristL: [0, 0, 0], wristR: [0, 0, 0] };
/** joint angles (radians). hip / shoulder: [x (negative = forward), y, z (outward for L positive)]; knee positive bends back; elbow negative bends forward */
export function pose(f: Fig, P: Pose) {
  const p = { ...rest, ...P }, J = f.J, S = f.look.kid ? 0.62 : 1;
  if (f.look.style === "gown") { p.hipL = p.hipL!.map((v, i) => (i === 0 ? v * 0.35 : v)); p.hipR = p.hipR!.map((v, i) => (i === 0 ? v * 0.35 : v)); p.kneeL! *= 0.4; p.kneeR! *= 0.4; }
  J.hipL.rotation.set(p.hipL[0], p.hipL[1] ?? 0, p.hipL[2] ?? 0); J.hipR.rotation.set(p.hipR[0], p.hipR[1] ?? 0, p.hipR[2] ?? 0);
  J.kneeL.rotation.x = p.kneeL!; J.kneeR.rotation.x = p.kneeR!;
  J.shL.rotation.set(p.shL[0], p.shL[1] ?? 0, p.shL[2] ?? 0, "ZXY"); J.shR.rotation.set(p.shR[0], p.shR[1] ?? 0, p.shR[2] ?? 0, "ZXY");
  J.elL.rotation.x = p.elL!; J.elR.rotation.x = p.elR!;
  J.wrL.rotation.set(p.wristL![0], p.wristL![1], p.wristL![2]); J.wrR.rotation.set(p.wristR![0], p.wristR![1], p.wristR![2]);
  J.spine.rotation.set(p.spine![0], p.spine![1], p.spine![2]); J.head.rotation.set(p.head![0], p.head![1], p.head![2]);
  J.pelvis.position.y = 0.715 * S - (p.drop ?? 0);
  if (J.skirt) J.skirt.rotation.x = -0.25 * ((p.hipL[0] + p.hipR[0]) / 2);
}

// ---------------- pose library ----------------
/** walk / run cycle at phase ph (0..1); k = 1 walk, ~2 run */
export function walk(ph: number, k = 1): Pose {
  const a = Math.sin(ph * Math.PI * 2), b = Math.sin(ph * Math.PI * 2 + Math.PI);
  const kl = Math.max(0, Math.sin(ph * Math.PI * 2 - 1.2)), kr = Math.max(0, Math.sin(ph * Math.PI * 2 + Math.PI - 1.2));
  return {
    hipL: [-0.42 * k * a, 0, 0.02], hipR: [-0.42 * k * b, 0, -0.02], kneeL: 0.15 + 0.85 * k * kl, kneeR: 0.15 + 0.85 * k * kr,
    shL: [0.38 * k * a, 0, 0.1], shR: [0.38 * k * b, 0, -0.1], elL: -0.35 - 0.5 * k * Math.max(0, -a) - (k > 1.4 ? 0.9 : 0), elR: -0.35 - 0.5 * k * Math.max(0, -b) - (k > 1.4 ? 0.9 : 0),
    spine: [0.04 * k + (k > 1.4 ? 0.15 : 0), 0.06 * a, 0], head: [-0.02 * k, -0.04 * a, 0], drop: 0.015 * k * Math.abs(Math.cos(ph * Math.PI * 2)),
  };
}
export const POSES: Record<string, Pose> = {
  stand: {},
  wave: { shR: [-0.2, 0, -2.6], elR: -0.5, shL: [0, 0, 0.08], head: [-0.1, 0, 0] },
  waveBoth: { shR: [-0.2, 0, -2.5], elR: -0.6, shL: [-0.2, 0, 2.5], elL: -0.6, head: [-0.15, 0, 0] },
  hatWave: { shR: [-0.6, 0, -2.3], elR: -1.0, head: [-0.12, 0, 0] },
  toast: { shR: [-0.75, 0, -0.25], elR: -1.6, shL: [0, 0, 0.07], head: [0.05, 0, 0] },
  sit: { hipL: [-1.5, 0, 0.08], hipR: [-1.5, 0, -0.08], kneeL: 1.5, kneeR: 1.5, drop: 0.24, shL: [-0.3, 0, 0.1], shR: [-0.3, 0, -0.1], elL: -0.9, elR: -0.9 },
  lean: { spine: [0.25, 0, 0], head: [-0.15, 0, 0], shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: -0.5, elR: -0.5, hipL: [0.05, 0, 0], hipR: [0.05, 0, 0] },
  rubHands: { shL: [-0.55, 0, 0.25], shR: [-0.55, 0, -0.25], elL: -1.45, elR: -1.45, spine: [0.12, 0, 0], head: [0.05, 0, 0] },
  gate: { shL: [-1.35, 0, 0.35], shR: [-1.35, 0, -0.35], elL: -0.9, elR: -0.9, spine: [0.18, 0, 0], head: [-0.2, 0, 0], hipL: [-0.4, 0, 0], kneeL: 0.4, hipR: [0.25, 0, 0], kneeR: 0.2 },
  telegraph: { shR: [-1.1, 0, -0.1], elR: -0.25, shL: [-0.2, 0, 0.12], spine: [0.22, 0, 0], hipL: [-0.35, 0, 0], kneeL: 0.35, hipR: [0.3, 0, 0], kneeR: 0.1 },
  wheel: { shL: [-1.25, 0, 0.5], shR: [-1.7, 0, -0.2], elL: -0.75, elR: -0.45, spine: [0.15, 0.25, 0], hipL: [-0.3, 0, 0], kneeL: 0.3, hipR: [0.2, 0, 0] },
  block: { shR: [-1.45, 0, -0.5], elR: -0.05, shL: [-0.4, 0, 0.3], elL: -0.9, spine: [0.05, -0.2, 0], head: [0, 0.2, 0], hipL: [-0.25, 0, 0.1], hipR: [0.2, 0, -0.1], kneeL: 0.2 },
  reach: { shR: [-2.4, 0, -0.3], elR: -0.3, shL: [-2.2, 0, 0.4], elL: -0.4, head: [-0.35, 0, 0], spine: [-0.05, 0, 0] },
  shovel: { shL: [-1.1, 0, 0.2], shR: [-0.7, 0, -0.1], elL: -0.6, elR: -1.0, spine: [0.45, 0.3, 0], hipL: [-0.6, 0, 0.15], kneeL: 0.8, hipR: [0.15, 0, -0.1], kneeR: 0.5, drop: 0.08 },
  hug: { shL: [-1.0, 0, 0.6], shR: [-1.0, 0, -0.6], elL: -1.6, elR: -1.6, head: [0.2, 0, 0.1], spine: [0.05, 0, 0] },
  carryKid: { shL: [-0.7, 0, 0.3], elL: -1.7, shR: [-0.5, 0, -0.5], elR: -1.6, head: [0.15, 0.3, 0] },
  jump: { hipL: [-1.2, 0, 0.1], kneeL: 1.4, hipR: [0.35, 0, -0.1], kneeR: 0.9, shL: [-0.3, 0, 2.2], elL: -0.3, shR: [0.4, 0, -2.0], elR: -0.4, spine: [-0.2, 0, 0], head: [-0.3, 0, 0] },
  tread: { shL: [-0.6, 0, 1.2], shR: [-0.6, 0, -1.2], elL: -0.8, elR: -0.8, hipL: [-0.5, 0, 0.1], kneeL: 0.9, hipR: [-0.2, 0, -0.1], kneeR: 0.6, head: [-0.25, 0, 0] },
  sleepSide: { hipL: [-0.9, 0, 0], hipR: [-1.1, 0, 0], kneeL: 1.6, kneeR: 1.6, shL: [-1.0, 0, 0.2], shR: [-1.2, 0, -0.2], elL: -1.5, elR: -1.7, spine: [0.3, 0, 0], head: [0.4, 0, 0] },
  bell: { shR: [-2.3, 0, -0.35], elR: -0.9, shL: [-0.5, 0, 0.2], elL: -0.4, head: [-0.15, 0.2, 0] },
  pointFwd: { shR: [-1.6, 0, -0.05], elR: -0.05, head: [-0.05, 0, 0], shL: [-0.25, 0, 0.12], elL: -0.6 },
};

/** merge every mesh of a group of figures / props by material: a crowd in a few draw calls */
export function bake(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mt = m.material as THREE.Material;
    let g = m.geometry.clone(); if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    let l = by.get(mt); if (!l) by.set(mt, (l = [])); l.push(g);
  });
  const out = new THREE.Group();
  for (const [mt, gs] of by) { const mm = new THREE.Mesh(mergeGeometries(gs), mt); mm.castShadow = true; mm.receiveShadow = true; out.add(mm); }
  out.position.copy(root.position); out.quaternion.copy(root.quaternion); out.scale.copy(root.scale);
  return out;
}

// ---------------- cast (look presets in the colours of the validated kit) ----------------
export const CAST: Record<string, Look> = {
  MAN: { style: "jacket", top: "#6b5a46", sleeve: "#6b5a46", legs: "#3b3a40", hair: "cap", hatCol: "#4a4038", hairCol: "#5a3a26", moustache: true, beardCol: "#5a3a26", collar: "#e8e2d4" },
  WOMAN: { style: "gown", top: "#7a4048", skirt: "#5a3038", shawl: "#9c7a5a", hair: "bun", hairCol: "#6a3e24" },
  KID: { style: "kid", kid: true, top: "#4f6f8f", legs: "#3a3a44", hair: "kidcap", hatCol: "#6a5a4a", hairCol: "#a0703a" },
  STOKER: { style: "singlet", top: "#3a3c42", legs: "#2a2a30", hair: "crop", hairCol: "#2b2420", skin: "#d6d4d4" },
  GENT: { style: "tail", top: "#1c1d26", legs: "#1c1d26", hair: "top", hatCol: "#121218", hairCol: "#3a2c26", moustache: true, beardCol: "#3a2c26", buttons: "#d8d8dc", collar: "#f6f4ee" },
  LADY: { style: "gown", top: "#3d5c8f", skirt: "#36507e", hair: "updo", hairCol: "#3a2618", pearls: true, feather: true },
  OFFICER: { style: "uniform", top: "#1c2236", legs: "#1c2236", hair: "officer", hairCol: "#b9bcc4", beard: true, beardCol: "#a9adb6", buttons: "#e8c45a", collar: "#f1efe8" },
  SAILOR: { style: "coat", top: "#262c40", legs: "#262c40", hair: "wool", hatCol: "#3a3f55", hairCol: "#4a3424", scarf: "#8a3a34" },
  OLD: { style: "jacket", top: "#4a4a52", legs: "#34343c", hair: "bald", hairCol: "#b4b8c1", moustache: true, beardCol: "#b4b8c1", browCol: "#8f939c", collar: "#e8e2d4" },
};
export const variant = (L: Look, o: Partial<Look>): Look => ({ ...L, ...o });
