// Every solid thing in the wood shares one kind of surface: hand-painted
// vertex colour, moonlight with a real shadow, warm light from the field, a
// cool rim, and a mist that swallows the edge of the board.
import * as THREE from 'three';
import { FIELD } from './light.js';

export const U = {
  uTime: { value: 0 },
  uFieldC: { value: null },
  uFieldD: { value: null },
  uFieldGain: { value: 1.6 },
  uRim: { value: new THREE.Color(0.3, 0.45, 0.7) },
  uMist: { value: new THREE.Color(0.05, 0.08, 0.13) },
  uMistR: { value: new THREE.Vector4(8.4, 5.6, 0.72, 1.45) },
  uMistOn: { value: 1 },
  uWind: { value: 1 },
  uGlow: { value: 1 },
  uOcc: { value: null },
  uSky: { value: new THREE.Color() },
  uSun: { value: new THREE.Color() },
};

const vHead = /* glsl */`
#include <common>
attribute vec4 aFx;      // glow, wind, limb mode, phase
attribute vec3 aPivot;
#ifdef CREATURE
attribute vec4 aAnim;    // walk clock, flash, squash, alive clock
attribute vec4 aHue;     // tint rgb, amount
varying vec4 vHue; varying float vFlash;
#endif
varying vec3 vWp; varying float vGlow;
uniform float uTime, uWind;
#ifdef OCC
uniform sampler2D uOcc;
#endif
mat2 rot2(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
`;

// limb modes: 1 stride (about x), 2 wing (about z), 3 crawl wave, 4 sway, 5 bob, 6 jaw
const vLimb = /* glsl */`
{
  float mode = floor(aFx.z + 0.5), ph = aFx.w;
  #ifdef CREATURE
    float clk = aAnim.x, idle = aAnim.w;
  #else
    float clk = uTime * 4.0, idle = uTime;
  #endif
  vec3 q = transformed - aPivot;
  if (mode == 1.0) { q.yz = rot2(sin(clk + ph) * 0.62) * q.yz; }
  else if (mode == 2.0) { q.xy = rot2(sin(idle * 16.0) * 0.95 * sign(ph)) * q.xy; }
  else if (mode == 3.0) { q.y += max(0.0, sin(clk + ph)) * 0.10; q.z += cos(clk + ph) * 0.035; }
  else if (mode == 4.0) { q.xy = rot2(sin(idle * 2.1 + ph) * 0.13) * q.xy; q.yz = rot2(sin(clk * 0.5 + ph) * 0.10) * q.yz; }
  else if (mode == 5.0) { q.y += sin(idle * 2.4 + ph) * 0.05; }
  else if (mode == 6.0) { q.yz = rot2(max(0.0, sin(idle * 3.0 + ph)) * 0.35) * q.yz; }
  else if (mode == 7.0) { q.xz = rot2(idle * 1.4 + ph) * q.xz; q.y += sin(idle * 2.0 + ph) * 0.06; }
  transformed = q + aPivot;
  #ifdef CREATURE
    transformed.y *= 1.0 + aAnim.z; transformed.xz *= 1.0 - aAnim.z * 0.55;
  #endif
}
`;
const vWorld = /* glsl */`
vec4 wpos0 = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wpos0 = instanceMatrix * wpos0;
#endif
wpos0 = modelMatrix * wpos0;
if (aFx.y > 0.0) {
  float g = uTime * 1.3 + wpos0.x * 0.55 + wpos0.z * 0.35;
  float push = (sin(g) + sin(g * 2.3 + 1.7) * 0.45 + 0.5) * aFx.y * uWind;
  wpos0.x += push * 0.09; wpos0.z += push * 0.045; wpos0.y -= abs(push) * 0.015;
}
#ifdef OCC
{ vec2 o = vec2((instanceMatrix[3].x + 8.0) / 16.0, (instanceMatrix[3].z + 5.0) / 10.0);
  if (o.x > 0.0 && o.x < 1.0 && o.y > 0.0 && o.y < 1.0 && texture2D(uOcc, o).r > 0.5) wpos0.y -= 1.0; }
#endif
vWp = wpos0.xyz;
vec4 mvPosition = viewMatrix * wpos0;
gl_Position = projectionMatrix * mvPosition;
`;
const fHead = /* glsl */`
#include <common>
varying vec3 vWp; varying float vGlow;
uniform sampler2D uFieldC, uFieldD; uniform float uFieldGain, uMistOn, uGlow, uTime;
uniform vec3 uRim, uMist; uniform vec4 uMistR;
#ifdef CREATURE
varying vec4 vHue; varying float vFlash;
#endif
vec3 toWorld(vec3 v){ return normalize((vec4(v,0.0) * viewMatrix).xyz); }
`;
const fOut = /* glsl */`
vec3 outgoingLight;
{
  vec3 nW = toWorld(normal), vW = normalize(cameraPosition - vWp);
  vec2 fuv = vec2(vWp.x / ${FIELD.w.toFixed(1)} + 0.5, vWp.z / ${FIELD.h.toFixed(1)} + 0.5);
  vec4 fc = texture2D(uFieldC, fuv); vec4 fd = texture2D(uFieldD, fuv);
  vec3 toL = vec3(-fd.x, max(fd.z - vWp.y * fd.w, 0.06 * fd.w) + 0.0001, -fd.y);
  float spread = length(toL) / max(fd.w, 0.0001);
  vec3 L = normalize(toL);
  float wrap = clamp(dot(nW, L) * 0.68 + 0.32, 0.0, 1.0);
  wrap = mix(0.72, wrap, clamp(spread * 0.9, 0.35, 1.0));
  float high = exp(-max(vWp.y - 1.1, 0.0) * 0.55);
  vec3 warm = fc.rgb * uFieldGain * wrap * high;
  vec3 alb = diffuseColor.rgb;
  outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + mix(alb, vec3(dot(alb, vec3(0.33))), 0.22) * warm;
  float rim = pow(clamp(1.0 - dot(nW, vW), 0.0, 1.0), 3.2) * (0.35 + 0.65 * clamp(nW.y * 0.6 + 0.55, 0.0, 1.0));
  outgoingLight += uRim * rim * RIM * (0.25 + alb * 1.5);
  outgoingLight += alb * max(vGlow, 0.0) * uGlow * 3.4;
  #ifdef CREATURE
    outgoingLight = mix(outgoingLight, vHue.rgb * (0.25 + dot(outgoingLight, vec3(0.9))), vHue.a);
    outgoingLight += vec3(1.0, 0.82, 0.6) * vFlash;
  #endif
  vec2 e = vWp.xz / uMistR.xy; float r = length(e * vec2(1.0)); 
  float edge = smoothstep(uMistR.z, uMistR.w, pow(pow(abs(e.x), 3.0) + pow(abs(e.y), 3.0), 0.3333));
  float low = edge * (0.62 + 0.38 * exp(-max(vWp.y, 0.0) * 0.5));
  outgoingLight = mix(outgoingLight, uMist, clamp(low, 0.0, 1.0) * uMistOn);
  // edge samples can fall just outside a triangle; one bad value there would bloom across the whole picture
  outgoingLight = vec3(outgoingLight.r > 0.0 ? min(outgoingLight.r, 24.0) : 0.0, outgoingLight.g > 0.0 ? min(outgoingLight.g, 24.0) : 0.0, outgoingLight.b > 0.0 ? min(outgoingLight.b, 24.0) : 0.0);
}
`;

