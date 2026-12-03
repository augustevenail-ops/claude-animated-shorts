// Shared renderer / post chain / light presets / character cards for the "24 heures avant" Titanic stills.
// Post chain copied from the bridge short: ink -> lens pre -> lens main -> bloom -> NEUTRAL tone map -> grade.
import * as THREE from "three";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BlendFunction } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GradeParams } from "./grade";
import { FinishEffect, FinishParams, FINISH_NIGHT } from "./finish";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { Pen, fxContact } from "./toon";

export const W = 1080, H = 1920;
type C3 = [number, number, number];
export type Preset = {
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number; sat: number; bounce: C3;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  sunCol: string; sunI: number; fog: string; fogNear: number; fogFar: number;
  rim?: C3; // cool silhouette light added to every world material (0 = off)
};
export const NIGHT: Preset = {
  // moonless, starry night: cool blue key (starlight / sky glow), deep violet-blue shade, never black
  lit: [0.62, 0.78, 1.15], shade: [0.13, 0.16, 0.34], lift: [0.03, 0.05, 0.12], lambert: 0.4, sideK: 0.85, term: 0.25, sat: 1.05, bounce: [0, 0, 0],
  charTint: [0.62, 0.72, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.85, 1.0],
  sunCol: "#9fb8ff", sunI: 1.0, fog: "#1d3561", fogNear: 120, fogFar: 1400,
};
export const GOLDEN: Preset = {
  // same as the bridge golden preset (lights.ts), fog pushed out for the open sea
  lit: [1.5, 0.68, 0.24], shade: [0.15, 0.15, 0.3], lift: [0.04, 0.06, 0.17], lambert: 0.35, sideK: 0.82, term: 0.07, sat: 1.1, bounce: [0.04, 0.02, 0],
  charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95],
  sunCol: "#ffab5e", sunI: 5.5, fog: "#efb489", fogNear: 60, fogFar: 900,
};
export const GRADE_NIGHT: GradeParams = {
  ky: [0, 0.1, 0.27, 0.56, 0.8, 0.93, 1], sat: [1.0, 1.1, 1.05],
  tintS: [0.025, -0.005], tintM: [0.012, 0], tintH: [-0.01, 0.008], vig: [0.22, 0.4],
};
export const GRADE_GOLD: GradeParams = {
  ky: [0, 0.09, 0.245, 0.54, 0.8, 0.93, 1], sat: [1.0, 1.12, 1.15],
  tintS: [0.02, 0.002], tintM: [0, 0], tintH: [-0.012, 0.006], vig: [0.2, 0.4],
};

export function applyPreset(P: Preset, scene: THREE.Scene, sun: THREE.DirectionalLight) {
  TONE.uLitCol.value.set(...P.lit); TONE.uShadeCol.value.set(...P.shade); TONE.uShadeLift.value.set(...P.lift);
  TONE.uRimCol.value.set(...(P.rim ?? [0, 0, 0]));
  TONE.uLambert.value = P.lambert; TONE.uSideK.value = P.sideK; TONE.uTerm.value = P.term; TONE.uBounce.value.set(...P.bounce); TONE.uSat.value = P.sat;
  CHAR.uCharTint.value.set(...P.charTint); CHAR.uCharShade.value = P.charShade; CHAR.uGrad.value = P.charGrad;
  CHAR.uBodyGrad.value = P.bodyGrad; CHAR.uSideTint.value.set(...P.sideTint);
  sun.color.set(P.sunCol); sun.intensity = P.sunI;
  scene.fog = new THREE.Fog(untone(P.fog), P.fogNear, P.fogFar);
}

/** world material: Lambert + two-tone shading */
export const mat = (color: THREE.ColorRepresentation, opts: THREE.MeshLambertMaterialParameters = {}) =>
  twoTone(new THREE.MeshLambertMaterial({ color, ...opts }));
/** self-lit HDR material (windows, lamps): bloom picks values > 1 */
export const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), fog: false, toneMapped: true });

export function setup(cv: HTMLCanvasElement, fov: number) {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(fov, W / H, 1.0, 6000);
  cam.layers.enable(NOINK);
  const sun = new THREE.DirectionalLight("#ffffff", 1);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  scene.add(sun, sun.target);
  return { renderer, scene, cam, sun };
}

