// HOOK (premium 3D pass) — 15 April 1912, ~2:15 am. Moonless, starry, calm sea, ice all around.
// The world is built in code: faceted animated sea with a real planar reflection, painted ship, faceted ice,
// lifeboats and swimmers, hand-drawn characters (reference style) as cards, ink outlines, lens blur, bloom, grade.
// Drone shot: 5 s, a fast descending spiral (230 m up, 1.5 km out, behind the stern) round to the port beam (58 m up, 430 m off).
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { setup, compose, applyPreset, Preset, mat, radialTex } from "./common";
import { buildTitanic, iceberg, DECK_BOAT, HULL_H, HALF, halfWidth } from "./ship";
import { untone, setAreaGlow } from "./shade";
import { FINISH_NIGHT } from "./finish";
import { NOINK } from "./ink";
import { GradeParams } from "./grade";
import { drawChar } from "./charlib.js";

export const NIGHT2: Preset = {
  lit: [0.32, 0.41, 0.74], shade: [0.055, 0.07, 0.22], lift: [0.015, 0.025, 0.09], lambert: 0.45, sideK: 0.85, term: 0.3, sat: 1.1, bounce: [0, 0, 0],
  charTint: [0.7, 0.78, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.85, 1.0],
  sunCol: "#a8b8ff", sunI: 1.0, fog: "#4a5edc", fogNear: 250, fogFar: 2600, rim: [0.05, 0.08, 0.2],
};
export const GRADE_N2: GradeParams = { ky: [0, 0.055, 0.17, 0.42, 0.7, 0.9, 1], sat: [1.05, 1.15, 1.05], tintS: [0.03, -0.004], tintM: [0.015, 0], tintH: [-0.01, 0.008], vig: [0.28, 0.38] };

// ---------------- layout (world metres; ship centre at SHIP_C, long axis along X) ----------------
const SHIP_C = new THREE.Vector3(48, 0, 0);
const DUR = 5; // seconds
const ORBIT_C = new THREE.Vector3(60, 0, 0);   // the drone circles the visible part of the wreck
const PASS_BOAT = new THREE.Vector3(150, -0.32, 250); // lifeboat with the passengers, in front of the approach
const BOATS: [number, number, number][] = [[-230, 300, 1.2], [-420, -70, 2.6], [380, 330, -0.4], [540, -190, 0.9], [-560, 560, 2.0], [700, 120, 0.3], [-90, -380, 1.9]];
const MOON = new THREE.Vector3(-0.35, 0.12, -0.93).normalize();

/** drone: a fast descending spiral from behind the raised stern round to the port beam.
 *  ease-out (quick start, gentle arrival), banked into the turn, with a little low-frequency hand-held wander */
const easeS = (t: number) => { const u = Math.min(Math.max(t / DUR, 0), 1); return 1 - Math.pow(1 - u, 2.0); };
function dronePos(t: number, out: THREE.Vector3) {
  const s = easeS(t);
  const th = 1.35 + (0.12 - 1.35) * s, r = 1500 + (430 - 1500) * s, h = 230 + (58 - 230) * (s * s * (3 - 2 * s));
  out.set(ORBIT_C.x + r * Math.sin(th), h, ORBIT_C.z + r * Math.cos(th));
  out.x += 1.6 * Math.sin(t * 1.3 + 0.4) + 0.7 * Math.sin(t * 3.1);
  out.y += 1.0 * Math.sin(t * 1.9) + 0.4 * Math.sin(t * 4.3 + 1.0);
  out.z += 1.2 * Math.sin(t * 1.1 + 2.0);
  return out;
}
const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const pathPts: THREE.Vector2[] = Array.from({ length: 101 }, (_, i) => { const p = dronePos((i / 100) * DUR, new THREE.Vector3()); return new THREE.Vector2(p.x, p.z); });
function distToPath(x: number, z: number) {
  const P = new THREE.Vector2(x, z); let d = Infinity;
  for (let i = 0; i < pathPts.length - 1; i++) {
    const a = pathPts[i], b = pathPts[i + 1], ab = b.clone().sub(a), t = Math.max(0, Math.min(1, P.clone().sub(a).dot(ab) / ab.lengthSq()));
    d = Math.min(d, P.distanceTo(a.clone().add(ab.multiplyScalar(t))));
  }
  return d;
}

