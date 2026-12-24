/* Empat musim: bentuk daratan, tanah dan laut, hiasan tiap area, cuaca, jejak, dan sifat khasnya. */
const MUSIM = { semi: { nama: 'Semi', c: [0, 6], r: 13.7 }, panas: { nama: 'Panas', c: [0, 32.5], r: 15 }, gugur: { nama: 'Gugur', c: [25.6, 4.5], r: 14.2 }, dingin: { nama: 'Dingin', c: [-25.6, 4.5], r: 14.2 } };
const URUT = Object.keys(MUSIM), GERBANG = { panas: [-1, 18.8], gugur: [12.8, 4.6], dingin: [-12.8, 4.6] };
const ES = [-29.5, 9.4, 4.4], LAGUNA = [6.6, 37.6, 4.8], TIMBUNAN = [[20.6, 10.4, 1.25], [30.2, -1.6, 1.4], [32.2, 9.8, 1.15]], API = [-21.6, .2], LIANG = [[-7.4, .9], [-19.2, 9.6], [22.4, -5.4], [8.6, 27.4]], WORTEL = [9.8, 1];
const jarakMusim = (m, x, z) => Math.hypot(x - MUSIM[m].c[0], z - MUSIM[m].c[1]) - MUSIM[m].r;
const daratan = (x, z) => { let d = 99; for (const m of URUT) d = smin(d, jarakMusim(m, x, z), 6); return d; };
const zona = (x, z) => { let b = 'semi', d = 99; for (const m of URUT) { const q = jarakMusim(m, x, z); if (q < d) { d = q; b = m; } } return b; };
const lereng = (x, z) => { const e = .05, a = daratan(x + e, z) - daratan(x - e, z), b = daratan(x, z + e) - daratan(x, z - e), l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
/* dorong titik kembali ke darat; mengembalikan normal tepi kalau memang terdorong */
function keDarat(p, batas) { let n = null; for (let i = 0; i < 4; i++) { const d = daratan(p.x, p.z); if (d <= batas) break; n = lereng(p.x, p.z); p.x -= n[0] * (d - batas); p.z -= n[1] * (d - batas); } return n; }

const GLSL_PULAU = `
varying vec3 vDunia; uniform float uT;
float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec4 jm(vec2 p){return vec4(length(p-vec2(0.,6.))-13.7,length(p-vec2(0.,32.5))-15.,length(p-vec2(25.6,4.5))-14.2,length(p-vec2(-25.6,4.5))-14.2);}
float darat(vec2 p){vec4 j=jm(p);return sm(sm(sm(j.x,j.y,6.),j.z,6.),j.w,6.);}
int musim(vec2 p,float acak){vec4 j=jm(p);j.x+=acak*.5;float m=min(min(j.x,j.y),min(j.z,j.w));return m==j.x?0:m==j.y?1:m==j.z?2:3;}
vec3 pilih(float h,vec3 a,vec3 b,vec3 c,vec3 d){return h<.4?a:h<.7?b:h<.88?c:d;}
vec3 tanah(vec2 w){
  vec2 p=floor(w*9.)/9.; float h=hs(p*9.+3.),h2=ns(w*1.1),k=ns(p*3.2),dt=darat(p)+(ns(p*1.7)-.5)*.5; int m=musim(p,(h+ns(p*.9)*2.)*1.6);
  vec3 c;
  if(m==0) c=pilih(h*.75+k*.25,vec3(.40,.67,.29),vec3(.44,.72,.32),vec3(.35,.61,.26),vec3(.51,.77,.37));
  else if(m==1) c=pilih(h*.8+k*.2,vec3(.96,.86,.62),vec3(.98,.90,.68),vec3(.92,.80,.55),vec3(.99,.94,.78));
  else if(m==2){ c=pilih(h*.7+k*.3,vec3(.70,.60,.27),vec3(.76,.64,.29),vec3(.62,.54,.25),vec3(.80,.62,.27)); float d=hs(floor(w*5.)+9.); if(d>.86) c=d>.95?vec3(.80,.26,.13):vec3(.92,.50,.14); }
  else c=pilih(h*.6+k*.4,vec3(.93,.96,1.),vec3(.88,.93,.99),vec3(.97,.98,1.),vec3(.82,.89,.97));
  if(m!=3&&dt>-.95) c=mix(c,vec3(.93,.82,.58),dt>-.6?1.:step(.5,h)); if(m==3&&dt>-.7) c=vec3(.74,.86,.95);
  vec2 e=p-vec2(-29.5,9.4); float r=length(e)+(ns(p*1.3)-.5)*.6; if(r<4.4){ c=mix(vec3(.62,.84,.95),vec3(.76,.92,.98),step(.55,ns(p*vec2(.8,2.6)))); if(abs(ns(p*1.6)-.5)<.018) c=vec3(.93,.98,1.); if(r>4.1) c=vec3(.84,.93,1.); }
  e=p-vec2(6.6,37.6); r=length(e)+(ns(p*1.1)-.5)*.6+sin(uT*1.2+e.x)*.07; if(r<4.8){ c=r>4.55?vec3(.97,.99,.97):mix(vec3(.24,.74,.80),vec3(.38,.84,.86),step(.52,ns(p*1.9+vec2(uT*.35,uT*.2)))); if(r<3.2) c*=.9; }
  return c;
}
vec3 laut(vec2 w){
  vec2 p=floor(w*5.)/5.; float d=darat(p),n=ns(p*.55+vec2(uT*.12,uT*.08)),n2=ns(p*1.7-vec2(uT*.2,0.)); vec3 c=mix(vec3(.13,.50,.63),vec3(.17,.57,.69),step(.5,n)); if(n2>.78) c=vec3(.26,.66,.76);
  if(d<3.5) c=mix(c,vec3(.30,.73,.78),.6); float b=d+sin(uT*.9+p.x*.6+p.y*.4)*.35; if(b<1.0) c=vec3(.92,.98,.98);
  vec4 j=jm(p); if(min(j.w,60.)<min(min(j.x,j.y),j.z)){ c=mix(c,vec3(.45,.68,.82),.55); if(ns(p*.5+4.)>.66&&d>1.6) c=vec3(.90,.95,1.); }
  return c;
}`;
function bahanPulau(U, laut) { const m = new THREE.MeshLambertMaterial({ color: 0xffffff }); m.onBeforeCompile = s => { s.uniforms.uT = U; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDunia=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_PULAU).replace('#include <color_fragment>', laut ? 'diffuseColor.rgb=laut(vDunia.xz);' : 'if(darat(vDunia.xz)>0.)discard;diffuseColor.rgb=tanah(vDunia.xz);'); }; m.customProgramCacheKey = () => laut ? 'laut' : 'tanah'; return m; }

