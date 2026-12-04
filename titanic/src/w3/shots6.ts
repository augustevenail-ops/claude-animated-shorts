// Channel profile picture: the narrator mascot, head and shoulders, night sea behind, a gold rim halo.
import { THREE, stage, finish, NIGHT_OUT, G_NIGHT, v3, glowSprite, Stage } from "./env";
import { card } from "./cards";
import { nightSea } from "./sets";
type Shot = (cv: HTMLCanvasElement, q: URLSearchParams) => void | Promise<void>;
const camAt = (s: Stage, p: THREE.Vector3, l: THREE.Vector3) => { s.cam.position.copy(p); s.cam.lookAt(l); s.cam.updateMatrixWorld(); };
// the narrator: a timeless dark coat, a gold scarf (the channel's accent), no period or story marker
const LOOKS: Record<string, Record<string, unknown>> = {
  a: { torso: '#1b2133', style: 'jacket', inner: '#141824', shirt: '#d9d3c4', sleeve: '#1b2133', legs: '#141824', shoes: '#111', hair: 'crop', hairCol: '#2a1e18', hat: 'bowler', hatCol: '#16171d', neck: '#d4a22e', expr: 'determine' },
  b: { torso: '#1b2133', style: 'jacket', inner: '#141824', shirt: '#d9d3c4', sleeve: '#1b2133', legs: '#141824', shoes: '#111', hair: 'crop', hairCol: '#2a1e18', neck: '#d4a22e', moustache: 'waxed', expr: 'determine' },
  c: { torso: '#20283c', style: 'blouse', sleeve: '#20283c', legs: '#141824', shoes: '#111', hair: 'bun', hairCol: '#3a2418', neck: '#d4a22e', expr: 'determine' },
};
export const SHOTS6: Record<string, Shot> = {
  PFP: async (cv, q) => {
    const s = stage(cv, NIGHT_OUT, 30);
    nightSea(s, { ship: false, calm: 1 });
    const head = v3(0, 1.53, 0);
    const d = Number(q.get("d") ?? 2.35), cyy = Number(q.get("cy") ?? 1.56); camAt(s, v3(0.03, cyy + 0.04, d), v3(0, cyy, 0));
    const vw = q.get("view") ?? "q";
    // gold halo behind the head and shoulders: the rim around the ink outline
    s.scene.add(glowSprite(head.clone().add(v3(0.02, -0.02, -0.25)), [0.9, 0.6, 0.16], Number(q.get("halo") ?? 1.0)));
    s.scene.add(glowSprite(head.clone().add(v3(0, -0.3, -0.3)), [0.5, 0.33, 0.08], 1.9));
    // far harbour lights, out of focus
    for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5 + Math.sin(i * 7.1) * 2, z = -50 - (i % 3) * 12; s.scene.add(glowSprite(v3(x, 0.8 + (i % 2) * 0.9, z), i % 3 ? [0.9, 0.6, 0.2] : [0.35, 0.45, 0.8], 2.2)); }
    const m = (await card(s.scene, { ...LOOKS[q.get("v") ?? "a"], pose: "stand", gaze: [Number(q.get("gx") ?? 0), 0] }, v3(0, 0, 0), 0, s.cam, { view: vw, flip: q.get("flip") === "1", tint: [0.92, 0.92, 1.0], shadow: false })) as THREE.Mesh;
    // gold rim: the same silhouette, a touch larger, filled with flat gold, just behind the drawing
    const map = (m.material as THREE.MeshBasicMaterial).map;
    const rim = new THREE.Mesh(m.geometry, new THREE.ShaderMaterial({ uniforms: { map: { value: map }, col: { value: new THREE.Color(1.0, 0.78, 0.24).multiplyScalar(1.35) } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform sampler2D map; uniform vec3 col; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(col, 1.0); }", side: THREE.DoubleSide }));
    const k = Number(q.get("rim") ?? 1.022), cy = head.y; rim.position.copy(m.position); rim.rotation.copy(m.rotation); rim.scale.set(m.scale.x * k, k, k);
    rim.position.y = cy - cy * k + m.position.y; rim.position.z -= 0.01; rim.layers.mask = m.layers.mask; rim.renderOrder = 0; s.scene.add(rim);
    finish(s, G_NIGHT, d, 1.4);
  },
};
