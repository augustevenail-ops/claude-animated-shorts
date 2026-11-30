// Film finish, shared by every shot (last pass, after tone mapping and grade):
// split toning (cool shadows / warm highlights), lens vignette, edge chromatic aberration, animated film grain.
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform, Vector3 } from "three";

export type FinishParams = { shadow: [number, number, number]; high: [number, number, number]; vig: number; grain: number; ca: number };
export const FINISH_NIGHT: FinishParams = { shadow: [-0.006, 0.004, 0.016], high: [0.03, 0.012, -0.012], vig: 0.42, grain: 0.014, ca: 0.0022 };
export const FINISH_DAY: FinishParams = { shadow: [-0.004, 0.003, 0.01], high: [0.02, 0.01, -0.008], vig: 0.3, grain: 0.012, ca: 0.002 };

const frag = /* glsl */ `
uniform float uTime, uVig, uGrain, uCA; uniform vec3 uShadow, uHigh;
float fh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec2 d = uv - 0.5; d.x *= 0.5625; float r2 = dot(d, d) * 4.0;          // 0 centre .. ~1.3 corners (9:16)
  vec3 c = inputColor.rgb;
  if (uCA > 0.0) { vec2 o = (uv - 0.5) * uCA * r2; c.r = texture2D(inputBuffer, uv + o).r; c.b = texture2D(inputBuffer, uv - o).b; }
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c += uShadow * (1.0 - smoothstep(0.0, 0.4, L)) + uHigh * smoothstep(0.35, 0.9, L);
  c *= 1.0 - uVig * smoothstep(0.25, 1.25, r2);
  float g = (fh(floor(uv * vec2(1080.0, 1920.0) / 1.5) + fract(uTime * 7.31) * 91.7) - 0.5) + (fh(uv * 913.1 + uTime) - 0.5) * 0.5;
  c += g * uGrain * (0.5 + 0.7 * (1.0 - L));
  outputColor = vec4(max(c, 0.0), inputColor.a);
}`;

export class FinishEffect extends Effect {
  constructor(p: FinishParams) {
    super("FinishEffect", frag, {
      blendFunction: BlendFunction.NORMAL, attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>([
        ["uTime", new Uniform(0)], ["uVig", new Uniform(p.vig)], ["uGrain", new Uniform(p.grain)], ["uCA", new Uniform(p.ca)],
        ["uShadow", new Uniform(new Vector3(...p.shadow))], ["uHigh", new Uniform(new Vector3(...p.high))],
      ]),
    });
  }
  set time(t: number) { this.uniforms.get("uTime")!.value = t; }
}