/* satukan benda diam per area supaya digambar sekali jalan */
function gabung(S) {
  const K = new Map(), buang = []; for (const o of [...S.children]) { const m = o.material; if (!o.isMesh || o.isInstancedMesh || o.userData.hidup || Array.isArray(m) || m.map || m.transparent || !m.isMeshLambertMaterial || m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) continue; const k = [zona(o.position.x, o.position.z), o.castShadow, m.side].join(); (K.get(k) || K.set(k, []).get(k)).push(o); }
  for (const [k, L] of K) {
    const P = [], N = [], C = []; for (const o of L) { o.updateMatrix(); const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix), p = g.attributes.position, n = g.attributes.normal, w = o.material.vertexColors && g.attributes.color, c = o.material.color; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r * (w ? w.getX(i) : 1), c.g * (w ? w.getY(i) : 1), c.b * (w ? w.getZ(i) : 1)); } g.dispose(); S.remove(o); buang.push(o); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const [, cs, side] = k.split(','), M = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: +side })); M.castShadow = cs === 'true'; M.receiveShadow = true; M.matrixAutoUpdate = false; S.add(M);
  }
  for (const o of buang) { o.geometry.dispose(); o.material.dispose(); }
}
const belang = (g, a, b, n) => { const p = g.attributes.position, A = new THREE.Color(a), B = new THREE.Color(b), g2 = g.index ? g.toNonIndexed() : g, q = g2.attributes.position, C = []; for (let i = 0; i < q.count; i += 3) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { x += q.getX(i + k); z += q.getZ(i + k); } const c = Math.floor((Math.atan2(z, x) / 6.2832 + 1) * n) % 2 ? A : B; for (let k = 0; k < 3; k++) C.push(c.r, c.g, c.b); } g2.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g2; };

