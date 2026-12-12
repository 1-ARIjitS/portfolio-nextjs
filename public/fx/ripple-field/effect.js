// ripple-field: the whole hero as a field of dots that behaves like water. Slow interference waves keep it
// alive; the pointer (or a tap) drops rings that spread across the field. Each dot swells, brightens and
// shifts with the surface under it, and the crests take the accent. Built on tasteskill's fx.shader runtime
// (theme palette, smoothed u_mouse, reduced-motion still, CSS stand-in without WebGL).
import { shader, color } from '../fx.js';

const params = {
  spacing: { default: 20, min: 10, max: 40, step: 1 },     // dot pitch, CSS px
  dot:     { default: 1.15, min: 0.5, max: 3, step: 0.05 }, // dot radius at rest, CSS px
  ambient: { default: 0.8, min: 0, max: 1.5, step: 0.01 }, // strength of the slow waves
  ripple:  { default: 1.8, min: 0, max: 2.5, step: 0.01 },  // strength of the pointer's rings
  speed:   { default: 1, min: 0, max: 3, step: 0.01 },
  calm:    { default: 0.55, min: 0, max: 1, step: 0.01 },   // quieter dots where the words sit
  calmX:   { default: 0.3, min: 0, max: 1, step: 0.01 },
  calmY:   { default: 0.45, min: 0, max: 1, step: 0.01 },
};

const frag = /* glsl */ `
// the water surface at p (device px): slow interference plus rings around the pointer
float rf_h(vec2 p, float t) {
  vec2 q = p / u_res.y;
  float h = u_ambient * (0.6 * sin(q.x * 4.3 + q.y * 1.7 + t * 0.55) * sin(q.y * 3.6 - q.x * 0.8 - t * 0.42)
                       + 0.4 * fx_noise(q * 2.4 + vec2(0.11 * t, -0.08 * t)));
  if (u_mouse.z > 0.002) {
    float d = length(p - u_mouse.xy) / u_dpr;               // CSS px from the pointer
    h += u_mouse.z * u_ripple * exp(-d / 300.0) * sin(d * 0.042 - u_time * 3.4);
  }
  return h;
}

void main() {
  vec2 uv = fx_uv();
  float t = u_time * u_speed;
  float sp = u_spacing * u_dpr;
  vec2 cell = floor(gl_FragCoord.xy / sp);
  vec2 c = (cell + 0.5) * sp;
  // each dot sits a touch off the grid, so the field never reads as a rigid lattice
  c += (fx_hash2(cell + 7.0) - 0.5) * sp * 0.18;

  float e = sp * 0.5;
  float h = rf_h(c, t);
  vec2 g = vec2(rf_h(c + vec2(e, 0.0), t) - h, rf_h(c + vec2(0.0, e), t) - h) / e * sp;
  // the surface tilts each dot a little, kept inside its own cell
  vec2 pos = c + clamp(g * 0.35, -0.22, 0.22) * sp;

  float lift = clamp(h, -1.0, 1.6);
  float r = u_dot * u_dpr * (1.0 + 0.85 * max(lift, -0.6));
  float d = length(gl_FragCoord.xy - pos);
  float cov = clamp(r + 0.5 - d, 0.0, 1.0);

  float calmM = 1.0 - u_calm * fx_calm(uv, vec2(u_calmX, u_calmY), 0.35 + 0.35 * u_calm);
  float edge = smoothstep(0.0, 0.06, uv.x) * smoothstep(0.0, 0.06, 1.0 - uv.x);
  // clear of the navigation bar at the top
  edge *= smoothstep(110.0, 210.0, (u_res.y - gl_FragCoord.y) / u_dpr);
  float a = cov * mix(0.2, 1.0, smoothstep(-0.8, 1.3, lift)) * calmM * edge;
  float crest = smoothstep(0.35, 1.0, lift);
  vec3 col = mix(u_kGround, mix(u_kInk, u_kAcc, crest), a);
  fxColor = vec4(fx_dither(fx_rgb(col)), 1.0);
}
`;

function uniforms({ palette }) {
  return {
    u_kGround: color.labVec(palette.bg),
    u_kInk: color.labVec(palette.ink),
    u_kAcc: color.labVec(palette.accent),
  };
}

// CSS stand-in: the resting field of dots
function fallback({ palette: P, params: prm }) {
  const s = prm.spacing, dotc = color.mix(P.bg, P.ink, 0.28);
  return `radial-gradient(circle at ${s / 2}px ${s / 2}px, ${dotc} ${prm.dot}px, transparent ${prm.dot + 0.6}px) 0 0 / ${s}px ${s}px, ${P.bg}`;
}

export default {
  id: 'ripple-field',
  name: 'Ripple field',
  family: 'pattern',
  params,
  mount(el, { palette, params: given, seed }) {
    return shader(el, { frag, schema: params, params: given, palette, seed, uniforms, still: 6, fallback, pointer: true });
  },
};