// ---------------- water streams: continuous arcs pouring out of the hull, flowing texture, mist where they land ----------------
function makeStreams(src: Emitter[], t: number, seed: number) {
  const r = rng(seed), grp = new THREE.Group(), landings: Emitter[] = [];
  const mk = (rad: number, a: number) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    uniforms: { uTime: { value: t }, uA: { value: a }, uSeed: { value: r() * 10 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uTime, uA, uSeed; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float flow = n(vec2(vUv.x * 22.0 - uTime * 9.0 + uSeed, vUv.y * 6.0)) * 0.6 + n(vec2(vUv.x * 60.0 - uTime * 14.0, vUv.y * 12.0 + uSeed)) * 0.4;
        float a = uA * (0.45 + 0.75 * flow) * smoothstep(0.0, 0.05, vUv.x) * (1.0 - smoothstep(0.8, 1.0, vUv.x));
        gl_FragColor = vec4(vec3(0.8, 0.9, 1.15) * (1.0 + 0.6 * flow), a);
      }`,
  });
  void mk;
  const picks = src.filter(() => r() < 0.55).slice(0, 9);
  for (const e of picks) {
    const vo = 6 + r() * 5, vu = 1 + r() * 2.5, va = (r() - 0.5) * 1.5, pts: THREE.Vector3[] = [];
    for (let a = 0; a < 4; a += 0.05) {
      const y = e.P.y + vu * a - 4.9 * a * a;
      pts.push(new THREE.Vector3(e.P.x + (e.out.x * vo + e.along.x * va) * a, Math.max(y, -0.2), e.P.z + (e.out.z * vo + e.along.z * va) * a));
      if (y < -0.2) break;
    }
    if (pts.length < 4) continue;
    const curve = new THREE.CatmullRomCurve3(pts);
    const core = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.45 + r() * 0.25, 8), mk(0, 0.85));
    const veil = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 1.2 + r() * 0.5, 8), mk(0, 0.2));
    for (const m of [core, veil]) { m.layers.set(NOINK); m.renderOrder = 3; grp.add(m); }
    const L = pts[pts.length - 1]; landings.push({ P: new THREE.Vector3(L.x, 0.2, L.z), out: e.out, along: e.along, kind: 0 });
  }
  return { grp, landings };
}

// ---------------- water spray: jets of water and air bursting from the hull as it floods, mist at the waterline ----------------
type Emitter = { P: THREE.Vector3; out: THREE.Vector3; along: THREE.Vector3; kind: number };
function makeSpray(em: Emitter[], t: number, seed: number) {
  const r = rng(seed), pos: number[] = [], size: number[] = [], alpha: number[] = [];
  for (const e of em) {
    const N = e.kind === 1 ? 140 : 70, T = e.kind === 1 ? 1.1 + r() * 0.6 : 1.6 + r() * 1.0;
    for (let i = 0; i < N; i++) {
      const ph = (i / N) * T + r() * 0.1, a = (t + ph) % T, k = a / T;
      const vo = e.kind === 1 ? 9 + r() * 9 : 1.5 + r() * 4, vu = e.kind === 1 ? 4 + r() * 7 : 5 + r() * 9, va = (r() - 0.5) * 3;
      const x = e.P.x + e.out.x * vo * a + e.along.x * va * a, z = e.P.z + e.out.z * vo * a + e.along.z * va * a, y = e.P.y + vu * a - 4.9 * a * a;
      if (y < -0.3) continue;
      pos.push(x, Math.max(y, 0.1), z); size.push((0.35 + r() * 0.8) * (1 + 1.6 * k)); alpha.push((1 - k) * (0.4 + 0.5 * r()));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1)); geo.setAttribute("aAlpha", new THREE.Float32BufferAttribute(alpha, 1));
  const tex = radialTex([[0, "rgba(255,255,255,1)"], [0.4, "rgba(255,255,255,0.7)"], [1, "rgba(255,255,255,0)"]]);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uTex: { value: tex }, uScale: { value: 1920 / (2 * Math.tan(THREE.MathUtils.degToRad(20))) } },
    vertexShader: `attribute float aSize; attribute float aAlpha; uniform float uScale; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(aSize * uScale / -mv.z, 1.5, 120.0); vA = aAlpha; }`,
    fragmentShader: `uniform sampler2D uTex; varying float vA; void main(){ float a = texture2D(uTex, gl_PointCoord).a * vA; gl_FragColor = vec4(vec3(0.82, 0.9, 1.12) * 1.25, a); }`,
  });
  const pts = new THREE.Points(geo, m); pts.layers.set(NOINK); pts.frustumCulled = false; pts.renderOrder = 3;
  return pts;
}

// ---------------- sea: faceted swell at three scales, planar reflection, patches, foam, sparkles ----------------
const WAVES = /* glsl */ `
uniform float uTime;
float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hsh(i), hsh(i+vec2(1,0)), f.x), mix(hsh(i+vec2(0,1)), hsh(i+vec2(1,1)), f.x), f.y); }
float seaH(vec2 p){
  float t = uTime;
  float h = 0.30 * sin(dot(p, vec2(0.052, 0.021)) + t * 0.85)
          + 0.20 * sin(dot(p, vec2(-0.031, 0.083)) + t * 1.15)
          + 0.10 * sin(dot(p, vec2(0.17, 0.11)) + t * 1.9)
          + 0.16 * (vnoise(p * 0.11 + vec2(t * 0.05, 0.0)) - 0.5)
          + 0.07 * (vnoise(p * 0.37 - vec2(0.0, t * 0.08)) - 0.5);
  return h;
}`;
export function makeSea(cam: THREE.PerspectiveCamera) {
  const geo = new THREE.PlaneGeometry(60000, 60000, 1, 1);
  const shader = {
    name: "SeaShader",
    uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 },
      deep: { value: untone("#0d2280") }, mid: { value: untone("#18389c") }, light: { value: untone("#2c5ac4") }, crest: { value: untone("#cfe2ff") },
      horizon: { value: untone("#21388e") }, camPos: { value: cam.position }, uSpark: { value: 1 }, uTrail: { value: 1 }, uCalm: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform mat4 textureMatrix; varying vec4 vUvR; varying vec3 vW;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vUvR = textureMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse; uniform float uSpark, uTrail, uCalm; uniform vec3 deep, mid, light, crest, horizon, camPos; varying vec4 vUvR; varying vec3 vW;
      ${WAVES}
      vec3 facetN(vec2 p, float s, float amp){
        vec2 q = p / s, c = floor(q), f = fract(q);
        vec2 a, b, d; if (f.x + f.y < 1.0) { a = c; b = c + vec2(1,0); d = c + vec2(0,1); } else { a = c + vec2(1,1); b = c + vec2(0,1); d = c + vec2(1,0); }
        // jitter the lattice a little so the facets do not read as a grid
        vec2 ja = (vec2(hsh(a), hsh(a+7.1)) - 0.5) * 0.35, jb = (vec2(hsh(b), hsh(b+7.1)) - 0.5) * 0.35, jd = (vec2(hsh(d), hsh(d+7.1)) - 0.5) * 0.35;
        vec3 A = vec3((a+ja)*s, 0.0), B = vec3((b+jb)*s, 0.0), D = vec3((d+jd)*s, 0.0);
        A.z = seaH(A.xy) * amp; B.z = seaH(B.xy) * amp; D.z = seaH(D.xy) * amp;
        vec3 n = normalize(cross(B - A, D - A)); if (n.z < 0.0) n = -n; return vec3(n.x, n.z, n.y);
      }
      void main(){
        vec2 p = vW.xz; float dist = length(vW - camPos);
        vec3 V = normalize(camPos - vW);
        vec3 nf = facetN(p, 2.2, 6.0);                                   // near facets
        vec3 nf2 = facetN(p, 8.0, 7.0);                                  // mid facets
        vec3 nf3 = facetN(p, 22.0, 9.0);                                 // swell facets, read from the drone height
        float e = 0.6; vec3 ns = normalize(vec3(seaH(p - vec2(e,0)) - seaH(p + vec2(e,0)), 2.0*e/3.0, seaH(p - vec2(0,e)) - seaH(p + vec2(0,e))));
        vec3 n0 = mix(nf, nf2, smoothstep(40.0, 160.0, dist));
        vec3 n1 = mix(n0, nf3, smoothstep(120.0, 380.0, dist));
        vec3 n = normalize(mix(n1, ns, smoothstep(400.0, 1300.0, dist)));
        vec3 nR = normalize(mix(vec3(0.0, 1.0, 0.0), normalize(mix(ns, n1, 0.06 * (1.0 - uCalm))), 0.4 * (1.0 - 0.94 * uCalm))); // reflection bends with the smooth swell, not the facets
        float tone = dot(n, normalize(vec3(-0.35, 1.0, 0.55)));
        vec3 base = mix(deep, mid, smoothstep(0.93, 0.975, tone));
        base = mix(base, light, smoothstep(0.982, 0.997, tone));
        // slow colour patches on the open water, so the sea is not one flat blue
        float pch = vnoise(p * 0.006 + vec2(7.0, 3.0)) * 0.7 + vnoise(p * 0.02) * 0.3;
        base = mix(base, mix(mid, light, 0.3), smoothstep(0.52, 0.8, pch) * 0.45);
        base = mix(base, deep * 0.8, smoothstep(0.3, 0.1, pch) * 0.35);
        float ndv = max(dot(n, V), 0.0);
        float fres = mix(0.3, 0.92, pow(1.0 - max(dot(nR, V), 0.0), 3.0));
        vec4 uv = vUvR; uv.xy += vec2(nR.x * 0.12, nR.z * 1.6) * 0.06 * uv.w;
        vec3 refl = texture2DProj(tDiffuse, uv).rgb;
        refl *= mix(0.5, 1.0, clamp((refl.r - refl.b) * 4.0 + 0.15, 0.0, 1.0)); // cool reflections (ice, sky) sink, warm lights stay
        vec3 col = mix(base, refl, fres * 0.62);
        col += max(refl - vec3(0.55), 0.0) * 1.6;                          // light streaks from the ship
        // light trails: the lit windows smeared down the swell, broken by the waves
        vec3 trail = vec3(0.0);
        for (int i = -8; i <= 8; i++) {
          float fi = float(i); vec4 u2 = uv; u2.y += fi * mix(0.013, 0.0045, uCalm) * uv.w;
          u2.x += sin(p.y * 0.9 + fi * 1.7 + uTime * 2.2) * 0.0012 * uv.w * (1.0 - uCalm);
          trail += max(texture2DProj(tDiffuse, u2).rgb - vec3(0.5), 0.0) * (1.0 - abs(fi) / 9.0);
        }
        col += uTrail * trail * 0.3 * mix(0.55 + 0.9 * vnoise(p * 0.5 + uTime), 1.0, uCalm);
        float h = seaH(p);
        float foam = smoothstep(0.37, 0.45, h + 0.2 * (vnoise(p * 1.6) - 0.5)) * (1.0 - smoothstep(40.0, 240.0, dist));
        col = mix(col, crest, foam * 0.14);
        // wind lines: thin light streaks on the swell, mid distance only
        float streak = smoothstep(0.86, 0.97, vnoise(vec2(p.x * 0.02, p.y * 0.5 + uTime * 0.2)));
        col = mix(col, crest, streak * 0.03 * smoothstep(60.0, 260.0, dist) * (1.0 - smoothstep(900.0, 2000.0, dist)));
        float sp = step(0.992, hsh(floor(p * 1.6))) * smoothstep(0.97, 0.995, tone) * (1.0 - smoothstep(30.0, 260.0, dist));
        col += crest * sp * 1.4 * uSpark;
        col = mix(col, horizon, smoothstep(700.0, 5000.0, dist) * 0.85);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const sea = new Reflector(geo, { textureWidth: 1080, textureHeight: 1920, clipBias: 0.003, shader, multisample: 4 });
  sea.rotation.x = -Math.PI / 2;
  (sea as unknown as { camera: THREE.Camera }).camera.layers.enableAll();
  sea.layers.set(NOINK);
  return sea;
}

// ---------------- sky: gradient, milky way, cirrus, warm horizon glow toward the ship, stars ----------------
export function makeSky(center: THREE.Vector3, shipDir: THREE.Vector3, t: number, moonOn: boolean) {
  const c = ["#22409c", "#1a338a", "#122672", "#0b1856", "#050c38"].map((h) => untone(h));
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      c0: { value: c[0] }, c1: { value: c[1] }, c2: { value: c[2] }, c3: { value: c[3] }, c4: { value: c[4] },
      uCloud: { value: untone("#1c3088") }, uHaze: { value: untone("#3556b0") }, uWarm: { value: new THREE.Color(0.55, 0.26, 0.09) }, uShip: { value: shipDir }, uMoon: { value: MOON }, uMoonOn: { value: moonOn ? 1 : 0 },
    },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 c0,c1,c2,c3,c4,uCloud,uWarm,uShip,uMoon,uHaze; uniform float uMoonOn; varying vec3 vD;
      float hsh(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
      float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fbm(vec3 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*vn(p); p*=2.03; a*=0.5; } return s; }
      void main(){ float el = degrees(asin(clamp(vD.y,-1.0,1.0)));
        vec3 c = mix(c0,c1,smoothstep(0.0,4.0,el)); c = mix(c,c2,smoothstep(4.0,14.0,el)); c = mix(c,c3,smoothstep(14.0,32.0,el)); c = mix(c,c4,smoothstep(32.0,75.0,el));
        c = mix(c, uHaze, (1.0 - smoothstep(0.0, 7.0, el)) * 0.5); // pale haze band sitting on the horizon
        // milky way: a cloudy band along a tilted great circle, with dark dust lanes and fine star-cloud grain
        vec3 ax = normalize(vec3(0.75, 0.55, 0.36)); float band = exp(-pow(dot(vD, ax) / 0.16, 2.0));
        float cl = fbm(vD * 6.0), dust = fbm(vD * 14.0 + 3.0), grain = vn(vD * 60.0);
        c += vec3(0.12, 0.18, 0.4) * band * smoothstep(0.35, 0.8, cl) * (1.0 - 0.7 * smoothstep(0.5, 0.75, dust)) * smoothstep(2.0, 20.0, el);
        c += vec3(0.06, 0.09, 0.22) * band * grain * 0.35 * smoothstep(4.0, 20.0, el);
        // high cirrus: long thin wisps lit by starlight
        float cir = fbm(vec3(vD.x * 3.0, vD.y * 11.0, vD.z * 3.0) + 2.0);
        c = mix(c, uCloud, smoothstep(0.46, 0.72, cir) * smoothstep(6.0, 26.0, el) * 0.5);
        // warm haze on the horizon where the lit ship is
        float g = max(dot(vD, uShip), 0.0);
        c += uWarm * pow(g, 60.0) * 0.0 * (1.0 - smoothstep(1.0, 8.0, el)); // (warm glow off: it turned the blue horizon violet)
        // the moon: a large stylised disc with soft maria, a halo and a wide glow lifting the sky around it
        if (uMoonOn > 0.5) {
          float md = dot(vD, uMoon), rad = radians(2.3);
          vec3 mu = normalize(cross(uMoon, vec3(0.0, 1.0, 0.0))), mv = cross(mu, uMoon);
          vec2 q = vec2(dot(vD - uMoon, mu), dot(vD - uMoon, mv)) / rad;
          float disc = smoothstep(cos(rad * 1.05), cos(rad), md);
          float maria = smoothstep(0.45, 0.7, fbm(vec3(q * 2.2, 5.0))) * 0.28 + smoothstep(0.6, 0.8, vn(vec3(q * 7.0, 2.0))) * 0.1;
          vec3 moonCol = vec3(2.6, 2.5, 2.2) * (1.0 - maria) * (0.9 + 0.1 * (1.0 - dot(q, q)));
          c += vec3(0.30, 0.36, 0.62) * pow(max(md, 0.0), 900.0) * 1.2 + vec3(0.07, 0.09, 0.2) * pow(max(md, 0.0), 30.0);
          c = mix(c, moonCol, disc);
        }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const g = new THREE.Group(); g.position.copy(center);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 64, 32), m); dome.layers.set(NOINK); dome.frustumCulled = false; g.add(dome);
  const tex = radialTex([[0, "rgba(255,255,255,1)"], [0.3, "rgba(255,255,255,0.9)"], [1, "rgba(255,255,255,0)"]]);
  let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const cross = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 20); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    for (const [w, h] of [[128, 3], [3, 128]]) { const lg = w > h ? g.createLinearGradient(0, 0, 128, 0) : g.createLinearGradient(0, 0, 0, 128); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,0.9)"); lg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = lg; g.fillRect(64 - w / 2, 64 - h / 2, w, h); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (const [n, size, bright] of [[24000, 2.6, 1.6], [3600, 4.4, 2.8], [320, 7.5, 5.0], [45, 22, 3.2]] as const) {
    const pos: number[] = [], col: number[] = [];
    for (let i = 0; i < n; i++) {
      const az = r() * Math.PI * 2, el = Math.asin(0.02 + 0.98 * r() ** 0.9);
      pos.push(3800 * Math.cos(el) * Math.sin(az), 3800 * Math.sin(el), 3800 * Math.cos(el) * Math.cos(az));
      const b = bright * (0.4 + 0.6 * r()) * (0.72 + 0.28 * Math.sin(t * (2.5 + 5 * r()) + r() * 6.3)), warm = r(); // twinkle
      col.push(b * (0.85 + 0.15 * warm), b * 0.92, b * (1.05 - 0.15 * warm));
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, map: size > 20 ? cross : tex, transparent: true, depthWrite: false, fog: false, blending: size > 20 ? THREE.AdditiveBlending : THREE.NormalBlending }));
    pts.layers.set(NOINK); pts.frustumCulled = false; g.add(pts);
  }
  return g;
}

// ---------------- icebergs: faceted, flat-topped, cliffs, with a foam ring at the waterline ----------------
export function berg(seed: number, R: number, Hh: number) {
  let s = seed * 7919 + 3; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const peaks = Array.from({ length: 4 }, () => [(r() - 0.5) * 1.1, (r() - 0.5) * 1.1, 0.5 + 0.6 * r(), 0.25 + 0.3 * r()]);
  const NR = 14, NA = 34, pos: number[] = [];
  const P = (ri: number, ai: number) => {
    const rr = ri / NR, a = (ai / NA) * Math.PI * 2 + (ri % 2) * (Math.PI / NA);
    const wob = 1 + 0.22 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 7 + seed * 2);
    const x = Math.cos(a) * rr * wob, z = Math.sin(a) * rr * wob;
    let h = 0; for (const [px, pz, ph, pw] of peaks) h = Math.max(h, ph * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (pw * pw)));
    h = Math.max(h, 0.45 * (1 - rr * rr)); const cliff = 1 - Math.pow(rr, 6);
    const jit = (Math.sin(ri * 12.9 + ai * 78.2 + seed) * 43758.5453) % 1;
    return new THREE.Vector3(x * R, (h * cliff + 0.06 * jit) * Hh - (rr > 0.97 ? Hh * 0.15 : 0), z * R);
  };
  for (let ri = 0; ri < NR; ri++) for (let ai = 0; ai < NA; ai++) {
    const a = P(ri, ai), b = P(ri, ai + 1), c = P(ri + 1, ai), d = P(ri + 1, ai + 1);
    for (const t of [[a, c, b], [b, c, d]]) for (const v of t) pos.push(v.x, v.y, v.z);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat("#f0f6ff", { flatShading: true, side: THREE.DoubleSide, emissive: new THREE.Color(0.05, 0.08, 0.2) }));
  m.castShadow = true; m.receiveShadow = true; return m;
}

// ---------------- characters as hand-drawn cards ----------------
const PX = 150; // px per head radius on the card canvas
function charCard(o: Record<string, unknown>, R_m = 0.27, w = 520, h = 760, headY = 250) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  drawChar(cv.getContext("2d")!, { ...o, x: w / 2, y: headY, R: PX, legs: false });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const k = R_m / PX;
  const geo = new THREE.PlaneGeometry(w * k, h * k); geo.translate(0, -(h / 2 - (headY + 2.95 * PX)) * k, 0); // origin = bottom of the body
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.86, 0.9, 1.08) }));
  mesh.layers.set(NOINK); mesh.renderOrder = 1; return mesh;
}
function tinyFolkTex(seed: number) {
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const g = cv.getContext("2d")!;
  const cols = ["#2f3a6a", "#4a2a4a", "#2a4a5a", "#5a4a3a"]; g.fillStyle = cols[seed % 4];
  g.beginPath(); g.ellipse(32, 80, 16, 30, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.strokeStyle = "#1a1020"; g.stroke();
  g.fillStyle = "#f2dccc"; g.beginPath(); g.arc(32, 36, 20, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillRect(24, 108, 3, 20); g.fillRect(37, 108, 3, 20);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// swimmers' heads: dark hair, pale face, seen from above as tiny billboards
export function headTex(seed: number) {
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const g = cv.getContext("2d")!;
  const hair = ["#2a1d2c", "#5a3420", "#3a2a24", "#6a4a2a"][seed % 4];
  g.fillStyle = "#e6c7ae"; g.beginPath(); g.ellipse(32, 36, 15, 17, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = hair; g.beginPath(); g.ellipse(32, 28, 17, 12, 0, Math.PI, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(20,10,30,0.7)"; g.lineWidth = 3; g.beginPath(); g.ellipse(32, 36, 15, 17, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#f6f2e6"; g.beginPath(); g.ellipse(32, 56, 22, 8, 0, 0, Math.PI * 2); g.fill(); g.stroke(); // white cork lifejacket
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------- lifeboat ----------------
export function lifeboat() {
  const grp = new THREE.Group(); const Lh = 4.6, B = 1.35, D = 1.05, NX = 24, NS = 10;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NX; i++) {
    const x = -Lh + (2 * Lh * i) / NX, t = x / Lh, w = B * Math.pow(Math.max(0, 1 - t * t), 0.55), sheer = D + 0.25 * t * t;
    for (let j = 0; j <= NS; j++) { const a = Math.PI * (j / NS); const zz = -Math.cos(a) * w, yy = sheer - Math.sin(a) * D * Math.pow(Math.max(0.05, 1 - t * t), 0.25);
      pos.push(x, yy, zz); uv.push(i / NX, j / NS); }
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + NS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const plank = (base: string, line: string) => { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const g = cv.getContext("2d")!; g.fillStyle = base; g.fillRect(0, 0, 512, 256);
    for (let k = 0; k < 10; k++) { g.fillStyle = line; g.fillRect(0, k * 25.6, 512, 3); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; g.fillRect(Math.random() * 512, Math.random() * 256, 40 + Math.random() * 80, 3); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const outer = new THREE.Mesh(geo, mat("#ffffff", { map: plank("#f4f0ea", "rgba(60,60,120,0.35)"), side: THREE.BackSide }));
  const inner = new THREE.Mesh(geo, mat("#ffffff", { map: plank("#b07a52", "rgba(60,30,20,0.5)"), side: THREE.FrontSide }));
  grp.add(outer, inner);
  // gunwale
  const rim: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const t = -1 + (2 * i) / 40, w = B * Math.pow(Math.max(0, 1 - t * t), 0.55); rim.push(new THREE.Vector3(t * Lh, D + 0.25 * t * t, w)); }
  for (let i = 40; i >= 0; i--) { const p = rim[i]; rim.push(new THREE.Vector3(p.x, p.y, -p.z)); }
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 120, 0.07, 6, true), mat("#9a6a44")));
  for (const x of [-2.6, -0.9, 0.9, 2.6]) { const t = x / Lh, w = B * Math.pow(1 - t * t, 0.55); const th = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 2 * w * 0.95), mat("#a87650")); th.position.set(x, 0.55, 0); grp.add(th); }
  return grp;
}

export function hook3d(cv: HTMLCanvasElement, q: URLSearchParams) {
  const t = Number(q.get("t") ?? 0);
  const { renderer, scene, cam, sun } = setup(cv, 40);
  { const safe = Number(q.get("safe") ?? 1); cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(40) / 2) / safe)); }
  const CP = dronePos(t, new THREE.Vector3());
  const sE = easeS(t), LK = new THREE.Vector3(10, -10, -20).lerp(new THREE.Vector3(70, 3, 0), sE);
  LK.x += 6 * Math.sin(t * 0.9 + 1.0); LK.y += 2 * Math.sin(t * 1.4); // the pilot's framing drifts a little
  // still frames (look-dev): explicit camera position and target, same environment as the hook
  if (q.get("cp")) { const v = q.get("cp")!.split(",").map(Number); CP.set(v[0], v[1], v[2]); }
  if (q.get("lk")) { const v = q.get("lk")!.split(",").map(Number); LK.set(v[0], v[1], v[2]); }
  cam.position.copy(CP); cam.lookAt(LK);
  cam.rotateZ(-0.06 * (1 - sE) - 0.004 + 0.005 * Math.sin(t * 2.1)); // banked into the left-hand turn, levelling out on arrival
  if (q.get("roll")) cam.rotateZ(Number(q.get("roll"))); // still frames: extra roll (e.g. a top-down shot with the ship upright in frame)
  cam.far = 20000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  setAreaGlow(cam, new THREE.Vector3(62, 14, 0), [0.6, 0.32, 0.12], 140); // the lit ship warms the ice and wreckage around it
  applyPreset(NIGHT2, scene, sun); sun.castShadow = false;
  scene.fog = new THREE.Fog(untone("#1f3388"), 600, 5200);
  sun.position.set(450, 650, 700); sun.target.position.set(80, 0, 0);
  const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -260; sc.right = 260; sc.top = 200; sc.bottom = -200; sc.near = 10; sc.far = 2000; sc.updateProjectionMatrix();
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.5;

  const shipDir = SHIP_C.clone().sub(CP); shipDir.y = 0.05; shipDir.normalize();
  const skyObj = makeSky(CP, shipDir, t, q.get("moon") === "1"); skyObj.userData.sky = true; scene.add(skyObj); // moonless by default, as on the night
  const sea = makeSea(cam); (sea.material as THREE.ShaderMaterial).uniforms.uTime.value = 3 + t; if (!q.get("nosea")) scene.add(sea);

  // ---- the ship: stern toward +X, bow down 17 deg, water at the boat deck just ahead of funnel 1 ----
  const inner = buildTitanic(); inner.rotation.y = Math.PI;
  const outer = new THREE.Group(); outer.add(inner); outer.rotation.z = THREE.MathUtils.degToRad(16.7 + 0.12 * t); outer.rotation.x = THREE.MathUtils.degToRad(-1.5 - 0.06 * t); // still settling
  scene.add(outer); outer.updateMatrixWorld(true);
  const pin = new THREE.Vector3(48, DECK_BOAT, 0); inner.localToWorld(pin);
  outer.position.set(-pin.x, -pin.y - 0.3 * t, 0); outer.updateMatrixWorld(true);
  // people crowding the stern (poop deck) and the aft boat deck, as tiny cards standing on the tilted decks
  const folk = [0, 1, 2, 3].map(tinyFolkTex);
  let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 260; i++) {
    const poop = i < 150, x = poop ? -132 + r() * 30 : -96 + r() * 50, y = poop ? HULL_H + 1.0 : DECK_BOAT, z = (r() - 0.5) * (poop ? 17 : 20);
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: folk[i % 4], alphaTest: 0.5, color: new THREE.Color(0.2, 0.18, 0.26) })); // silhouettes
    m.center.set(0.5, 0); m.scale.set(0.75, 1.5, 1); m.position.set(x, y, z); m.layers.set(NOINK); inner.add(m);
  }
  // lamps that have already gone under no longer light anything
  inner.updateMatrixWorld(true);
  const drowned: THREE.Object3D[] = []; inner.traverse((o) => { if ((o as THREE.PointLight).isPointLight && o.getWorldPosition(new THREE.Vector3()).y < 1.5) drowned.push(o); });
  drowned.forEach((o) => o.parent!.remove(o));
  // churned white water all along the line where the hull and the deckhouses go under, both sides
  const foamTex = radialTex([[0, "rgba(255,255,255,1)"], [0.55, "rgba(235,245,255,0.6)"], [1, "rgba(235,245,255,0)"]]);
  const wlMat = new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, depthWrite: false, color: new THREE.Color(0.78, 0.86, 1.05), fog: true });
  const wlGeo = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
  inner.updateMatrixWorld(true);
  const wy = (x: number, y: number, z: number) => inner.localToWorld(new THREE.Vector3(x, y, z));
  const emitters: Emitter[] = [];
  for (const side of [1, -1]) for (let x = -HALF; x <= HALF; x += 2.5) {
    const zAt = (y: number) => side * (y <= HULL_H ? halfWidth(x) : 12.4);
    const y0 = 0, y1 = DECK_BOAT + 3, a = wy(x, y0, zAt(y0)).y, b = wy(x, y1, zAt(y1)).y;
    if ((a > 0) === (b > 0)) continue;
    const yc = y0 + (y1 - y0) * (a / (a - b)), P = wy(x, yc, zAt(yc) + side * 1.5);
    if (r() < 0.32) {
      const out = new THREE.Vector3(0, 0, side).transformDirection(inner.matrixWorld); out.y = 0; out.normalize();
      const along = new THREE.Vector3(1, 0, 0).transformDirection(inner.matrixWorld); along.y = 0; along.normalize();
      emitters.push({ P: new THREE.Vector3(P.x + (r() - 0.5) * 3, 0.3, P.z), out, along, kind: 0 });
      if (yc + 8 < DECK_BOAT + 6 && r() < 0.6) { const J = wy(x, Math.min(yc + 5 + r() * 6, HULL_H - 1), zAt(yc + 6) + side * 0.3); emitters.push({ P: J, out, along, kind: 1 }); } // jets out of flooding portholes
    }
    const f = new THREE.Mesh(wlGeo, wlMat); f.scale.set(4 + r() * 5, 1, 1.6 + r() * 2.2); f.position.set(P.x + (r() - 0.5) * 2, 0.18, P.z); f.layers.set(NOINK); scene.add(f);
    if (r() < 0.6) { const g2 = new THREE.Mesh(wlGeo, wlMat); g2.scale.set(2 + r() * 3, 1, 1 + r()); g2.position.set(P.x + (r() - 0.5) * 4, 0.2, P.z + side * (2 + r() * 4) * -1); g2.layers.set(NOINK); scene.add(g2); }
  }

  // lights still burning under water: green-cyan pools on the surface over the drowned portholes and windows
  {
    const ug = radialTex([[0, "rgba(255,255,255,1)"], [0.4, "rgba(255,255,255,0.45)"], [1, "rgba(255,255,255,0)"]]);
    const ugGeo = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
    for (const side of [1, -1]) for (let x = -HALF + 4; x <= HALF; x += 3) for (const y of [12.6, 15.2, 18, HULL_H + 1.6, HULL_H + 4.6]) {
      const W = wy(x, y, side * (y <= HULL_H ? halfWidth(x) : 12.4)); if (W.y > -0.4 || W.y < -24) continue;
      const d = -W.y, k = Math.exp(-d / 6.5);
      const m = new THREE.Mesh(ugGeo, new THREE.MeshBasicMaterial({ map: ug, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, color: new THREE.Color(0.2, 0.75, 0.62).multiplyScalar(0.38 * k) }));
      m.scale.set(2.6 + d * 0.5, 1, 2.2 + d * 0.5); m.position.set(W.x + (r() - 0.5), 0.24, W.z); m.layers.set(NOINK); scene.add(m);
    }
  }
  // warm haze in the air round the lit ship: it reads as a beacon from far away
  {
    const hz = radialTex([[0, "rgba(255,190,120,1)"], [0.35, "rgba(255,150,80,0.35)"], [1, "rgba(255,120,60,0)"]]);
    for (const [y, sz, k] of [[16, 150, 0.22], [10, 360, 0.08], [6, 700, 0.03]] as const) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: hz, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: new THREE.Color(k, k * 0.62, k * 0.36) }));
      sp.scale.set(sz, sz * 0.55, 1); sp.position.set(70, y, 0); sp.layers.set(NOINK); scene.add(sp);
    }
  }

  // water jets removed at the director's request (makeStreams / makeSpray kept above, unused, with q "jets=1" to bring them back)
  if (q.get("jets") === "1") {
    const streams = makeStreams(emitters.filter((e) => e.kind === 1), t, 31); scene.add(streams.grp);
    scene.add(makeSpray([...emitters.filter((e) => e.kind === 0 && r() < 0.5), ...streams.landings, ...streams.landings], t, 77));
  }

  // ---- ice: a field of bergs all round the shot, kept clear of the ship and of the drone's path ----
  const ir = rng(4242); const bergFoam = radialTex([[0, "rgba(255,255,255,0.35)"], [0.7, "rgba(235,245,255,0.18)"], [1, "rgba(235,245,255,0)"]]);
  const foamMat = new THREE.MeshBasicMaterial({ map: bergFoam, transparent: true, depthWrite: false, color: new THREE.Color(0.6, 0.7, 0.9), fog: true });
  const foamGeo = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const aquaTex = radialTex([[0, "rgba(255,255,255,0.9)"], [0.6, "rgba(255,255,255,0.55)"], [1, "rgba(255,255,255,0)"]]);
  const aquaMat = new THREE.MeshBasicMaterial({ map: aquaTex, transparent: true, depthWrite: false, fog: true, color: untone("#1b6f8a"), opacity: 0.55 });
  for (let tries = 0, n = 0; tries < 4000 && n < 380; tries++) {
    const x = -1700 + ir() * 3700, z = -1700 + ir() * 3600;
    const big = ir() < 0.12, R = big ? 70 + ir() * 60 : 6 + ir() ** 2 * 50;
    if (Math.abs(x - SHIP_C.x) < 220 + R && Math.abs(z - SHIP_C.z) < 120 + R) continue;
    if (distToPath(x, z) < 60 + R) continue;
    if (BOATS.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 120 + R)) continue;
    if (Math.hypot(x - PASS_BOAT.x, z - PASS_BOAT.z) < 150 + R) continue;
    const Hh = R * (0.3 + 0.3 * ir());
    const b = berg(200 + n, R, Hh); b.position.set(x, -Hh * 0.08, z); b.rotation.y = ir() * 6.3; scene.add(b);
    const aq = new THREE.Mesh(foamGeo, aquaMat); aq.scale.set(R * 1.3, 1, R * 1.3); aq.position.set(x, 0.1, z); aq.layers.set(NOINK); scene.add(aq);
    const f = new THREE.Mesh(foamGeo, foamMat); f.scale.set(R * 0.95, 1, R * 0.95); f.position.set(x, 0.2, z); f.layers.set(NOINK); if (!q.get("nofoam")) scene.add(f);
    n++;
  }

  // far belt: big bergs out to the horizon, sunk in the haze, so the distance is layered all the way out
  { const fr = rng(31337);
    for (let i = 0; i < 70; i++) {
      const a = fr() * Math.PI * 2, d = 2300 + fr() * 2600, R = 70 + fr() * 140, Hh = R * (0.3 + 0.35 * fr());
      const b = berg(900 + i, R, Hh); b.position.set(SHIP_C.x + Math.cos(a) * d, -Hh * 0.08, SHIP_C.z + Math.sin(a) * d); b.rotation.y = fr() * 6.3; scene.add(b);
    } }
  // hero berg: frames the bottom-left of the opening frame and slides away under the drone (parallax, depth)
  {
    const C0 = dronePos(0, new THREE.Vector3()), dir = ORBIT_C.clone().sub(C0).setY(0).normalize(), left = new THREE.Vector3(dir.z, 0, -dir.x);
    const H = C0.clone().setY(0).addScaledVector(dir, 520).addScaledVector(left, 70);
    const b = berg(77, 110, 70); b.position.set(H.x, -5, H.z); b.rotation.y = 0.8; scene.add(b);
    const aq = new THREE.Mesh(foamGeo, aquaMat); aq.scale.set(125, 1, 125); aq.position.set(H.x, 0.1, H.z); aq.layers.set(NOINK); scene.add(aq);
  }
  // growlers (small chunks) and flat pans of pack ice, scattered thick over the whole sea
  {
    const gr = rng(9001), dummy = new THREE.Object3D();
    const chunkGeo = (iceberg(3, 1, 0.8).geometry as THREE.BufferGeometry);
    const chunks = new THREE.InstancedMesh(chunkGeo, mat("#eef5ff", { flatShading: true, emissive: new THREE.Color(0.05, 0.08, 0.2) }), 2600);
    const panMat = mat("#d6e4fa", { flatShading: true, emissive: new THREE.Color(0.05, 0.08, 0.2) });
    const panMeshes = [0, 1, 2, 3].map((v) => {
      const pr = rng(500 + v), n = 7 + Math.floor(pr() * 5), pts: THREE.Vector2[] = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (pr() - 0.5) * 0.5, rr = 0.6 + pr() * 0.45; pts.push(new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 });
      g.rotateX(-Math.PI / 2); g.translate(0, -0.45, 0);
      return new THREE.InstancedMesh(g, panMat, 240);
    });
    const panN = [0, 0, 0, 0];
    const pans = { setMatrixAt: (i: number, m: THREE.Matrix4) => { const v = i % 4; panMeshes[v].setMatrixAt(panN[v]++, m); } };
    let nc = 0, np = 0, na = 0;
    const aqua = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), aquaMat, 3600); aqua.layers.set(NOINK);
    const skirt = (x: number, z: number, sx: number, sz2: number, yaw: number) => { dummy.position.set(x, 0.1, z); dummy.rotation.set(0, yaw, 0); dummy.scale.set(sx, 1, sz2); dummy.updateMatrix(); aqua.setMatrixAt(na++, dummy.matrix); };
    for (let k = 0; k < 9000 && (nc < 2600 || np < 900); k++) {
      const near = gr() < 0.55, ang = gr() * Math.PI * 2, rad = near ? 60 + gr() ** 0.8 * 700 : 300 + gr() * 1900;
      const x = SHIP_C.x + Math.cos(ang) * rad * 1.3, z = SHIP_C.z + Math.sin(ang) * rad;
      if (Math.abs(x - SHIP_C.x) < 150 && Math.abs(z) < 26) continue;
      if (Math.hypot(x - PASS_BOAT.x, z - PASS_BOAT.z) < 14) continue;
      if (gr() < 0.74 && nc < 2600) {
        const sz = 1.2 + gr() ** 2.2 * 7; dummy.position.set(x, -0.25 * sz, z); dummy.rotation.set((gr() - 0.5) * 0.3, gr() * 6.3, (gr() - 0.5) * 0.3); dummy.scale.set(sz * (0.8 + gr() * 0.6), sz * (0.5 + gr() * 0.5), sz * (0.8 + gr() * 0.6));
        dummy.updateMatrix(); chunks.setMatrixAt(nc++, dummy.matrix); skirt(x, z, dummy.scale.x * 1.45, dummy.scale.z * 1.45, dummy.rotation.y);
      } else if (np < 900) {
        const sz = 2.5 + gr() ** 2.2 * 13; dummy.position.set(x, 0, z); dummy.rotation.set(0, gr() * 6.3, 0); dummy.scale.set(sz * (0.7 + gr() * 0.6), 1, sz * (0.6 + gr() * 0.5));
        dummy.updateMatrix(); pans.setMatrixAt(np++, dummy.matrix); skirt(x, z, dummy.scale.x * 1.3, dummy.scale.z * 1.3, dummy.rotation.y);
      }
    }
    aqua.count = na; scene.add(aqua);
    chunks.count = nc; panMeshes.forEach((m, v) => { m.count = panN[v]; scene.add(m); }); scene.add(chunks);
  }

  // ---- lifeboats further out (empty), debris and swimmers round the wreck ----
  const lhT = radialTex([[0, "rgba(255,200,120,1)"], [0.2, "rgba(255,170,80,0.5)"], [1, "rgba(255,140,60,0)"]]);
  const lantern = (boat: THREE.Object3D, haloSize: number, light: boolean) => {
    boat.updateMatrixWorld(true);
    const lp = new THREE.Vector3(2.85, 2.4, 0.35); boat.localToWorld(lp);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.5, 1.3), fog: false })); lamp.position.copy(lp); scene.add(lamp);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: lhT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); h.scale.set(haloSize, haloSize, 1); h.position.copy(lp); h.layers.set(NOINK); scene.add(h);
    if (light) { const pl = new THREE.PointLight(new THREE.Color(1.0, 0.6, 0.28), 60, 40, 2); pl.position.copy(lp); scene.add(pl); }
  };
  for (const [bx, bz, yaw] of BOATS) {
    const b = lifeboat(); b.position.set(bx, -0.32 + 0.06 * Math.sin(t * 1.4 + bx), bz); b.rotation.y = yaw + 0.02 * Math.sin(t * 0.7 + bz); b.rotation.z = 0.03 * Math.sin(bx) + 0.035 * Math.sin(t * 1.6 + bx); scene.add(b); lantern(b, 7, false);
  }
  // lifeboats rowing away along the line from the opening frame to the ship: warm dots that lead the eye in
  { const C0 = dronePos(0, new THREE.Vector3()).setY(0), toShip = ORBIT_C.clone().sub(C0), side = new THREE.Vector3(toShip.z, 0, -toShip.x).normalize();
    for (const [k, off, yaw] of [[0.42, -55, 0.4], [0.6, 70, 2.2], [0.78, -35, 1.3]] as const) {
      const P = C0.clone().addScaledVector(toShip, k).addScaledVector(side, off);
      const b = lifeboat(); b.position.set(P.x, -0.32 + 0.06 * Math.sin(t * 1.4 + k * 9), P.z); b.rotation.y = yaw; b.rotation.z = 0.035 * Math.sin(t * 1.6 + k * 7); scene.add(b); lantern(b, 9, true);
    } }
  for (let i = 0; i < 180; i++) { // deck debris, planks and deckchairs on the water
    const x = -200 + r() * 480, z = (r() < 0.5 ? -1 : 1) * (30 + r() * 220);
    const p = new THREE.Mesh(new THREE.BoxGeometry(2.4 + r() * 2, 0.12, 0.5 + r() * 0.4), mat("#8c6a4c"));
    p.position.set(x, 0.02 + 0.05 * Math.sin(t * 1.8 + i), z); p.rotation.y = r() * 6.3; p.rotation.z = (r() - 0.5) * 0.2 + 0.05 * Math.sin(t * 1.5 + i); scene.add(p);
  }
  const heads = [0, 1, 2, 3].map(headTex);
  for (let i = 0; i < 100; i++) { // clusters of swimmers, a loose ring around each cluster
    const cx = -200 + r() * 480, cz = (r() < 0.5 ? -1 : 1) * (40 + r() * 200);
    if (Math.abs(cx - SHIP_C.x) < 60 && Math.abs(cz) < 60) continue;
    const ring = new THREE.Mesh(new THREE.CircleGeometry(1.6, 16).rotateX(-Math.PI / 2), foamMat); ring.scale.set(1.2, 1, 1.2); ring.position.set(cx, 0.12, cz); ring.layers.set(NOINK); scene.add(ring);
    const nh = 1 + Math.floor(r() * 3);
    for (let k = 0; k < nh; k++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heads[(i + k) % 4], transparent: true, alphaTest: 0.3, depthWrite: true, fog: true, color: new THREE.Color(0.9, 0.93, 1.1) }));
      sp.scale.set(0.9, 0.9, 1); sp.position.set(cx + (r() - 0.5) * 2.2, 0.55 + 0.12 * Math.sin(t * 2.4 + i * 1.7 + k), cz + (r() - 0.5) * 2.2); sp.layers.set(NOINK); scene.add(sp);
    }
  }

  // ---- lifeboat with the passengers, a lantern at the stern sheets ----
  const boat = lifeboat(); boat.position.set(PASS_BOAT.x, PASS_BOAT.y + 0.05 * Math.sin(t * 1.3), PASS_BOAT.z); boat.rotation.y = 0.5; boat.rotation.z = 0.02 + 0.012 * Math.sin(t * 1.1 + 0.5); boat.rotation.x = 0.01 * Math.sin(t * 0.9); scene.add(boat); boat.updateMatrixWorld(true);
  const rim = { ang: 0.15, col: "rgba(255,170,80,0.9)" }, face = { keyAng: -2.4, shade: "#a8b0ea", faceTint: "rgba(226,230,255,1)", rim };
  const ppl: [number, Record<string, unknown>][] = [
    [-2.6, { body: "#2f6f86", hat: "flatcap", hatCol: "#5a4a3a", eyes: "wide", brows: [0.06, -0.03], mouth: "grit", look: [0.24, -0.12], pupil: [0.05, -0.05], pose: { armL: [-0.4, 2.4], armR: [1.05, 2.0] }, sweat: true }],
    [-0.9, { body: "#8a3f7a", hat: "wide", hatCol: "#e8d9b8", ribbon: "#3b2a5a", eyes: "wide", brows: [0.08, -0.04], mouth: "o", look: [0.26, -0.13], pupil: [0.06, -0.06], pose: { armL: [0.3, 1.5], armR: [0.55, 1.45] } }],
    [0.6, { body: "#e09a2c", hair: "#5a3420", bow: "#e2453c", eyes: "wide", mouth: "o", look: [0.28, -0.12], pupil: [0.06, -0.06], lifejacket: true, pose: { armL: [-0.6, 2.0], armR: [1.4, 1.2] }, kid: true }],
    [2.4, { body: "#25306b", hat: "officer", buttons: "#f2c64a", mustache: "#4a2e22", eyes: "lid", brows: [0.1, -0.02], mouth: "frown", look: [0.2, -0.1], pose: { armL: [-0.9, 2.1], armR: [0.9, 2.2] } }],
  ];
  const camEnd = dronePos(DUR, new THREE.Vector3());
  for (const [x, o] of ppl) {
    const c = charCard({ ...face, ...o }, (o as { kid?: boolean }).kid ? 0.22 : 0.27);
    const w = new THREE.Vector3(x, 0.5, (x > 0 ? -0.15 : 0.1)); boat.localToWorld(w);
    c.position.copy(w); c.rotation.y = Math.atan2(camEnd.x - w.x, camEnd.z - w.z); scene.add(c);
  }
  // lantern
  const lp = new THREE.Vector3(2.85, 2.4, 0.35); boat.localToWorld(lp);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), mat("#3a2a2a")); const pp = new THREE.Vector3(2.85, 1.3, 0.35); boat.localToWorld(pp); pole.position.copy(pp); scene.add(pole);
  lantern(boat, 6, true);
  // oars resting in the water
  for (const [x, sgn] of [[-1.8, 1], [1.2, 1], [-1.2, -1]] as const) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.5, 6), mat("#c9a46a")); const w = new THREE.Vector3(x, 0.7, sgn * 2.0); boat.localToWorld(w); o.position.copy(w); o.rotation.set(sgn * 0.1, 0.35, Math.PI / 2); o.position.y = 0.25; scene.add(o); }

  // ---- storyboard stills before the collision: the ship upright and whole on an empty black sea ----
  if (q.get("calm")) {
    for (const c of [...scene.children]) if (c !== outer && c !== skyObj && c !== sea && !(c as THREE.Light).isLight) scene.remove(c);
    outer.rotation.set(0, 0, 0); outer.position.set(SHIP_C.x, 0, 0); outer.updateMatrixWorld(true);
    const folkS: THREE.Object3D[] = []; outer.traverse((o) => { const m = (o as THREE.Sprite).material as THREE.SpriteMaterial; if ((o as THREE.Sprite).isSprite && m.alphaTest === 0.5) folkS.push(o); });
    folkS.forEach((o) => o.parent?.remove(o));
    if (q.get("noship")) scene.remove(outer);
    if (q.get("berg")) { const v = q.get("berg")!.split(",").map(Number); const b = berg(77, v[3] ?? 40, v[4] ?? 26); b.position.set(v[0], v[1], v[2]); b.rotation.y = 0.7; scene.add(b); }
  }
  // ---- hologram still: the same ship as a cyan wire model on a dark sky, upper decks in gold ----
  if (q.get("still") === "holo") {
    for (const c of [...scene.children]) if (c !== outer && !(c as THREE.Light).isLight) scene.remove(c);
    scene.fog = null; scene.background = new THREE.Color("#02050d");
    outer.rotation.set(0, 0, 0); outer.updateMatrixWorld(true); // level the ship for a readable plan
    const lineM = (c: [number, number, number], op: number) => new THREE.LineBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
    const rm: THREE.Object3D[] = [];
    outer.traverse((o) => {
      if ((o as THREE.Sprite).isSprite || (o as THREE.Light).isLight) { rm.push(o); return; }
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const bb = new THREE.Box3().setFromObject(m); const cy = (bb.min.y + bb.max.y) / 2;
      const gold = cy > HULL_H + 1;
      m.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.015, 0.04, 0.1), transparent: true, opacity: 0.8, depthWrite: true, side: THREE.DoubleSide });
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), lineM(gold ? [1.3, 0.85, 0.35] : [0.45, 0.9, 1.3], gold ? 0.9 : 0.55)));
    });
    rm.forEach((o) => o.parent?.remove(o));
  }
  // ---- post: ink (long range), lens blur focused on the ship, bloom, grade ----
  const focus = Number(q.get("focus") ?? CP.distanceTo(SHIP_C));
  const { composer, render } = compose(renderer, scene, cam, GRADE_N2, focus, Number(q.get("blur") ?? 1.0), { fadeNear: 600, fadeFar: 2600, distFar: 1000, widthFar: 1.3, widthNear: 3.0, farOpacity: 0.7 }, FINISH_NIGHT, t);
  void composer;
  render();
}