function bangunMusim(T, { add, box, cyl, blok, banyak, acak, L, lampu }) {
  const S = T.scene, U = T.uT = { value: 0 }, bola = (r, c, x, y, z, sy = 1) => { const o = add(new THREE.SphereGeometry(r, 14, 10), L(c), x, y, z); o.scale.y = sy; return o; }, kerucut = (r, h, c, x, y, z, n = 8) => add(new THREE.ConeGeometry(r, h, n), L(c), x, y + h / 2, z);
  /* tanah, tebing, laut */
  const g = new THREE.PlaneGeometry(90, 70); g.rotateX(-Math.PI / 2); const tn = add(g, bahanPulau(U), 0, 0, 20); tn.castShadow = false; tn.userData.hidup = true;
  const lt = new THREE.Mesh(new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), bahanPulau(U, true)); lt.position.set(0, -.62, 15); lt.userData.hidup = true; S.add(lt);
  { const P = [], h = .8; for (let x = -44; x < 44; x += h) for (let z = -12; z < 52; z += h) { const q = [[x, z], [x + h, z], [x + h, z + h], [x, z + h]], v = q.map(a => daratan(...a)), t = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if ((v[i] < 0) !== (v[j] < 0)) { const k = v[i] / (v[i] - v[j]); t.push([mix(q[i][0], q[j][0], k), mix(q[i][1], q[j][1], k)]); } } for (let i = 0; i + 1 < t.length; i += 2) { const [a, b] = [t[i], t[i + 1]]; P.push(a[0], 0, a[1], b[0], 0, b[1], a[0], -1, a[1], b[0], 0, b[1], b[0], -1, b[1], a[0], -1, a[1]); } } const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); w.computeVertexNormals(); const o = new THREE.Mesh(w, new THREE.MeshLambertMaterial({ color: '#b98f5c', side: THREE.DoubleSide })); o.userData.hidup = true; S.add(o); }
  const sebar = (m, n, f, jauh = 1.6) => { const { c, r } = MUSIM[m]; for (let i = 0; i < n; i++) { const a = i * 2.4 + 1, q = Math.sqrt((i + .5) / n) * (r - jauh), x = c[0] + Math.cos(a) * q, z = c[1] + Math.sin(a) * q; if (zona(x, z) === m && !T.nabrak(x, z) && !T.bebas.some(b => Math.hypot(x - b[0], z - b[1]) < b[2])) f(x, z, i); } };
  T.bebas = [[...ES.slice(0, 2), 5], [...LAGUNA.slice(0, 2), 5.6], ...TIMBUNAN.map(t => [t[0], t[1], t[2] + .5]), [...API, 3], ...LIANG.map(l => [...l, 1.6]), [...WORTEL, 2.6], ...Object.values(GERBANG).map(q => [...q, 2.6])];
  /* kebun wortel dan liang kelinci */
  T.kebunWortel = WORTEL; T.liang = LIANG; { const [x, z] = WORTEL; for (let r = 0; r < 3; r++) { const o = box(2.7, .1, .42, '#7a5236', x, 0, z - .62 + r * .62); o.castShadow = false; for (let i = 0; i < 6; i++) { const a = x - 1.1 + i * .44, b = z - .62 + r * .62; cyl(.075, .05, .12, '#f0802c', a, .09, b, 8); for (let k = 0; k < 3; k++) { const d = add(new THREE.ConeGeometry(.045, .34, 4), L(k % 2 ? '#4cae5c' : '#2f8a4c'), a + (k - 1) * .05, .36, b); d.rotation.z = (1 - k) * .35; } } } blok(x - .75, z, .7); blok(x + .75, z, .7); }
  for (const [x, z] of LIANG) { const m = zona(x, z), w = { semi: '#8a5f3c', panas: '#d9b87a', gugur: '#8f5f32', dingin: '#eaf2fc' }[m]; const o = add(new THREE.TorusGeometry(.62, .2, 8, 20), L(w), x, .02, z); o.rotation.x = 1.5708; o.scale.z = .8; const d = add(new THREE.CylinderGeometry(.56, .56, .03, 20), L('#2a1c18'), x, .02, z); d.castShadow = false; }
  /* papan penunjuk di tiap gerbang */
  for (const [m, w] of [['panas', '#f4b52f'], ['gugur', '#d9622b'], ['dingin', '#6fb3dd']]) { const [x, z] = GERBANG[m], [a, b] = m === 'panas' ? [x - 3.4, z] : [x, z - 3.4]; box(.14, 1.5, .14, '#7d5233', a, 0, b); box(1.3, .5, .1, w, a, 1.05, b + .1); box(1.1, .08, .02, '#fff8e8', a, 1.32, b + .16); box(.7, .08, .02, '#fff8e8', a, 1.16, b + .16); blok(a, b, .3); }

  /* ---- dingin ---- */
  const cemara = (x, z, s) => { cyl(.16 * s, .2 * s, .5 * s, '#5d4130', x, 0, z, 7); [[1.15, 1.25, .35], [.92, 1.1, 1.05], [.64, .95, 1.7]].forEach(([r, h, y]) => { kerucut(r * s, h * s, '#2f6b57', x, y * s, z, 9); kerucut(r * .74 * s, h * .72 * s, '#f4f9ff', x, (y + h * .31) * s, z, 9); }); blok(x, z, .45 * s); };
  [[-36.6, 2, 1.25], [-34.4, -4.4, 1.4], [-28.6, -7, 1.2], [-21.8, -6.6, 1.3], [-36, 12, 1.15], [-22.6, 15.6, 1.3], [-17.6, 11.8, 1], [-32.6, 5, .8]].forEach(q => cemara(...q));
  { const [x, z] = [-24.8, 7]; bola(.62, '#f7fbff', x, .5, z); bola(.44, '#f7fbff', x, 1.32, z); bola(.31, '#f7fbff', x, 1.92, z); const h = add(new THREE.ConeGeometry(.06, .34, 7), L('#ef7f2a'), x, 1.92, z + .42); h.rotation.x = 1.57; for (const s of [-1, 1]) { bola(.035, '#1f2a2c', x + s * .11, 2.02, z + .28); const t = box(.72, .04, .04, '#5d4130', x + s * .68, 1.4, z); t.rotation.z = s * .5; } cyl(.24, .24, .3, '#23303a', x, 2.16, z, 12); cyl(.38, .38, .04, '#23303a', x, 2.14, z, 14); add(new THREE.TorusGeometry(.36, .08, 7, 16), L('#d7322d'), x, 1.64, z).rotation.x = 1.57; blok(x, z, .6); }
  { const [x, z] = [-31, -1.4]; const k = add(new THREE.SphereGeometry(1.75, 18, 9, 0, 6.2832, 0, 1.5708), L('#e6f1fb'), x, 0, z); for (const y of [.45, .9, 1.32]) { const o = add(new THREE.TorusGeometry(Math.sqrt(1.76 * 1.76 - y * y), .022, 5, 28), L('#b7d0e6'), x, y, z); o.rotation.x = 1.5708; } const p = add(new THREE.CylinderGeometry(.82, .82, .9, 14, 1, false, -1.5708, 3.1416), L('#d4e6f5'), x, 0, z + 1.75); p.rotation.x = -1.5708; const d = add(new THREE.CircleGeometry(.66, 14, 0, 3.1416), L('#2a3a4d'), x, .01, z + 2.21); d.castShadow = false; blok(x, z + .2, 1.75); T.tengger.push({ m: 'dingin', x, y: 0, z: z + 2.5, kx: x + .1, kz: z + 4.4, semua: 1, hadap: 0 }); }
  { const [x, z] = API; for (let i = 0; i < 7; i++) { const a = i * .9; bola(.17, '#8b8a86', x + Math.cos(a) * .62, .08, z + Math.sin(a) * .62); } for (const r of [.4, 1.6, 2.7]) { const o = add(new THREE.CylinderGeometry(.09, .09, 1, 7), L('#6b4028'), x, .14, z); o.rotation.set(1.35, r, 0); } T.api = [[.32, .85, '#f2602a'], [.22, .62, '#f9a12c'], [.12, .38, '#ffe27a']].map(([r, h, c]) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: c })); o.position.set(x, .12, z); o.userData.hidup = true; S.add(o); return o; }); blok(x, z, .8); for (const [a, b, r] of [[-2.6, .3, 1.4], [2.4, .9, -1.2]]) { const o = add(new THREE.CylinderGeometry(.26, .26, 1.5, 10), L('#7d5233'), x + a, .24, z + b); o.rotation.set(1.5708, 0, r + 1.57, 'YXZ'); o.rotation.set(1.5708, r, 0, 'YXZ'); blok(x + a, z + b, .55); } T.apiLampu = [x, .9, z]; }
  sebar('dingin', 46, (x, z, i) => { if (i % 3) { const o = bola(.3 + acak(i) * .35, i % 2 ? '#f6faff' : '#e3eefa', x, .02, z, .38); o.castShadow = false; } });

  /* ---- gugur ---- */
  const mapel = (x, z, s, w) => { cyl(.17 * s, .27 * s, 1.7 * s, '#6d452c', x, 0, z, 7); [[0, 2.2, 0, 1], [.62, 1.9, .3, .72], [-.58, 1.95, -.2, .74], [.1, 2.8, .1, .68]].forEach(([a, b, c, r], i) => add(new THREE.IcosahedronGeometry(r * s, 1), L(w[i % w.length]), x + a * s, b * s, z + c * s)); blok(x, z, .5 * s); };
  const W1 = ['#d9622b', '#e88a2d', '#c8432a'], W2 = ['#e9a92f', '#f0c247', '#dd8a2a'], W3 = ['#b23a2a', '#cc5230', '#93302a'];
  [[36.4, 5, 1.3, W1], [33.6, 13.6, 1.35, W2], [25, 15.8, 1.2, W3], [17.6, 12.6, 1.05, W2], [34.6, -4.6, 1.3, W3], [27, -7, 1.2, W1], [19, -5.2, 1.15, W2], [26, 4.6, 1.75, W1]].forEach(q => mapel(...q));
  for (const [x, z, r] of TIMBUNAN) { const o = bola(r, '#cf6a26', x, .02, z, .42); o.castShadow = false; banyak(new THREE.BoxGeometry(.2, .03, .15), Array.from({ length: 70 }, (_, i) => { const a = i * 2.4, q = Math.sqrt(i / 70) * r * 1.12; return [x + Math.cos(a) * q, .06 + Math.sqrt(Math.max(0, 1 - q * q / r / r)) * r * .42, z + Math.sin(a) * q, ['#e88a2d', '#c8432a', '#f0c247', '#a8512a'][i % 4], 1, 1, i]; })); }
  [[22.6, -1.2, .42], [23.4, -.5, .3], [21.8, -.4, .26], [29.8, 5.2, .5], [30.7, 5.8, .32]].forEach(([x, z, r]) => { const o = bola(r, '#e87722', x, r * .72, z, .78); for (let k = 0; k < 3; k++) { const t = add(new THREE.TorusGeometry(r * .8, r * .1, 5, 14), L('#d2641a'), x, r * .72, z); t.rotation.y = k * 1.05; t.scale.y = .9; } cyl(.04, .06, r * .5, '#5c7a34', x, r * 1.4, z, 6); blok(x, z, r); });
  const jerami = (x, y, z, ry) => { const o = box(1.5, .75, .85, '#e3bd5c', x, y, z, ry); for (const s of [-.4, .4]) { const t = box(.07, .77, .87, '#b98a35', x + Math.cos(ry) * s, y - .005, z - Math.sin(ry) * s, ry); } }; jerami(24.4, 0, 9.6, .1); jerami(26, 0, 9.8, -.12); jerami(25.2, .75, 9.7, .05); blok(24.6, 9.7, .85); blok(25.9, 9.7, .85); T.tengger.push({ m: 'gugur', x: 25.2, y: 1.5, z: 9.7, kx: 25.2, kz: 12, semua: 1 });
  sebar('gugur', 60, (x, z, i) => { if (i % 5 === 0) { cyl(.06, .08, .2, '#f3ead9', x, 0, z, 7); add(new THREE.SphereGeometry(.17, 10, 6, 0, 6.2832, 0, 1.6), L(i % 2 ? '#c4402f' : '#a8683a'), x, .18, z); } });

  /* ---- panas ---- */
  const palem = (x, z, s, a) => { let px = x, py = 0, pz = z; for (let i = 0; i < 7; i++) { const o = add(new THREE.CylinderGeometry((.15 - i * .008) * s, (.18 - i * .008) * s, .56 * s, 7), L(i % 2 ? '#a57a48' : '#96693a'), px, py + .26 * s, pz); o.rotation.set(Math.cos(a) * i * .05, 0, -Math.sin(a) * i * .05); px += Math.sin(a) * i * .034 * s; pz += Math.cos(a) * i * .034 * s; py += .5 * s; } for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(.3 * s, 2 * s, 4); g.scale(1, 1, .16); g.translate(0, s, 0); const o = add(g, L(i % 2 ? '#3c9d55' : '#2f8a4c'), px, py, pz); o.rotation.set(1.85 + (i % 2) * .22, i * .785, 0, 'YXZ'); } for (let i = 0; i < 3; i++) bola(.13 * s, '#7a4b28', px + Math.cos(i * 2.1) * .2 * s, py - .1 * s, pz + Math.sin(i * 2.1) * .2 * s); blok(x, z, .35 * s); };
  [[-10.6, 27, 1.25, 4.4], [-11.6, 37, 1.35, 4.9], [-5.4, 44, 1.2, 5.8], [12.4, 30, 1.25, 1.4], [6, 45, 1.15, .5], [-7, 23.4, 1, 4]].forEach(q => palem(...q));
  const payung = (x, z, a, b) => { cyl(.05, .05, 2.3, '#fff8e8', x, 0, z, 7); const g = belang(new THREE.ConeGeometry(1.7, .62, 16), a, b, 8), o = add(g, L('#ffffff', { vertexColors: true }), x, 2.35, z); o.rotation.x = .12; blok(x, z, .2); }; payung(-5.6, 32.6, '#d7322d', '#fff8e8'); payung(-1, 38.8, '#1d7f82', '#fbe3a0');
  T.handuk = [[-4.4, 34, '#f28aa8', .3], [-7, 34, '#5cb3e0', -.25], [.5, 40.2, '#f4b52f', .2]]; for (const [x, z, w, r] of T.handuk) { const o = box(1.15, .03, 2, w, x, .005, z, r); o.castShadow = false; for (const k of [-.65, 0, .65]) { const t = box(1.16, .032, .16, '#fff8e8', x + Math.sin(r) * k, .006, z + Math.cos(r) * k, r); t.castShadow = false; } }
  { const [x, z] = [1.2, 28.6]; for (const [a, b, h, r] of [[0, 0, .75, .34], [-.62, .2, .5, .25], [.6, .15, .55, .25], [.05, .62, .4, .22]]) { cyl(r * .85, r, h, '#e6c67e', x + a, 0, z + b, 9); kerucut(r * .9, .3, '#d9b364', x + a, h, z + b, 9); } box(.02, .5, .02, '#7d5233', x, 1, z); box(.26, .16, .02, '#d7322d', x + .13, 1.32, z); blok(x, z + .2, .9); }
  { const [x, z] = [-3.2, 29.2]; const o = add(new THREE.SphereGeometry(.36, 12, 9), L('#3f8f45'), x, .32, z); o.scale.x = 1.25; for (const s of [0, 1]) { const w = add(new THREE.CylinderGeometry(.34, .34, .1, 14, 1, false, 0, 3.1416), L('#e8485a'), x + .8 + s * .3, .1, z + .4 + s * .35); w.rotation.set(-1.2, s, 0); } blok(x, z, .45); }
  add(new THREE.TorusGeometry(.55, .2, 9, 20), L('#ff7fa8'), 6, .02, 36.6).rotation.x = 1.5708;
  sebar('panas', 50, (x, z, i) => { if (i % 3 === 0) { const o = bola(.1 + acak(i) * .05, ['#ffb7a0', '#fff3e0', '#f7d0da'][i % 3 + (i % 2)] || '#fff3e0', x, .03, z, .5); o.castShadow = false; } else if (i % 7 === 1) { const o = add(new THREE.CylinderGeometry(.2, .2, .05, 5), L('#f0703a'), x, .03, z); o.castShadow = false; } });

  /* ---- semi: kupu-kupu ---- */
  T.kupu = ['#f28aa8', '#5cb3e0', '#f7d04a', '#ffffff', '#c58ae0'].map((c, i) => { const G = new THREE.Group(), s = [-1, 1].map(k => { const o = new THREE.Mesh(new THREE.CircleGeometry(.13, 8).translate(.12, .02, 0), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })), p = new THREE.Group(); o.rotation.x = -1.5708; o.scale.x = 1; p.add(o); p.scale.x = k; G.add(p); return p; }); G.userData.hidup = true; S.add(G); return { g: G, s, x: 0, z: 0, f: i * 2.3 }; });
  for (const [x, z] of [[-20, 8.2], [-33.4, 1.6], [20, 6.8], [29, 12.6], [-8.6, 30], [9.6, 33]]) lampu(x, z);
  /* serpih cuaca, letupan, dan jejak kaki */
  const inst = (g, n, m) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.userData.hidup = true; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) o.setColorAt(i, c); S.add(o); return o; };
  T.cuaca = { o: inst(new THREE.PlaneGeometry(.13, .13), 240, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), p: Array.from({ length: 240 }, (_, i) => [acak(i) * 30, acak(i + 300) * 9, acak(i + 700) * 30, acak(i + 90) * 6.3]) };
  T.serpih = { o: inst(new THREE.PlaneGeometry(.15, .13), 170, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), p: Array.from({ length: 170 }, () => ({ u: 9 })), i: 0 };
  T.jejak = { o: inst(new THREE.CircleGeometry(.085, 7).rotateX(-Math.PI / 2), 220, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false })), p: Array.from({ length: 220 }, () => ({ u: 99 })), i: 0 };
}

