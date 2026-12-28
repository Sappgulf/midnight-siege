// Renderer, camera, the hour of the night, and the final picture.
import * as THREE from 'three';
import { LightField } from './light.js';
import { U } from './materials.js';
import { HOURS } from './themes.js';

const lerp = (a, b, t) => a + (b - a) * t;
const A = new THREE.Color(), B = new THREE.Color();

export class Stage {
  constructor(canvas, opt = {}) {
    this.canvas = canvas;
    const gl = this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    gl.shadowMap.enabled = true; gl.shadowMap.autoUpdate = false; this.shadowEvery = 1; this.n = 0; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 0.5, 90);
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; const sc = this.sun.shadow; sc.mapSize.set(2048, 2048); sc.camera.left = -13; sc.camera.right = 13; sc.camera.top = 9; sc.camera.bottom = -9; sc.camera.near = 1; sc.camera.far = 46; sc.bias = -0.0012; sc.normalBias = 0.035; sc.radius = 3;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.light = new LightField(); U.uFieldC.value = this.light.rt.textures[0]; U.uFieldD.value = this.light.rt.textures[1];
    this.hour = 0; this.scale = 1; this.maxDpr = opt.maxDpr || 2; this.maxPixels = opt.maxPixels || 3.2e6; this.quality = 1;
    this.look = new THREE.Vector3(0, 0, 0); this.shake = 0; this.view = { yaw: 0, pitch: 0.92, dist: 24, x: 0, z: 0, y: 0 }; this.cur = { ...this.view }; this.fade = 0; this.flash = 0;
    this.makePost(); this.resize();
  }
  makePost() {
    const o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.b = [0, 1, 2, 3].map(() => [new THREE.WebGLRenderTarget(4, 4, o), new THREE.WebGLRenderTarget(4, 4, o)]);
    const vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.mDown = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 cl(vec3 c){ return vec3(c.r>0.?min(c.r,40.):0.,c.g>0.?min(c.g,40.):0.,c.b>0.?min(c.b,40.):0.); } vec3 s(vec2 o){ vec3 c=min(cl(texture2D(t,vUv+o*px).rgb),vec3(9.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.62,1.5,l); } return c; } void main(){ gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.2+s(vec2(0.))*.2,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.mUp = mk(`varying vec2 vUv; uniform sampler2D t,u; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; c+=texture2D(t,vUv+vec2(cos(a),sin(a))*px*1.6).rgb; } gl_FragColor=vec4(c/8.*.85+texture2D(u,vUv).rgb*.6,1.); }`, { t: { value: null }, u: { value: null }, px: { value: new THREE.Vector2() } });
    this.mOut = mk(/* glsl */`varying vec2 vUv; uniform sampler2D t,g; uniform float bloom,time,expo,fade,flash,vig; uniform vec3 tint;
      vec3 tone(vec3 x){ x*=.82; return clamp((x*(2.35*x+.06))/(x*(2.25*x+.62)+.09),0.,1.); }
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      vec3 cl(vec3 c){ return vec3(c.r>0.?min(c.r,40.):0.,c.g>0.?min(c.g,40.):0.,c.b>0.?min(c.b,40.):0.); } 
      void main(){ vec3 c=cl(texture2D(t,vUv).rgb); vec3 b=cl(texture2D(g,vUv).rgb); { float bm=max(b.r,max(b.g,b.b)); b*=min(1.,(.6+(bm-.6)*.22)/max(bm,.001)); } c+=b*bloom; c*=expo*tint; { float mx=max(c.r,max(c.g,c.b)); c*=min(1.,(1.8+(mx-1.8)*.12)/max(mx,.001)); } c+=flash*vec3(.6,.56,.5); vec2 q=vUv-.5; float v=1.-vig*smoothstep(.18,.62,dot(q,q)*1.6); c*=v; c=tone(c);
      float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.12); c=mix(c,c*c*(3.-2.*c),.18); c+=vec3(.006,.008,.018)*(1.-l); c=pow(max(c,0.),vec3(1./2.2)); c+=(h(vUv*913.+time)-.5)*.014; c*=1.-fade; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, g: { value: null }, bloom: { value: 0.8 }, time: { value: 0 }, expo: { value: 1 }, fade: { value: 0 }, flash: { value: 0 }, vig: { value: 0.36 }, tint: { value: new THREE.Color(1, 1, 1) } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mOut); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
  }
  resize(w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight) {
    const dpr = Math.min(this.maxDpr, globalThis.devicePixelRatio || 1, Math.sqrt(this.maxPixels / (w * h))) * this.scale; this.w = w; this.h = h; this.gl.setPixelRatio(1); const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr)); if (W === this.W && H === this.H) return; this.W = W; this.H = H; this.dirty = true; this.gl.setSize(W, H, false); this.main.setSize(W, H); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    let bw = W >> 1, bh = H >> 1; for (const p of this.b) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); p[0].setSize(bw, bh); p[1].setSize(bw, bh); }
  }
  setHour(t) {
    this.hour = t; let i = 0; while (i < HOURS.length - 2 && HOURS[i + 1].t < t) i++; const a = HOURS[i], b = HOURS[i + 1], k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))), s = k * k * (3 - 2 * k); const c = (o, x, y) => o.copy(A.set(x)).lerp(B.set(y), s);
    c(this.sun.color, a.sun, b.sun); this.sun.intensity = lerp(a.sunI, b.sunI, s) * Math.PI * 0.42; c(this.hemi.color, a.sky, b.sky); c(this.hemi.groundColor, a.ground, b.ground); this.hemi.intensity = lerp(a.amb, b.amb, s) * 1.25;
    const d = a.dir.map((v, j) => lerp(v, b.dir[j], s)); this.sun.position.set(d[0] * 22, d[1] * 22, d[2] * 22); this.sun.target.position.set(0, 0, 0);
    c(U.uMist.value, a.mist, b.mist).multiplyScalar(0.62); c(U.uRim.value, a.rim, b.rim).multiplyScalar(lerp(a.rimI, b.rimI, s)); U.uSky.value.copy(this.hemi.color).multiplyScalar(lerp(a.amb, b.amb, s) * 0.7); U.uSun.value.copy(this.sun.color).multiplyScalar(lerp(a.sunI, b.sunI, s)); U.uFieldGain.value = lerp(a.field, b.field, s); const m = this.mOut.uniforms; m.bloom.value = lerp(a.bloom, b.bloom, s); m.expo.value = lerp(a.exp, b.exp, s); c(m.tint.value, a.tintA, b.tintA); this.scene.background = U.uMist.value; this.dark = Math.max(0, Math.min(1, 1 - Math.abs(t - 0.55) / 0.5));
  }
  place(dt, snap) {
    const c = this.cur, v = this.view, k = snap ? 1 : 1 - Math.exp(-dt * 5); for (const q of ['yaw', 'pitch', 'dist', 'x', 'y', 'z']) c[q] += (v[q] - c[q]) * k;
    const sh = this.shake, t = U.uTime.value; const ox = Math.sin(t * 61) * sh * 0.09, oy = Math.sin(t * 53 + 1) * sh * 0.09; const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    this.look.set(c.x + ox, c.y, c.z + oy); this.cam.position.set(c.x + Math.sin(c.yaw) * cp * c.dist + ox, c.y + sp * c.dist + oy, c.z + Math.cos(c.yaw) * cp * c.dist); this.cam.lookAt(this.look); this.shake = Math.max(0, this.shake - dt * 2.4);
  }
  pass(mat, target) { this.quad.material = mat; this.gl.setRenderTarget(target); this.gl.render(this.qs, this.qc); }
  render(dt) {
    const gl = this.gl; gl.info.reset(); gl.shadowMap.needsUpdate = this.n++ % this.shadowEvery === 0 || this.fade > 0.9; U.uTime.value += dt; this.light.render(gl); gl.setRenderTarget(this.main); gl.setClearColor(U.uMist.value, 1); gl.render(this.scene, this.cam);
    let src = this.main.texture, w = this.W, h = this.H; this.b.forEach((p, i) => { const u = this.mDown.uniforms; u.t.value = src; u.px.value.set(1.2 / w, 1.2 / h); u.first.value = i ? 0 : 1; this.pass(this.mDown, p[0]); src = p[0].texture; w = p[0].width; h = p[0].height; });
    for (let i = this.b.length - 2; i >= 0; i--) { const u = this.mUp.uniforms, big = this.b[i + 1]; u.t.value = i === this.b.length - 2 ? big[0].texture : big[1].texture; u.u.value = this.b[i][0].texture; u.px.value.set(1 / big[0].width, 1 / big[0].height); this.pass(this.mUp, this.b[i][1]); }
    const o = this.mOut.uniforms; o.t.value = this.main.texture; o.g.value = this.b[0][1].texture; o.time.value = U.uTime.value % 7; o.fade.value = this.fade; o.flash.value = this.flash; this.flash = Math.max(0, this.flash - dt * 2.2); this.pass(this.mOut, null);
  }
}
