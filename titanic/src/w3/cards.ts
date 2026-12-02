// The validated 2D characters (style2/kit.js) placed in the 3D sets as cards. Each card turns to the camera and
// shows the drawing that matches the angle: front, 3/4, profile or back (mirrored for the other side).
import * as THREE from "three";
import { NOINK } from "../ink";
declare const figure: (o: Record<string, unknown>) => string;
declare const defs: () => string;
declare const POSE: Record<string, { L: number[]; R: number[] }>;
export const KPOSE = (): Record<string, { L: number[]; R: number[] }> => POSE;

const UNIT = 1.75 / 866;            // metres per kit unit (adult: soles 0, top of head ~ -866)
const VB = { x: -420, y: -1180, w: 840, h: 1260 }; // drawing box in kit units
const tcache = new Map<string, Promise<THREE.Texture>>();

function tex(o: Record<string, unknown>, PX = 1): Promise<THREE.Texture> {
  const key = JSON.stringify(o) + PX; const hit = tcache.get(key); if (hit) return hit;
  const p = new Promise<THREE.Texture>((res, rej) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${VB.w * PX}" height="${VB.h * PX}" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}"><defs>${defs()}</defs>${figure(o)}</svg>`;
    const img = new Image();
    img.onload = () => { const cv = document.createElement("canvas"); cv.width = VB.w * PX; cv.height = VB.h * PX; cv.getContext("2d")!.drawImage(img, 0, 0);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); };
    img.onerror = rej;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
  tcache.set(key, p); return p;
}

/** view of a character facing `yaw` (world, 0 = +z) seen from `cam` */
export function viewFor(pos: THREE.Vector3, yaw: number, cam: THREE.Vector3) {
  const phi = Math.atan2(cam.x - pos.x, cam.z - pos.z);
  let rel = phi - yaw; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
  const a = Math.abs(rel) * 180 / Math.PI;
  const view = a < 24 ? "front" : a < 64 ? "q" : a < 128 ? "p" : "back";
  return { view, flip: rel > 0 };
}

export type CardOpts = { px?: number; tint?: [number, number, number]; shadow?: boolean; scale?: number; sink?: number; view?: string; flip?: boolean };
/** a character card standing at pos, facing yaw; the drawing follows the camera angle */
export async function card(parent: THREE.Object3D, look: Record<string, unknown>, pos: THREE.Vector3, yaw: number, cam: THREE.Camera, o: CardOpts = {}) {
  const cp = cam.getWorldPosition(new THREE.Vector3());
  const wp = parent.localToWorld(pos.clone());
  const pyaw = new THREE.Euler().setFromQuaternion(parent.getWorldQuaternion(new THREE.Quaternion()), "YXZ").y;
  const v = o.view ? { view: o.view, flip: !!o.flip } : viewFor(wp, yaw + pyaw, cp);
  const t = await tex({ ...look, view: v.view }, o.px ?? 1);
  const k = UNIT * (o.scale ?? 1);
  const geo = new THREE.PlaneGeometry(VB.w * k, VB.h * k); geo.translate((VB.x + VB.w / 2) * k, -(VB.y + VB.h / 2) * k, 0);
  const col = new THREE.Color(...(o.tint ?? [1, 1, 1]));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: col, fog: false }));
  m.position.copy(pos); m.position.y -= o.sink ?? 0;
  if (v.flip) m.scale.x = -1;
  m.rotation.y = Math.atan2(cp.x - wp.x, cp.z - wp.z) - pyaw; // turns to the camera (horizontal only)
  m.layers.set(NOINK); m.renderOrder = 1;
  if (o.shadow !== false) { m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide }); }
  parent.add(m);
  return m;
}

// cast in the kit's own colours (same presets as the validated sheets)
export const K: Record<string, Record<string, unknown>> = {
  MAN: { torso: '#6b4b34', style: 'jacket', inner: '#3a3330', shirt: '#d9d3c4', sleeve: '#6b4b34', legs: '#34363f', shoes: '#2a2522', hair: 'cap', hairCol: '#3b2a20', hatCol: '#5d5a52', moustache: 'walrus', neck: '#7a3d30' },
  WOMAN: { torso: '#cfc6b2', style: 'blouse', sleeve: '#cfc6b2', legs: '#23305a', skirt: '#23305a', shawl: '#2f4a3e', hair: 'bun', hairCol: '#6b3a26', shoes: '#2a2522' },
  KID: { torso: '#4f6273', style: 'kid', sleeve: '#4f6273', legs: '#383a44', legsLower: '#cfcbc0', hair: 'kidcap', hairCol: '#7a5232', hatCol: '#4a4a52', kid: true, shoes: '#2a2522' },
  STOKER: { torso: '#3a3a3e', style: 'singlet', skinArms: true, braces: '#5a4632', legs: '#3b2f26', shoes: '#1e1a18', hair: 'crop', hairCol: '#1c1a1a', soot: true, thickBrows: true },
  GENT: { torso: '#18171d', style: 'tail', sleeve: '#18171d', legs: '#18171d', shoes: '#0e0d12', hair: 'top', hatCol: '#16151b', hairCol: '#5b5f68', moustache: 'waxed', beard: 'goatee', beardCol: '#5b5f68', buttons: '#d9d6cf' },
  LADY: { torso: '#e6dccb', style: 'gown', sleeve: '#e6dccb', sleeveLower: '#f4f4f6', skirt: '#ddd1bc', sash: '#c9a25a', pearls: true, hair: 'updo', hairCol: '#3a2a22', feather: true, legs: '#ddd1bc', shoes: '#2a2522' },
  OFFICER: { torso: '#1d2747', style: 'double', sleeve: '#1d2747', cuffs: true, legs: '#1a2240', shoes: '#0e0d12', hair: 'officer', hatCol: '#1a2240', hairCol: '#c9ccd3', beard: 'full', beardCol: '#a9adb6' },
  OLD: { torso: '#4c4033', style: 'jacket', inner: '#4c4033', shirt: '#cfc8b8', sleeve: '#cfc8b8', legs: '#3a3530', shoes: '#2a2522', hair: 'bald', hairCol: '#b4b8c1', moustache: 'big', beardCol: '#b4b8c1', browCol: '#8f939c' },
  SAILOR: { torso: '#1f2a44', style: 'blouse', sleeve: '#1f2a44', legs: '#1a1f30', shoes: '#151515', hair: 'cap', hairCol: '#2a2020', hatCol: '#1a1f30' },
  SECOND: { torso: '#3d4a5e', style: 'jacket', inner: '#2a2f3a', shirt: '#e2ded4', sleeve: '#3d4a5e', legs: '#2a2f3a', shoes: '#1a1a1e', hair: 'crop', hairCol: '#4a3a2e', moustache: 'waxed' },
};
export const kv = (k: string, o: Record<string, unknown> = {}) => ({ ...K[k], ...o });

// ---------------- crowd variety: every card in a shot is its own person ----------------
// deterministic per index: palette, hair or hat, facial hair, build details. cls: poor (third class / crew),
// mid (second class, quayside public), rich (first class).
const HAIRC = ["#1c1714", "#3b2a20", "#5a3a26", "#7a5232", "#a0703a", "#c9a46a", "#6b6f78", "#b4b8c1", "#8a3a22"];
const PAL = {
  poor: { m: ["#5a4a3a", "#4a5040", "#3e4652", "#6b4b34", "#4c4033", "#5c5048", "#3a3a3e", "#6a5a3e"], w: ["#6a4a3e", "#4a4a5a", "#5a5a46", "#7a5a4a", "#3e4a5a", "#6a3e3a"], sk: ["#3a2a2a", "#2a3040", "#4a3a2a", "#34363f", "#3a4a3a"], sh: ["#5a4632", "#2f4a3e", "#6a3a32", "#4a4a52", "#7a6a4a", "#3a3a5a"] },
  mid: { m: ["#3d4a5e", "#4a3e36", "#2e3440", "#5a5048", "#3a4436", "#46404a"], w: ["#cfc6b2", "#a8b4c4", "#c4a8a0", "#9aa890", "#b8a890", "#d8c8c0"], sk: ["#23305a", "#3a2a3a", "#2a3a2a", "#4a3a2a", "#3a3a4a"], sh: ["#5a4a6a", "#2f4a3e", "#6a4a3a"] },
  rich: { m: ["#18171d", "#1c1d26", "#22202a", "#1a1e2a"], w: ["#e6dccb", "#c9b8d8", "#b8c8d8", "#d8b8b0", "#c8d4c0", "#7a2a3a", "#2e5a4a", "#3d5c8f"], sk: [], sh: [] },
};
export function variety(i: number, cls: "poor" | "mid" | "rich", sex?: "m" | "f" | "k") {
  let s = (i + 1) * 7919 + (cls === "poor" ? 11 : cls === "mid" ? 23 : 37);
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pk = <X,>(a: X[]) => a[Math.floor(r() * a.length)];
  const P = PAL[cls]; const who = sex ?? (r() < 0.12 ? "k" : r() < 0.5 ? "m" : "f");
  const hairCol = pk(HAIRC);
  if (who === "k") { const kt = pk(P.m.length ? P.m : PAL.poor.m); return { torso: kt, style: "kid", sleeve: kt, legs: pk(["#383a44", "#3a3028", "#2a2a34"]), legsLower: pk(["#cfcbc0", "#8a8478", "#cfcbc0"]), hair: r() < 0.6 ? "kidcap" : "crop", hairCol, hatCol: pk(["#4a4a52", "#5a4a3a", "#3a3a44"]), kid: true, shoes: "#2a2522" } as Record<string, unknown>; }
  if (who === "m") {
    const torso = pk(P.m), hats = cls === "rich" ? ["top", "top", "bowler", "crop", "boater"] : cls === "mid" ? ["bowler", "boater", "cap", "crop", "bowler"] : ["cap", "cap", "crop", "bald", "bowler"];
    const h = pk(hats), o: Record<string, unknown> = { torso, style: cls === "rich" ? pk(["tail", "jacket"]) : pk(["jacket", "jacket", "double"]), inner: cls === "poor" ? pk(["#3a3330", "#4a4038", torso]) : torso, shirt: pk(["#d9d3c4", "#e8e4da", "#cfc8b8"]), sleeve: torso, legs: pk(cls === "rich" ? ["#18171d"] : ["#34363f", "#3a3530", "#2a2f3a", "#4a4036"]), shoes: "#2a2522", hairCol };
    if (h === "bowler" || h === "boater") { o.hair = "crop"; o.hat = h; o.hatCol = h === "boater" ? pk(["#d8c08a", "#e2cfa0"]) : pk(["#1c1a1e", "#3a2e26", "#2a2a30"]); o.ribbon = pk(["#2a2f4a", "#5a1e24", "#1c1c1c"]); }
    else { o.hair = h; o.hatCol = pk(["#5d5a52", "#4a4038", "#3a3a44", "#6a5a46", "#16151b"]); }
    const fh = r(); if (fh < 0.25) o.moustache = pk(["walrus", "waxed", "big"]); else if (fh < 0.4) { o.beard = "full"; o.beardCol = hairCol; } else if (fh < 0.5) { o.beard = "goatee"; o.moustache = "waxed"; } else if (fh < 0.6) o.thickBrows = true;
    if (o.moustache || o.beard) o.beardCol = hairCol;
    if (cls === "poor" && r() < 0.35) o.neck = pk(["#7a3d30", "#3a4a6a", "#6a5a3a", "#8a7a5a"]);
    if (cls === "rich") o.buttons = "#d9d6cf";
    return o;
  }
  const torso = pk(P.w), o: Record<string, unknown> = { torso, style: cls === "rich" ? "gown" : "blouse", sleeve: torso, hairCol, shoes: "#2a2522" };
  if (cls === "rich") { o.skirt = torso; o.legs = torso; o.sleeveLower = pk(["#f4f4f6", torso]); o.sash = pk(["#c9a25a", "#e8e4dc", undefined]); o.pearls = r() < 0.5; o.hair = "updo"; if (r() < 0.55) { o.hat = "ladyhat"; o.hatCol = pk(["#2a2430", "#e8e0d0", "#5a3a4a", "#3a4a5a"]); o.ribbon = pk(["#7a2a3a", "#c9a25a", "#2a4a3a"]); o.flower = pk(["#e6c6c0", "#f2efe8", "#c94a5a"]); } else o.feather = r() < 0.5; }
  else { o.skirt = pk(P.sk.length ? P.sk : ["#23305a"]); o.legs = o.skirt; o.hair = pk(["bun", "bun", "updo"]); if (r() < 0.5) o.shawl = pk(P.sh); if (cls === "poor" && r() < 0.45) { o.hat = "scarf"; o.hatCol = pk(["#6a5a4a", "#4a3a3a", "#5a6a7a", "#8a6a4a", "#3a4a3a"]); } else if (cls === "mid" && r() < 0.5) { o.hat = "ladyhat"; o.hatCol = pk(["#3a3a44", "#6a4a3a", "#d8c8b0"]); o.ribbon = pk(["#7a2a3a", "#2a3a5a"]); } }
  return o;
}