const CUACA = { semi: ['#f9b9d0', '#ffd9e6', '#f49cbc'], gugur: ['#e88a2d', '#c8432a', '#f0c247'], dingin: ['#ffffff', '#f1f7ff', '#ffffff'], panas: null };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
Object.assign(MUSIM.semi, { langit: ['#ffffff', .62, '#fff0d4', .62], serpihan: .3 }); Object.assign(MUSIM.panas, { langit: ['#fff6e0', .62, '#fff0c8', .6] }); Object.assign(MUSIM.gugur, { langit: ['#ffe9cf', .62, '#ffd59a', .64], serpihan: .42 }); Object.assign(MUSIM.dingin, { langit: ['#dcebff', .68, '#e9f1ff', .5], serpihan: 1 });
const MusimHidup = {
  letus(x, y, z, W, n, v = 1) { const s = this.serpih; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = (.6 + Math.random()) * v; Object.assign(s.p[s.i], { u: 0, x, y, z, vx: Math.cos(a) * k, vy: (1.6 + Math.random() * 1.6) * v, vz: Math.sin(a) * k, r: Math.random() * 6 }); s.o.setColorAt(s.i, _c.set(W[i % W.length])); s.i = (s.i + 1) % s.p.length; } s.o.instanceColor.needsUpdate = true; },
  cuacaFrame(dt, t) {
    this.uT.value = t; const F = this.fokus, C = this.cuaca, L = Math.min(34, 16 * Math.max(1, this.jarak)); let ganti = false;
    C.p.forEach((q, i) => {
      q[1] -= dt * .9; if (q[1] < 0) { q[1] += 9; } const x = F.x - L / 2 + ((q[0] / 30 * L - F.x) % L + L) % L, z = F.z - L / 2 + ((q[2] / 30 * L - F.z) % L + L) % L, m = zona(x, z), W = CUACA[m], ada = W && (i % 100) / 100 < MUSIM[m].serpihan && daratan(x, z) < 1, g = m === 'dingin' ? .35 : .8;
      if (q[4] !== m) { q[4] = m; if (W) { C.o.setColorAt(i, _c.set(W[i % 3])); ganti = true; } } _m.compose(_p.set(x + Math.sin(t * g + q[3]) * g, q[1], z + Math.cos(t * g * .8 + q[3]) * g * .6), _q.setFromEuler(_e.set(t * g + q[3], q[3] * 2 + t * .4, q[3])), _s.setScalar(ada ? (m === 'dingin' ? .8 : 1.15) : 0)); C.o.setMatrixAt(i, _m);
    }); C.o.instanceMatrix.needsUpdate = true; if (ganti) C.o.instanceColor.needsUpdate = true;
    const s = this.serpih; s.p.forEach((q, i) => { if (q.u > 1.6) { if (q.m) return; q.m = 1; _m.makeScale(0, 0, 0); } else { q.m = 0; q.u += dt; q.vy -= dt * 4.2; q.x += q.vx * dt; q.z += q.vz * dt; q.y = Math.max(.03, q.y + q.vy * dt); _m.compose(_p.set(q.x, q.y, q.z), _q.setFromEuler(_e.set(q.r + q.u * 5, q.r, q.u * 3)), _s.setScalar(Math.min(1, (1.6 - q.u) * 2.5))); } s.o.setMatrixAt(i, _m); }); s.o.instanceMatrix.needsUpdate = true;
    const J = this.jejak; J.p.forEach((q, i) => { if (q.u > 14) { if (q.m) return; q.m = 1; _m.makeScale(0, 0, 0); } else { q.m = 0; q.u += dt; _m.compose(_p.set(q.x, .012, q.z), _q.identity(), _s.setScalar(Math.min(1, (14 - q.u) / 5))); } J.o.setMatrixAt(i, _m); }); J.o.instanceMatrix.needsUpdate = true;
    this.api.forEach((o, i) => { o.scale.set(1 + Math.sin(t * 9 + i) * .1, 1 + Math.sin(t * 13 + i * 2) * .2, 1 + Math.cos(t * 11 + i) * .1); o.rotation.y = t * (1 + i); });
    for (const k of this.kupu) { const a = t * .23 + k.f; k.x = Math.sin(a * 1.3 + k.f) * 9.5; k.z = 7 + Math.cos(a) * 9; const y = .95 + Math.sin(t * 1.7 + k.f) * .35; k.g.rotation.y = Math.atan2(k.x - k.g.position.x, k.z - k.g.position.z); k.g.position.set(k.x, y, k.z); const w = Math.sin(t * 16 + k.f) * .9; k.s[0].rotation.z = -w; k.s[1].rotation.z = w; }
    /* cahaya mengikuti musim di tengah layar */
    const [h1, h2, s1, s2] = MUSIM[zona(F.x, F.z)].langit, r = 1 - Math.exp(-dt * 1.6), g = this.gelap; C.o.material.color.set(g ? 0xc3d0ff : 0xffffff); s.o.material.color.set(g ? 0xc3d0ff : 0xffffff); this.hemi.color.lerp(_c.set(g ? 0x8ea6ff : h1), r); this.hemi.intensity += ((g ? h2 * .87 : h2) - this.hemi.intensity) * r; this.sun.color.lerp(_c.set(g ? 0x9db4ff : s1), r); this.sun.intensity += ((g ? .25 : s2) - this.sun.intensity) * r;
    /* tiga lampu nyata dipinjamkan ke tiang terdekat */
    const D = this.tiang.map(q => [q, Math.hypot(q[0] - F.x, q[2] - F.z)]).filter(q => g || q[0][3]).sort((a, b) => a[1] - b[1]); this.sorot.forEach((p, i) => { const q = D[i]?.[0]; if (q) { p.position.set(q[0], q[1], q[2]); p.intensity = q[3] ? (g ? .95 : .45) + Math.sin(t * 11) * .1 : 1.25; } else p.intensity = 0; });
  },
  /* sifat musim pada tiap hewan; dipakai tuan rumah maupun tamu room */
  sifat(A, dt, t) {
    const m = zona(A.x, A.z), p = A.pet, kc = p.S.id === 'kucing', dx = A.x - (A.lx ?? A.x), dz = A.z - (A.lz ?? A.z), v = Math.hypot(dx, dz) / Math.max(dt, .001); A.lx = A.x; A.lz = A.z; A.musim = m; const diTanah = A.naik < .1, basah = Math.hypot(A.x - LAGUNA[0], A.z - LAGUNA[1]) < LAGUNA[2] - .3;
    const hangat = Math.hypot(A.x - API[0], A.z - API[1]) < 3.4; A.salju = clamp((A.salju || 0) + (m === 'dingin' && !hangat ? dt / 22 : -dt / (hangat ? 4 : 7)), 0, 1); if (p.act === 'kibas' && A.salju > .3) { this.letus(A.x, .8, A.z, ['#ffffff', '#e8f2ff'], 14); A.salju = 0; } p.U.uSalju.value = A.salju;
    if ((m === 'dingin' || m === 'panas') && diTanah && !basah && v > .3 && !(Math.hypot(A.x - ES[0], A.z - ES[1]) < ES[2])) { A.jj = (A.jj || 0) + Math.hypot(dx, dz); if (A.jj > .3) { A.jj = 0; A.js = -(A.js || 1); const J = this.jejak, a = Math.atan2(dx, dz); Object.assign(J.p[J.i], { u: 0, x: A.x + Math.cos(a) * .13 * A.js, z: A.z - Math.sin(a) * .13 * A.js }); J.o.setColorAt(J.i, _c.set(m === 'dingin' ? '#9dbbd8' : '#c9a261')); J.o.instanceColor.needsUpdate = true; J.i = (J.i + 1) % J.p.length; } }
    const tb = TIMBUNAN.findIndex(q => Math.hypot(A.x - q[0], A.z - q[1]) < q[2] * .8); if (tb >= 0 && A.tb !== tb && v > .4) this.letus(A.x, .4, A.z, CUACA.gugur, 22, 1.2); A.tb = tb;
    if (basah && p.S.renang) { if (v > .3 && Math.random() < dt * 7) this.letus(A.x, .1, A.z, ['#ffffff', '#c9f1f5'], 2, .6); A.kuyup = 1; } else if (A.kuyup && p.act === 'kibas') { this.letus(A.x, .7, A.z, ['#ffffff', '#a9e4ee'], 18); A.kuyup = 0; }
    if (m === 'dingin' && Math.random() < dt * .3) this.letus(A.x + Math.sin(A.arah) * .6, .75, A.z + Math.cos(A.arah) * .6, ['#ffffff'], 1, .25);
    A.gigil = kc && m === 'dingin' && !hangat && p.d.fur < .4 && v < .2 ? Math.sin(t * 45) * .02 : 0;
  }
};