export function paint(opts = {}) {
  const { creature = false, rim = 1, map = null, doubleSide = false, extraFrag = '', extraHead = '', name = 'paint', uniforms = {}, occ = false, bump = false } = opts;
  const m = new THREE.MeshLambertMaterial({ vertexColors: !map, map, side: doubleSide ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms);
    const d = (creature ? '#define CREATURE\n' : '') + (occ ? '#define OCC\n' : '');
    s.vertexShader = d + s.vertexShader
      .replace('#include <common>', vHead)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vLimb)
      .replace('#include <project_vertex>', vWorld + '\nvGlow = aFx.x;\n#ifdef CREATURE\nvHue = aHue; vFlash = aAnim.y;\n#endif\n');
    s.fragmentShader = d + `#define RIM ${rim.toFixed(2)}\n` + s.fragmentShader
      .replace('#include <common>', fHead + extraHead)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + extraFrag + '\ndiffuseColor.rgb = max(diffuseColor.rgb, vec3(0.0));')
      .replace('#include <normal_fragment_maps>', bump ? `
        { vec2 px = vec2(1.0 / 2048.0, 1.0 / 1463.0); float h0 = texture2D(map, vMapUv).a, hx = texture2D(map, vMapUv + vec2(px.x, 0.0)).a, hy = texture2D(map, vMapUv + vec2(0.0, px.y)).a;
          vec3 bn = vec3(h0 - hx, 0.0, h0 - hy) * 2.6; normal = normalize(normal + (viewMatrix * vec4(bn, 0.0)).xyz); }` : '')
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', fOut);
  };
  m.customProgramCacheKey = () => name + creature + rim + doubleSide + occ + bump + extraFrag.length;
  return m;
}

export function shadowPaint({ creature = false } = {}) {
  const m = new THREE.MeshDepthMaterial();
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    const d = creature ? '#define CREATURE\n' : '';
    s.vertexShader = d + s.vertexShader
      .replace('#include <common>', vHead)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vLimb)
      .replace('#include <project_vertex>', vWorld);
  };
  m.customProgramCacheKey = () => 'shade' + creature;
  return m;
}
