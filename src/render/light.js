// The light field: a small top-down map of every flame on the board. Each
// lantern, brazier, spell and shot is drawn into it once a frame, and every
// surface in the wood reads it back. A hundred lights cost the same as one.
import * as THREE from 'three';

export const FIELD = { w: 28, h: 20 }; // world units covered, centred on 0,0
const MAX = 160;

const vert = /* glsl */`
in vec3 position; in vec4 aSpot; in vec4 aTint;
out vec2 vP; out vec4 vTint; out vec4 vSpot;
void main(){
  vP = position.xy; vTint = aTint; vSpot = aSpot;
  vec2 w = aSpot.xy + position.xy * aSpot.z;
  gl_Position = vec4(w.x / ${(FIELD.w / 2).toFixed(1)}, w.y / ${(FIELD.h / 2).toFixed(1)}, 0.0, 1.0);
}`;
const frag = /* glsl */`
precision highp float;
in vec2 vP; in vec4 vTint; in vec4 vSpot;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oDir;
void main(){
  float d = length(vP);
  float f = max(0.0, 1.0 - d*d); f = f*f*(0.55 + 0.45/(1.0+d*d*7.0));
  float i = f * vTint.a;
  oCol = vec4(vTint.rgb * i, i);
  oDir = vec4(vP * vSpot.z * i, vSpot.w * i, i);
}`;

export class LightField {
  constructor() {
    const o = { count: 2, type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(224, 160, o);
    this.spot = new Float32Array(MAX * 4);
    this.tint = new Float32Array(MAX * 4);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.aSpot = new THREE.InstancedBufferAttribute(this.spot, 4).setUsage(THREE.DynamicDrawUsage);
    this.aTint = new THREE.InstancedBufferAttribute(this.tint, 4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aSpot', this.aSpot); g.setAttribute('aTint', this.aTint);
    this.geo = g;
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
    this.scene = new THREE.Scene();
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.scene.add(mesh);
    this.cam = new THREE.Camera();
    this.n = 0;
  }
  begin() { this.n = 0; }
  // x, z on the ground; r reach; h height of the flame
  add(x, z, r, color, power, h = 1) {
    if (this.n >= MAX || power <= 0.001) return;
    const i = this.n++ * 4, s = this.spot, t = this.tint;
    s[i] = x; s[i + 1] = z; s[i + 2] = r; s[i + 3] = h;
    t[i] = color.r; t[i + 1] = color.g; t[i + 2] = color.b; t[i + 3] = power;
  }
  render(gl) {
    this.geo.instanceCount = this.n;
    this.aSpot.needsUpdate = true; this.aTint.needsUpdate = true;
    const old = gl.getRenderTarget();
    gl.setRenderTarget(this.rt);
    gl.setClearColor(0, 0); gl.clear(true, false, false);
    const ac = gl.autoClear; gl.autoClear = false;
    gl.render(this.scene, this.cam);
    gl.autoClear = ac; gl.setRenderTarget(old);
  }
}
