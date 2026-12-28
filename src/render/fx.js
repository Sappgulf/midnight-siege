// Sparks, smoke, snow, puddles, rings and lightning.
import * as THREE from 'three';
import { U } from './materials.js';

let sheet; function atlas() {
  if (sheet) return sheet;
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const cell = (i, fn) => { g.save(); g.translate((i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64); fn(); g.restore(); };
  const rad = (r, st) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [t, a] of st) q.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  cell(0, () => rad(60, [[0, 1], [0.18, 0.75], [0.5, 0.18], [1, 0]]));
  cell(1, () => { g.scale(0.2, 1); rad(60, [[0, 1], [0.4, 0.7], [1, 0]]); });
  cell(2, () => { for (let i = 0; i < 9; i++) { g.save(); g.translate(Math.cos(i * 2.4) * 18, Math.sin(i * 2.4) * 18); rad(38, [[0, 0.32], [0.6, 0.16], [1, 0]]); g.restore(); } });
  cell(3, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(34, -6, 0, 46); g.quadraticCurveTo(-34, -6, 0, -46); g.fill(); });
  cell(4, () => { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -46); g.moveTo(-13, -40); g.lineTo(0, -26); g.lineTo(13, -40); g.stroke(); } });
  cell(5, () => { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); });
  cell(6, () => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 14 : 52, a = i * Math.PI / 4; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); });
  cell(7, () => { g.fillStyle = '#fff'; g.beginPath(); [[-30, -20], [8, -34], [34, 4], [14, 32], [-26, 24]].forEach((p) => g.lineTo(...p)); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return (sheet = t);
}
const VS = /* glsl */`
attribute vec4 aP; attribute vec4 aC; attribute vec3 aS; varying vec2 vUv; varying vec4 vC;
void main(){ float r=aS.y, c=cos(r), s=sin(r); vec2 q=mat2(c,-s,s,c)*position.xy*aP.w; vec4 mv=viewMatrix*vec4(aP.xyz,1.); mv.xy+=q; gl_Position=projectionMatrix*mv; float i=aS.x; vUv=(vec2(mod(i,4.),1.-floor(i/4.))+uv)/vec2(4.,2.); vC=aC; }`;
class Parts {
  constructor(n, add, tex, scene, order) {
    this.n = n; this.i = 0; this.p = []; for (let i = 0; i < n; i++) this.p.push({ life: 0 }); const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    this.aP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.aC = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.aS = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', this.aP); g.setAttribute('aC', this.aC); g.setAttribute('aS', this.aS); this.geo = g;
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: tex } }, vertexShader: VS, fragmentShader: `uniform sampler2D t; varying vec2 vUv; varying vec4 vC; void main(){ vec4 c=texture2D(t,vUv); float a=clamp(c.a*c.r*vC.a,0.,1.); if(!(a>=.004)) discard; gl_FragColor=${add ? 'vec4(vC.rgb*a,1.)' : 'vec4(vC.rgb,a)'}; }`, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    if (add) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; } this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; scene.add(this.mesh);
  }
  add(o) { const p = this.p[this.i]; this.i = (this.i + 1) % this.n; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s0: 0.1, s1: 0, life: 1, max: o.life || 1, r: 1, gr: 1, b: 1, a: 1, spr: 0, rot: 0, vr: 0, fade: 1, sway: 0 }, o); p.max = p.life; }
  step(dt) {
    let k = 0; const P = this.aP.array, C = this.aC.array, S = this.aS.array; for (const p of this.p) { if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) continue; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.sway) { p.x += Math.sin(p.life * 2 + p.rot) * p.sway * dt; p.z += Math.cos(p.life * 1.6 + p.rot) * p.sway * dt; } p.rot += p.vr * dt; if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; } const t = 1 - p.life / p.max; P[k * 4] = p.x; P[k * 4 + 1] = p.y; P[k * 4 + 2] = p.z; P[k * 4 + 3] = p.s0 + (p.s1 - p.s0) * t; C[k * 4] = p.r; C[k * 4 + 1] = p.gr; C[k * 4 + 2] = p.b; C[k * 4 + 3] = p.a * (p.fade === 2 ? Math.sin(t * Math.PI) : Math.min(1, (1 - t) * 1.8)); S[k * 3] = p.spr; S[k * 3 + 1] = p.rot; k++; }
    this.geo.instanceCount = k; for (const a of [this.aP, this.aC, this.aS]) { a.clearUpdateRanges?.(); a.addUpdateRange?.(0, k * a.itemSize); a.needsUpdate = true; }
  }
}
// flat marks on the ground: 0 ring, 1 tar, 2 fire, 3 pulse, 4 tile, 5 scorch, 6 inner ring, 7 cross
class Marks {
  constructor(n, scene) {
    this.n = n; this.k = 0; const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); g.index = q.index; g.setAttribute('position', q.attributes.position); this.aP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.aC = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.aK = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', this.aP); g.setAttribute('aC', this.aC); g.setAttribute('aK', this.aK); this.geo = g;
    const m = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uFieldC: U.uFieldC }, vertexShader: `attribute vec4 aP; attribute vec4 aC; attribute vec2 aK; varying vec2 vP; varying vec4 vC; varying vec2 vK; varying vec2 vW; varying float vR; void main(){ vP=position.xz; vC=aC; vK=aK; vR=aP.w; vec3 w=vec3(aP.x+position.x*aP.w,aP.y,aP.z+position.z*aP.w); vW=w.xz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: /* glsl */`uniform float uTime; uniform sampler2D uFieldC; varying vec2 vP; varying vec4 vC; varying vec2 vK; varying vec2 vW; varying float vR;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float d=length(vP), k=vK.x; vec4 o=vec4(0.); float px=.02/vR;
        if(k<.5||k>5.5&&k<6.5){ float w=.028/vR; float e=smoothstep(w+px,w,abs(d-1.+w*2.)); float a=atan(vP.y,vP.x); if(k>5.) e*=step(.5,fract(a*vR*1.9+uTime*.12)); o=vec4(vC.rgb,(e*.95+smoothstep(1.,.2,d)*.0+(d<1.?.07:0.))*vC.a); }
        else if(k<1.5){ float r=d+(n(vW*3.)-.5)*.34; float m=smoothstep(.96,.86,r); float sh=pow(max(0.,n(vW*4.+uTime*.12)),5.)*3.; vec3 f=texture2D(uFieldC,vec2(vW.x/28.+.5,vW.y/20.+.5)).rgb; vec3 c=mix(vec3(.022,.012,.035),vC.rgb*.16,smoothstep(.5,.95,r)); c+=f*sh*.22+vec3(.10,.09,.16)*sh*.3; o=vec4(c,m*vC.a); }
        else if(k<2.5){ float r=d+(n(vW*3.4)-.5)*.4; float t=uTime*2.6; float f=n(vW*5.+vec2(0.,t))*.6+n(vW*10.+vec2(3.,t*1.7))*.4; float m=smoothstep(1.,.45,r); float v=f*m; vec3 c=mix(vec3(.6,.05,.01),vec3(1.7,.55,.08),smoothstep(.22,.62,v)); c=mix(c,vec3(2.0,1.15,.35),smoothstep(.55,.85,v)); o=vec4(c*vC.rgb,smoothstep(.10,.34,v)*vC.a); }
        else if(k<3.5){ float e=smoothstep(.16,.0,abs(d-.86))+smoothstep(1.,.3,d)*.12*step(d,1.); o=vec4(vC.rgb*1.6,e*vC.a); }
        else if(k<4.5){ vec2 q=abs(vP); float b=max(q.x,q.y); float cr=step(.6,min(q.x,q.y)+.0)*smoothstep(.98,.92,b)*smoothstep(.76,.84,b); float dt=smoothstep(.2,.12,d); o=vec4(vC.rgb,(vK.y>.5?cr+smoothstep(1.,.9,b)*.18:dt*.8)*vC.a); }
        else if(k<5.9){ float r=d+(n(vW*4.)-.5)*.5; o=vec4(.02,.012,.01,smoothstep(1.,.3,r)*.75*vC.a); }
        else { vec2 q=vP; float a=min(abs(q.x-q.y),abs(q.x+q.y)); o=vec4(vC.rgb,smoothstep(.2,.12,a)*step(d,.8)*vC.a); }
        if(!(o.a>=.004)) discard; o=vec4(max(o.rgb,vec3(0.)),min(o.a,1.)); gl_FragColor=o; }`, transparent: false, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -9; scene.add(this.mesh);
  }
  begin() { this.k = 0; } add(kind, x, z, r, c, a = 1, v = 0, y = 0.03) { if (this.k >= this.n) return; const i = this.k++; this.aP.setXYZW(i, x, y, z, r); this.aC.setXYZW(i, c.r, c.g, c.b, a); this.aK.setXY(i, kind, v); } end() { this.geo.instanceCount = this.k; this.aP.needsUpdate = this.aC.needsUpdate = this.aK.needsUpdate = true; }
}
class Bolts {
  constructor(n, scene) {
    this.n = n; this.list = []; const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); this.aA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.aB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.aC = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aA', this.aA); g.setAttribute('aB', this.aB); g.setAttribute('aC', this.aC); this.geo = g;
    const m = new THREE.ShaderMaterial({ vertexShader: `attribute vec4 aA,aB; attribute vec3 aC; varying vec3 vC; varying float vX; void main(){ vec4 a=viewMatrix*vec4(aA.xyz,1.),b=viewMatrix*vec4(aB.xyz,1.); vec2 d=normalize(b.xy-a.xy+vec2(1e-5)); vec4 p=mix(a,b,position.x+.5); p.xy+=vec2(-d.y,d.x)*position.y*aA.w+d*position.x*aA.w*.6; vX=position.y*2.; vC=aC*aB.w; gl_Position=projectionMatrix*p; }`, fragmentShader: 'varying vec3 vC; varying float vX; void main(){ float e=1.-abs(vX); gl_FragColor=vec4(vC*(e*e*.9+smoothstep(.62,.9,e)*2.2),1.); }', transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }); this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; scene.add(this.mesh);
  }
  add(a, b, w, c, life, jag = 0) { const pts = [a]; if (jag) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.ceil(L / 0.32)); for (let i = 1; i < n; i++) { const t = i / n, j = () => (Math.random() - 0.5) * jag; pts.push([a[0] + (b[0] - a[0]) * t + j(), a[1] + (b[1] - a[1]) * t + j(), a[2] + (b[2] - a[2]) * t + j()]); } } pts.push(b); for (let i = 0; i < pts.length - 1; i++) this.list.push({ a: pts[i], b: pts[i + 1], w, c, life, max: life }); }
  step(dt) { let k = 0; this.list = this.list.filter((s) => (s.life -= dt) > 0); for (const s of this.list) { if (k >= this.n) break; const t = s.life / s.max; this.aA.setXYZW(k, ...s.a, s.w * (0.5 + t * 0.5)); this.aB.setXYZW(k, ...s.b, t); this.aC.setXYZ(k, s.c.r, s.c.g, s.c.b); k++; } this.geo.instanceCount = k; this.aA.needsUpdate = this.aB.needsUpdate = this.aC.needsUpdate = true; }
}
class Bars {
  constructor(n, scene) { this.n = n; this.k = 0; const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); this.aP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.aC = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', this.aP); g.setAttribute('aC', this.aC); this.geo = g; const m = new THREE.ShaderMaterial({ vertexShader: 'attribute vec4 aP,aC; varying vec2 vUv; varying vec4 vC; varying float vF; void main(){ vec4 mv=viewMatrix*vec4(aP.xyz,1.); mv.xy+=position.xy*vec2(aC.a,.085); vUv=uv; vC=aC; vF=aP.w; gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying vec2 vUv; varying vec4 vC; varying float vF; void main(){ vec2 q=abs(vUv-.5)*2.; float in1=step(q.y,.55)*step(q.x,1.-.05/vC.a); vec3 c=vUv.x<vF?vC.rgb*(.8+.5*vUv.y):vec3(.05,.03,.04); gl_FragColor=vec4(mix(vec3(.012,.01,.02),c,in1),.92); }', transparent: true, depthTest: false, depthWrite: false }); this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; scene.add(this.mesh); }
  begin() { this.k = 0; } add(x, y, z, f, c, w = 0.5) { if (this.k >= this.n) return; const i = this.k++; this.aP.setXYZW(i, x, y, z, f); this.aC.setXYZW(i, c.r, c.g, c.b, w); } end() { this.geo.instanceCount = this.k; this.aP.needsUpdate = this.aC.needsUpdate = true; }
}
export class Fx {
  constructor(scene) { const t = atlas(); this.smoke = new Parts(420, false, t, scene, 4); this.glow = new Parts(900, true, t, scene, 5); this.marks = new Marks(420, scene); this.bolts = new Bolts(260, scene); this.bars = new Bars(120, scene); this.flashes = []; }
  flash(x, z, r, c, p, life = 0.3, h = 0.8) { this.flashes.push({ x, z, r, c, p, life, max: life, h }); }
  step(dt, field) { this.smoke.step(dt); this.glow.step(dt); this.bolts.step(dt); this.flashes = this.flashes.filter((f) => (f.life -= dt) > 0); for (const f of this.flashes) field.add(f.x, f.z, f.r, f.c, f.p * (f.life / f.max), f.h); }
}
