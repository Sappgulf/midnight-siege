// Builds one road: ground, water, grass, trees, bridge and the wood around it.
import * as THREE from 'three';
import { paint, shadowPaint, U } from './materials.js';
import { Sculpt, rng, fbm, noise2 } from './sculpt.js';
import * as F from './flora.js';
import { THEMES } from './themes.js';
import { segDist, Lane } from '../sim/path.js';
import { ROAD_W } from '../sim/roads.js';
import { signpost, lanternPost, ruin, wickerRib } from './structures.js';

export const GW = 28, GH = 20;
const mats = {};
export function sharedMats() {
  if (!mats.solid) {
    mats.solid = paint({ name: 'solid' });
    mats.leaf = paint({ name: 'leaf', doubleSide: true, rim: 0.45 });
    mats.grass = paint({ name: 'grass', doubleSide: true, rim: 0.3 });
    mats.shade = shadowPaint();
  }
  return mats;
}

export class World {
  constructor(road, gl) {
    this.road = road; this.theme = THEMES[road.theme]; this.group = new THREE.Group();
    this.lanes = road.lanes.map((p, i) => new Lane(p, { id: i }));
    this.riverLane = road.river ? new Lane(road.river) : null;
    this.gl = gl; this.disposables = [];
    this.occ = new Uint8Array(16 * 10); // built-on tiles flatten their grass
    this.occTex = new THREE.DataTexture(new Uint8Array(16 * 10 * 4), 16, 10); this.occTex.needsUpdate = true;
    this.makeDistance(); this.makeGround(); this.makeWater(); this.scatter(); this.furniture();
  }
  roadDist(x, z, groundOnly = false) { let d = 1e9; for (const l of this.lanes) { const n = l.nearest(x, z, 2); if (groundOnly && n.y > 0.35) { for (let i = 0; i <= l.n; i += 2) if (l.y[i] < 0.35) d = Math.min(d, Math.hypot(l.x[i] - x, l.z[i] - z)); } else d = Math.min(d, n.d); } return d; }
  waterDist(x, z) { let d = 1e9; for (const w of [...(this.road.water || []), ...(this.road.lava || [])]) { const a = Math.atan2(z - w.z, x - w.x); d = Math.min(d, Math.hypot(x - w.x, z - w.z) - w.r * (0.9 + 0.12 * Math.sin(a * 3 + w.x) + 0.07 * Math.sin(a * 5 + w.z))); } if (this.riverLane) d = Math.min(d, this.riverLane.nearest(x, z, 2).d - this.road.riverW); return d; }
  makeDistance() {
    const w = 168, h = 120; this.dw = w; this.dh = h; this.rd = new Float32Array(w * h); this.wd = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = ((i + 0.5) / w - 0.5) * GW, z = ((j + 0.5) / h - 0.5) * GH; this.rd[j * w + i] = Math.min(4, this.roadDist(x, z, true)); this.wd[j * w + i] = Math.min(4, this.waterDist(x, z)); }
    const data = new Uint16Array(w * h * 4), hf = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < w * h; i++) { data[i * 4] = hf(this.rd[i]); data[i * 4 + 1] = hf(this.wd[i]); data[i * 4 + 3] = hf(1); }
    this.distTex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.HalfFloatType); this.distTex.magFilter = this.distTex.minFilter = THREE.LinearFilter; this.distTex.needsUpdate = true;
  }
  samp(a, x, z) { const u = (x / GW + 0.5) * this.dw - 0.5, v = (z / GH + 0.5) * this.dh - 0.5, i = Math.max(0, Math.min(this.dw - 2, Math.floor(u))), j = Math.max(0, Math.min(this.dh - 2, Math.floor(v))), fx = Math.max(0, Math.min(1, u - i)), fy = Math.max(0, Math.min(1, v - j)), w = this.dw; return (a[j * w + i] * (1 - fx) + a[j * w + i + 1] * fx) * (1 - fy) + (a[(j + 1) * w + i] * (1 - fx) + a[(j + 1) * w + i + 1] * fx) * fy; }
  height(x, z) {
    const rd = this.samp(this.rd, x, z), wd = this.samp(this.wd, x, z);
    const out = Math.max(0, Math.max(Math.abs(x) - 8.3, (Math.abs(z) - 5.2) * 1.15));
    let y = (fbm(x * 0.55 + 20, z * 0.55 + 9) - 0.5) * 0.22 + (noise2(x * 2.3, z * 2.3) - 0.5) * 0.045;
    y += Math.min(2.4, out * 0.42 + out * out * 0.05) * (0.55 + 0.9 * fbm(x * 0.35 + 3, z * 0.35 + 5)) * (rd > 1.1 ? 1 : rd / 1.1) * (z > 5 ? 0.35 : 1);
    const k = Math.max(0, Math.min(1, (rd - ROAD_W * 0.72) / 0.42)), s = k * k * (3 - 2 * k);
    y = y * s + (1 - s) * (-0.075 + (y * 0.25));
    if (wd < 0.6) { const q = Math.max(0, Math.min(1, (0.6 - wd) / 0.95)); y = y * (1 - q) + (-0.62) * q; }
    return y;
  }
  makeGround() {
    const nx = F.LOD.lite ? 112 : 168, nz = F.LOD.lite ? 80 : 120, g = new THREE.PlaneGeometry(GW, GH, nx, nz).rotateX(-Math.PI / 2), P = g.attributes.position, n = P.count;
    for (let i = 0; i < n; i++) P.setY(i, this.height(P.getX(i), P.getZ(i)));
    g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < n; i++) uv.setY(i, 1 - uv.getY(i));
    g.setAttribute('aFx', new THREE.Float32BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aPivot', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    this.bakeGround();
    const m = paint({ name: 'ground', map: this.groundRT.texture, rim: 0.12, extraFrag: 'diffuseColor.rgb = sampledDiffuseColor.rgb * sampledDiffuseColor.rgb;', bump: true });
    this.ground = new THREE.Mesh(g, m); this.ground.receiveShadow = true; this.group.add(this.ground); this.disposables.push(g, m, this.groundRT, this.distTex);
  }
  bakeGround() {
    const T = this.theme, c = (h) => new THREE.Color(h), S = this.gl.capabilities.maxTextureSize >= 4096 ? 2048 : 1024;
    const rt = this.groundRT = new THREE.WebGLRenderTarget(S, Math.round(S * GH / GW), { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    rt.texture.anisotropy = 4;
    const m = new THREE.ShaderMaterial({
      uniforms: { uD: { value: this.distTex }, g0: { value: c(T.grass[0]) }, g1: { value: c(T.grass[1]) }, g2: { value: c(T.grass[2]) }, d0: { value: c(T.dirt[0]) }, d1: { value: c(T.dirt[1]) }, lit: { value: c(T.litter) }, uRes: { value: new THREE.Vector2(this.dw, this.dh) }, uLava: { value: this.road.lava ? 1 : 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */`
      varying vec2 vUv; uniform sampler2D uD; uniform vec3 g0,g1,g2,d0,d1,lit; uniform vec2 uRes; uniform float uLava;
      float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
      vec2 h2(vec2 p){ float n = h(p); return vec2(n, h(p+n+7.1)); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fb(vec2 p){ return n(p)*.5+n(p*2.03+5.)*.27+n(p*4.1+9.)*.15+n(p*8.3+2.)*.08; }
      vec2 dist(vec2 uv){ vec2 q = uv*uRes-.5, i=floor(q), f=fract(q); vec2 a=texture2D(uD,(i+vec2(.5,.5))/uRes).rg,b=texture2D(uD,(i+vec2(1.5,.5))/uRes).rg,c=texture2D(uD,(i+vec2(.5,1.5))/uRes).rg,d=texture2D(uD,(i+vec2(1.5,1.5))/uRes).rg; return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
      vec3 cell(vec2 p){ vec2 i=floor(p), f=fract(p); float md=9.; vec2 id=vec2(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o=h2(i+g)*.8+.1; float d=length(g+o-f); if(d<md){md=d;id=i+g;} } return vec3(md, h(id+3.3), h(id+9.1)); }
      void main(){
        vec2 w = (vUv-.5)*vec2(${GW.toFixed(1)},${GH.toFixed(1)}); vec2 D = dist(vUv);
        float big = fb(w*.42+3.), mid = fb(w*1.6+11.), fine = fb(w*7.), grain = n(w*34.);
        vec3 g = mix(g1, g0, smoothstep(.28,.66,big*.6+mid*.4)); g = mix(g, g2, smoothstep(.55,.82,mid*.65+fine*.35)*.75);
        g *= .72 + fine*.42 + grain*.16;
        // painted blades: short strokes
        float st = n(vec2(w.x*26., w.y*6.+sin(w.x*9.)*.6)); g *= .86+.3*st;
        float hgt = .45 + (fine-.5)*.35 + (st-.5)*.2;
        // fallen leaves
        for(int k=0;k<2;k++){ vec3 c = cell(w*(k==0?3.1:4.7)+float(k)*17.); float on = step(.58-.22*mid, c.y*.62); float lf = smoothstep(.17,.12,c.x)*on; vec3 lc = mix(lit, lit*vec3(1.25,1.3,.7), c.z); g = mix(g, lc*(.65+.5*grain), lf*.85); hgt += lf*.12; }
        // the road
        float wob = (fb(w*2.6)-.5)*.34 + (n(w*9.)-.5)*.1, d = D.x + wob;
        float road = smoothstep(.64,.40,d);
        vec3 r = mix(d1, d0, smoothstep(.2,.75,fb(w*3.1+4.)*.7+grain*.3)); 
        float rut = smoothstep(.09,.0,abs(D.x-.2+(mid-.5)*.05)); r *= 1.-.32*rut; r *= .8+.32*fine+.12*grain;
        vec3 pb = cell(w*6.3); float peb = smoothstep(.34,.2,pb.x)*step(.62,pb.y); r = mix(r, mix(d0*1.25, vec3(.42,.42,.44), pb.z)*(.75+.5*(1.-pb.x*2.)), peb*.8);
        vec3 p2 = cell(w*13.); r = mix(r, d0*1.35, smoothstep(.3,.1,p2.x)*step(.75,p2.y)*.6);
        float rh = .3 - rut*.12 + peb*.28*(1.-pb.x*2.) + (fine-.5)*.2;
        vec3 col = mix(g, r, road); hgt = mix(hgt, rh, road);
        float lip = smoothstep(.0,1.,road)*(1.-road)*4.; col *= 1.-.28*lip;
        // stones along the edge
        vec3 es = cell(w*3.6+31.); float band = smoothstep(.16,.02,abs(d-.60)); float stn = smoothstep(.36,.26,es.x)*step(.5,es.y)*step(.35,band); col = mix(col, vec3(.35,.37,.4)*(.6+.8*(1.-es.x*2.2))*(.8+.3*grain), stn*.9); hgt += stn*.35;
        // wet or scorched banks
        float wet = smoothstep(.55,.0,D.y); vec3 bank = uLava>.5 ? vec3(.10,.07,.07) : mix(d1*.55, vec3(.2,.2,.17), .3); col = mix(col, bank*(.7+.5*fine), wet*.85);
        col *= .9 + .2*n(w*.9+40.);
        gl_FragColor = vec4(sqrt(clamp(col,0.,1.)), hgt);
      }` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(); q.frustumCulled = false; s.add(q);
    const old = this.gl.getRenderTarget(); this.gl.setRenderTarget(rt); this.gl.render(s, new THREE.Camera()); this.gl.setRenderTarget(old); m.dispose(); q.geometry.dispose();
  }
  makeWater() {
    const r = this.road; if (!r.water?.length && !r.river && !r.lava?.length) return;
    const lava = !!r.lava?.length, g = new THREE.PlaneGeometry(GW, GH).rotateX(-Math.PI / 2);
    const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { ...U, uD: { value: this.distTex }, uLava: { value: lava ? 1 : 0 }, uFlow: { value: r.river ? 1 : 0 } },
      vertexShader: 'varying vec3 vWp; void main(){ vec4 w = modelMatrix*vec4(position,1.); vWp=w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: /* glsl */`
      varying vec3 vWp; uniform float uTime,uLava,uFlow,uFieldGain; uniform sampler2D uFieldC,uFieldD,uD; uniform vec3 uSky,uSun,uMist; uniform vec4 uMistR;
      float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float hh(vec2 p){ float t=uTime; p.y-=t*.55*uFlow; vec2 q=p+.35*vec2(sin(p.y*1.7+t*.5),sin(p.x*1.9-t*.4)); return .5+.17*sin(q.x*3.1+q.y*1.7+t*.9)+.13*sin(q.y*4.3-q.x*2.2-t*1.1)+.09*sin(q.x*6.7+q.y*5.1+t*1.6)+.06*sin(q.y*10.3-q.x*7.9+t*1.9); }
      void main(){
        vec2 p=vWp.xz; float e=.06; float a=hh(p),b=hh(p+vec2(e,0.)),c=hh(p+vec2(0.,e)); vec3 N=normalize(vec3((a-b)*.8,1.,(a-c)*.8));
        vec3 V=normalize(cameraPosition-vWp); vec2 uv=vec2(p.x/${GW.toFixed(1)}+.5,p.y/${GH.toFixed(1)}+.5);
        float wd=texture2D(uD,uv).g + (n(p*5.+uTime*.3)-.5)*.12;
        vec4 fc=texture2D(uFieldC,uv+N.xz*.02);
        vec3 col; float al;
        if(uLava>.5){ float v=n(p*1.8+vec2(uTime*.05,0.))*.6+n(p*4.+uTime*.08)*.4; float cr=smoothstep(.42,.56,v); float vein=smoothstep(.10,.0,abs(v-.5)); col=mix(vec3(.05,.022,.02),vec3(.75,.12,.02),smoothstep(.62,.30,v)); col+=vec3(1.9,.52,.07)*vein; col+=vec3(.9,.18,.02)*smoothstep(-.25,.05,wd); al=1.; }
        else { float fr=pow(1.-clamp(dot(N,V),0.,1.),3.); vec3 deep=uSky*.05+vec3(.003,.010,.014); col=mix(deep+uSky*.05,uSky*.30,fr*.9+.06+.05*(a-.5));
          vec3 H=normalize(V+normalize(vec3(-.45,.8,-.55))); col+=uSun*pow(max(dot(N,H),0.),220.)*.16;
          // each lantern leaves a long broken streak
          vec3 s=vec3(0.); for(int k=1;k<7;k++){ vec2 o=vec2(N.x*.55,-float(k)*.3+N.z*.6); s+=texture2D(uFieldC,uv+o/vec2(${GW.toFixed(1)},${GH.toFixed(1)})).rgb*(1.-float(k)*.12); } float gl=smoothstep(.35,.95,.5+.5*sin(p.y*9.+N.z*7.+uTime*1.3)*cos(p.x*2.3+N.x*6.-uTime*.7)); col+=s*uFieldGain*(.04+.045*gl); col+=fc.rgb*.035*uFieldGain;
          float foam=smoothstep(-.16,-.02,wd)*(.5+.5*sin(wd*46.+uTime*1.6)); col+=foam*(uSky*.16+fc.rgb*.5)*.5; al=.93; }
        float r=pow(pow(abs(p.x/uMistR.x),3.)+pow(abs(p.y/uMistR.y),3.),.3333); col=mix(col,uMist,smoothstep(uMistR.z,uMistR.w,r));
        if(wd>.12) discard; gl_FragColor=vec4(col,al*smoothstep(.1,-.02,wd));
      }` });
    this.water = new THREE.Mesh(g, m); this.water.position.y = lava ? -0.2 : -0.17; this.water.renderOrder = 1; this.group.add(this.water); this.disposables.push(g, m);
  }
  put(geo, list, mat, shade = true, colors = null) {
    if (!list.length) return null;
    const M = sharedMats(), im = new THREE.InstancedMesh(geo, mat || M.solid, list.length), o = new THREE.Object3D();
    list.forEach((t, i) => { o.position.set(t.x, t.y ?? this.height(t.x, t.z) - 0.02, t.z); o.rotation.set(t.rx || 0, t.r || 0, t.rz || 0); o.scale.setScalar(t.s || 1); if (t.sy) o.scale.y *= t.sy; o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (colors) im.setColorAt(i, colors[i]); });
    im.castShadow = shade; im.receiveShadow = true; im.customDepthMaterial = M.shade; im.frustumCulled = false;
    this.group.add(im); this.disposables.push(geo, im); return im;
  }
  scatter() {
    const T = this.theme, R = rng(this.road.id.length * 31 + this.road.id.charCodeAt(0) * 7), M = sharedMats();
    const make = { fir: (s) => F.fir(s, T.leaf), oak: (s) => F.oak(s, T.oak), birch: (s) => F.birch(s), dead: (s) => F.deadTree(s), ember: (s) => F.oak(s, { leaf: '#e27a30', dark: '#7a2c16', bark: '#3a2a28' }), willow: (s) => F.oak(s, { leaf: '#5f9a80', dark: '#1d4a44', bark: '#4a4038' }) };
    const bins = {}; const push = (k, t) => (bins[k] ||= []).push(t);
    const kinds = {}; const tree = (k, t) => { const v = Math.floor(R() * 3); push(k + v, t); kinds[k + v] = k; };
    for (const [x, z, k] of this.road.trees) tree(k, { x, z, r: R() * 6.28, s: 0.66 + R() * 0.16 });
    // the wood all round, thicker with depth, kept low in front
    this.border = [];
    for (let i = 0; i < 1500; i++) {
      const x = (R() - 0.5) * 27, z = -9.6 + R() * 18.4, out = Math.max(Math.abs(x) - 8.45, Math.abs(z) - 5.35);
      if (out < 0 || out > 4.4) continue; if (z > 5.2 && R() < 0.35) continue;
      if (this.roadDist(x, z) < 1.25 || this.waterDist(x, z) < 0.5) continue;
      const gap = 0.92 + out * 0.05; if (this.border.some((b) => (b.x - x) ** 2 + (b.z - z) ** 2 < gap * gap)) continue;
      this.border.push({ x, z }); const front = z > 4.6; const k = T.border[Math.floor(R() * T.border.length)];
      tree(k, { x, z, r: R() * 6.28, s: (front ? 0.62 : 0.95) + R() * 0.45 + (front ? 0 : out * 0.07) });
    }
    for (const k in bins) this.put(make[kinds[k]](k.charCodeAt(k.length - 1) * 3 + k.length), bins[k], M.leaf);
    const free = (x, z, m) => this.samp(this.rd, x, z) > m && this.samp(this.wd, x, z) > 0.25;
    // rocks
    const rocks = [[], []]; for (const [x, z] of this.road.rocks) rocks[Math.floor(R() * 2)].push({ x, z, r: R() * 6.28, s: 1.15 });
    for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 24, z = (R() - 0.5) * 16; if (free(x, z, 0.75) && (Math.abs(x) > 8.2 || Math.abs(z) > 5.1)) rocks[i % 2].push({ x, z, r: R() * 6.28, s: 0.5 + R() }); }
    for (let i = 0; i < 46; i++) { const x = (R() - 0.5) * 17, z = (R() - 0.5) * 11; const d = this.samp(this.rd, x, z); if (d > 0.55 && d < 0.8) rocks[i % 2].push({ x, z, r: R() * 6.28, s: 0.2 + R() * 0.2 }); }
    const rp = T === THEMES.ash || T === THEMES.ember ? { c: '#6a6266', c2: '#2c282e', moss: null } : {}; rocks.forEach((l, i) => this.put(F.rock(5 + i, rp), l));
    // undergrowth thickens away from the road
    const ferns = [[], []], mush = [], flow = T.flowers.map(() => []), logs = [], stumps = [], rd = [];
    for (let i = 0; i < 620; i++) { const x = (R() - 0.5) * 24, z = (R() - 0.5) * 16.5, out = Math.abs(x) > 8 || Math.abs(z) > 5; if (!free(x, z, 0.85)) continue; const n = noise2(x * 0.8 + 5, z * 0.8); if (out ? R() < 0.7 : n > 0.62 && R() < 0.5) ferns[i % 2].push({ x, z, r: R() * 6.28, s: (out ? 1 : 0.65) + R() * 0.5 }); }
    for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 19, z = (R() - 0.5) * 12; if (free(x, z, 0.75) && noise2(x + 9, z) > 0.55) mush.push({ x, z, r: R() * 6.28, s: 0.45 + R() * 0.5 }); }
    for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 18, z = (R() - 0.5) * 12; if (free(x, z, 0.62) && noise2(x * 0.7, z * 0.7 + 4) > 0.5) flow[i % flow.length].push({ x, z, r: R() * 6.28, s: 0.9 + R() * 0.7 }); }
    for (let i = 0; i < 14; i++) { const x = (R() - 0.5) * 22, z = (R() - 0.5) * 14; if (free(x, z, 1.1) && (Math.abs(x) > 8.1 || Math.abs(z) > 5.1)) (i % 2 ? logs : stumps).push({ x, z, r: R() * 6.28, s: 1 + R() * 0.3 }); }
    for (let i = 0; i < 700; i++) { const x = (R() - 0.5) * 20, z = (R() - 0.5) * 13, w = this.samp(this.wd, x, z); if (!this.road.lava && w > -0.1 && w < 0.3 && this.samp(this.rd, x, z) > 0.8 && noise2(x * 1.4, z * 1.4) > 0.42) rd.push({ x, z, r: R() * 6.28, s: 0.55 + R() * 0.45 }); }
    ferns.forEach((l, i) => this.put(F.fern(3 + i, T === THEMES.ash || T === THEMES.ember ? { c: '#8a5a3a', c2: '#33241e' } : {}), l, M.leaf, false)); this.put(F.shrooms(4, T.shroom), mush); flow.forEach((l, i) => this.put(F.flower(7 + i, T.flowers[i]), l, M.leaf, false));
    this.put(F.log(3), logs); this.put(F.stump(4), stumps); this.put(F.reeds(6), rd, M.leaf, false);
    this.glows = T.shroom.glow > 0.4 ? mush.slice(0, 26).map((m) => ({ x: m.x, z: m.z, c: new THREE.Color(T.shroom.c) })) : [];
    // grass
    const tufts = [], cols = [], c0 = new THREE.Color(T.tuft), c1 = new THREE.Color(T.grass[1]), c2 = new THREE.Color(T.grass[2]);
    for (let i = 0; i < 26000 && tufts.length < 8200; i++) { const x = (R() - 0.5) * 21, z = (R() - 0.5) * 14.5, d = this.samp(this.rd, x, z); if (d < 0.5 || this.samp(this.wd, x, z) < 0.12) continue; const n = fbm(x * 0.9 + 2, z * 0.9 + 8); if (n < 0.34 + R() * 0.16) continue; tufts.push({ x, z, r: R() * 6.28, s: 0.72 + n * 0.75 + (d < 0.8 ? 0.2 : 0) }); cols.push(c1.clone().lerp(R() < 0.4 ? c2 : c0, 0.35 + R() * 0.65).multiplyScalar(0.85 + R() * 0.35)); }
    if (!mats.grassLow) { mats.grassLow = paint({ name: 'grassocc', doubleSide: true, rim: 0.25, occ: true }); }
    U.uOcc.value = this.occTex; this.grass = this.put(F.tuft(11, 6), tufts, mats.grassLow, false, cols); if (this.grass) this.grass.castShadow = false;
  }
  furniture() {
    const M = sharedMats(), r = this.road;
    this.put(signpost(), [{ x: this.edge().x, z: this.edge().z, r: 0.4 }]);
    if (r.ruins) r.ruins.forEach(([x, z, a], i) => this.put(ruin(i + 2), [{ x, z, r: a }]));
    // bridges: wherever the road leaves the ground, and planks over water
    for (const l of this.lanes) {
      const s = new Sculpt(9); let any = false;
      for (let i = 0; i <= l.n; i += 2) {
        const x = l.x[i], z = l.z[i], y = l.y[i], overWater = this.waterDist(x, z) < 0.22 && !r.lava; if (y < 0.06 && !overWater) continue; any = true;
        const gy = y > 0.06 ? y : 0.03; const a = l.a[i], pi = Math.max(0, i - 2), qi = Math.min(l.n, i + 2), tilt = Math.atan2(l.y[qi] - l.y[pi], 0.2 * 2);
        s.at(x, gy - 0.03, z, 0, a, 0);
        s.box(ROAD_W * 2.15 + (s.rand() - 0.5) * 0.1, 0.05, 0.17, { r: [-tilt, (s.rand() - 0.5) * 0.07, 0], c: s.rand() < 0.5 ? '#a37a4c' : '#8a6440', c2: '#4a3323', bevel: 0.012 });
        if (i % 8 === 0) for (const sd of [-1, 1]) { s.cyl(0.035, 0.045, 0.5 + (y > 0.3 ? 0.1 : 0), { p: [sd * ROAD_W * 1.06, 0.17, 0], c: '#7a5638', c2: '#3b281c', seg: 6 }); if (y > 0.5) s.cyl(0.04, 0.055, gy, { p: [sd * ROAD_W * 0.92, -gy / 2, 0], c: '#6b4a32', c2: '#2a1c14', seg: 6 }); }
        s.out();
      }
      if (any) for (const sd of [-1, 1]) { let run = []; const flush = () => { if (run.length > 2) s.tube(run, 0.022, { c: '#c79a5a', c2: '#7a5636', rs: 5, seg: run.length * 2 }); run = []; }; for (let i = 0; i <= l.n; i += 4) { const y = l.y[i], ow = this.waterDist(l.x[i], l.z[i]) < 0.22 && !r.lava; if (y < 0.06 && !ow) { flush(); continue; } const p = l.at(i * l.step, sd * ROAD_W * 1.06); run.push([p.x, Math.max(y, 0.03) + 0.36 - (i % 8 ? 0.05 : 0), p.z]); } flush(); }
      if (any) this.put(s.build(), [{ x: 0, z: 0, y: 0 }]);
    }
    if (r.theme === 'wicker') { const l = this.lanes[0]; const list = []; for (let i = 0; i <= l.n; i += 9) if (l.y[i] > 0.25) list.push({ x: l.x[i], z: l.z[i], y: l.y[i] - 0.02, r: l.a[i] }); this.put(wickerRib(), list); }
  }
  edge() { const l = this.lanes[0]; return l.at(2.6, 0.95); }
  setTile(c, r, on) { this.occ[r * 16 + c] = on ? 1 : 0; const d = this.occTex.image.data; d[(r * 16 + c) * 4] = on ? 255 : 0; this.occTex.needsUpdate = true; }
  // tiles you may build on
  buildable() {
    const out = []; const blocked = new Set([...this.road.trees, ...this.road.rocks].map(([x, z]) => Math.floor(x + 8) + ',' + Math.floor(z + 5)));
    for (let r = 0; r < 10; r++) for (let c = 0; c < 16; c++) { const x = c - 7.5, z = r - 4.5; if (blocked.has(c + ',' + r)) continue; if (this.roadDist(x, z) < ROAD_W + 0.34 || this.waterDist(x, z) < 0.3) continue; if (this.road.posts.some(([a, b]) => Math.hypot(a - x, b - z) < 0.62)) continue; if ((this.road.ruins || []).some(([a, b]) => Math.hypot(a - x, b - z) < 0.75)) continue; out.push([c, r]); }
    return out;
  }
  dispose() { for (const d of this.disposables) d.dispose?.(); this.occTex.dispose(); }
}