export function compose(renderer: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, grade: GradeParams, focus: number, cInf: number, ink = {}, finish: FinishParams = FINISH_NIGHT, time = 0) {
  const composer = new EffectComposer(renderer, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
  composer.addPass(new RenderPass(scene, cam));
  const inkPass = new InkPass(scene, cam, ink);
  composer.addPass(inkPass);
  const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
  lens.focus = focus; lens.cInf = cInf;
  composer.addPass(new EffectPass(cam, lens.pre));
  composer.addPass(new EffectPass(cam, lens.main));
  // bloom: a tight core plus a wide soft halation so practical lights read as glowing in the night air
  const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.85 * ((globalThis as unknown as { __BLOOM?: number }).__BLOOM ?? 1), luminanceThreshold: 0.9, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 8, radius: 0.72 });
  const g = new GradeEffect(grade, 1);
  composer.addPass(new EffectPass(cam, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), g));
  const fin = new FinishEffect(finish); fin.time = time;
  composer.addPass(new EffectPass(cam, fin));
  composer.setSize(W, H, false);
  return { composer, inkPass, render: () => { noInkFallback(scene); composer.render(); } };
}

// ---------------- character cards ----------------
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const canvasTex = (w: number, h: number, k: number, draw: (p: Pen) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0); draw(new Pen(g));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
/** lit flat character card (600 x 1000 design units, soles at y 975), yaw-facing the camera */
export function actor(parent: THREE.Object3D, cam: THREE.Camera, x: number, y: number, z: number, draw: (p: Pen) => void, scale = 1, mirror = false, shadowCol = "#8a8fb0") {
  const tex = canvasTex(1200, 2000, 2, draw);
  const m = cardShade(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
  const mesh = new THREE.Mesh(BODY, m);
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
  mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
  mesh.position.set(x, y, z); mesh.scale.set(mirror ? -scale : scale, scale, scale);
  mesh.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
  mesh.receiveShadow = true; mesh.castShadow = true; mesh.renderOrder = 1; mesh.layers.set(NOINK);
  parent.add(mesh);
  // contact blob on the ground
  const bt = canvasTex(128, 128, 1, (p) => fxContact(p, shadowCol)); bt.generateMipmaps = false; bt.minFilter = THREE.LinearFilter;
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.75 * scale, 0.42 * scale), blobMaterial(bt));
  blob.rotation.x = -Math.PI / 2; blob.position.set(x, y + 0.01, z); blob.renderOrder = 0.5; blob.layers.set(NOINK);
  parent.add(blob);
  return mesh;
}

/** soft camera-facing sprite on NOINK (stars, glows, smoke) */
export function sprite(tex: THREE.Texture, color: THREE.Color, size: number, pos: THREE.Vector3, additive = true) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, fog: false, depthWrite: false, transparent: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(size, size, 1); s.position.copy(pos); s.layers.set(NOINK);
  return s;
}
export const radialTex = (stops: [number, string][]) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, c] of stops) gr.addColorStop(k, c);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/** gradient sky dome (on NOINK, written through untone so the on-screen colours hit the targets) */
export function skyDome(stops: string[], elev: number[], stars = 0, seed = 1) {
  const c = stops.map((h) => untone(h));
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { c0: { value: c[0] }, c1: { value: c[1] }, c2: { value: c[2] }, c3: { value: c[3] }, c4: { value: c[4] }, e: { value: new THREE.Vector4(...elev.slice(1)) } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 c0,c1,c2,c3,c4; uniform vec4 e; varying vec3 vD;
      void main(){ float el = degrees(asin(clamp(vD.y,-1.0,1.0)));
        vec3 c = mix(c0,c1,smoothstep(0.0,e.x,el)); c = mix(c,c2,smoothstep(e.x,e.y,el)); c = mix(c,c3,smoothstep(e.y,e.z,el)); c = mix(c,c4,smoothstep(e.z,e.w,el));
        gl_FragColor = vec4(c,1.0); }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), m);
  dome.layers.set(NOINK); dome.frustumCulled = false; dome.renderOrder = -10;
  const g = new THREE.Group(); g.add(dome);
  if (stars) {
    const pos: number[] = [], col: number[] = [];
    let s = seed;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < stars; i++) {
      const az = r() * Math.PI * 2, el = Math.asin(0.04 + 0.96 * r() ** 0.8);
      pos.push(2800 * Math.cos(el) * Math.sin(az), 2800 * Math.sin(el), 2800 * Math.cos(el) * Math.cos(az));
      const b = 0.6 + 2.2 * r() ** 6;
      col.push(b, b, b * 1.05);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, map: radialTex([[0, "#ffffff"], [0.35, "#ffffff"], [1, "rgba(255,255,255,0)"]]), transparent: true }));
    pts.layers.set(NOINK); pts.frustumCulled = false; pts.renderOrder = -9;
    g.add(pts);
  }
  return g;
}
