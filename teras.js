/* Teras: dunia kecil tempat anjing dan kucing hidup sendiri. Tetangga di sini simulasi lokal, bukan pemain lain. */
const PIX = {
  hati: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], seru: ['..##..', '..##..', '..##..', '......', '..##..'], tidur: ['#####.', '...#..', '..#...', '.#....', '#####.'], nada: ['..####', '..#..#', '..#..#', '###.##', '###.##'],
};
const emoTex = {};
function emo(nama, warna) {
  const k = nama + warna; if (!emoTex[k]) { const p = PIX[nama], c = document.createElement('canvas'); c.width = 10; c.height = 9; const g = c.getContext('2d'); const cat = (dx, dy, f) => p.forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') { g.fillStyle = f; g.fillRect(x + 1 + dx, y + 1 + dy, 1, 1); } })); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) cat(a, b, '#2a1c22'); cat(0, 0, warna); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; emoTex[k] = t; }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex[k], depthTest: false, transparent: true })); s.userData = { umur: 0 }; return s;
}
/* tegel kunci dan rumput digambar per piksel */
function tegel(W = ['#f3e6c8', '#1d7f82', '#e9a92f', '#8e2f2c', '#c9b78f']) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const a = Math.abs(x - 15.5), b = Math.abs(y - 15.5), m = Math.max(a, b), n = Math.min(a, b), s = a + b, q = Math.hypot(15.5 - a, 15.5 - b); let f = W[0]; if (s < 15 && m - n > 1.5) f = W[1]; if (s < 6) f = W[2]; if (s < 2.5) f = W[3]; if (q < 9.5) f = W[3]; if (q < 7) f = W[2]; if (q < 4.4) f = W[1]; if (m > 15) f = W[4]; g.fillStyle = f; g.fillRect(x, y, 1, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; return t;
}
function rumput() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), w = ['#5fa644', '#6db24c', '#549a3e', '#79bd55']; g.fillStyle = w[0]; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1500; i++) { g.fillStyle = w[i % 4]; g.fillRect(Math.random() * 128 | 0, Math.random() * 128 | 0, 1 + (i % 2), 1 + (i % 3)); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.magFilter = THREE.NearestFilter; return t;
}
/* koi: badan putar halus dengan corak per titik, sirip tipis, dan liukan yang dihitung di shader */
const KOI = [['#fff6ea', '#e8451f', null], ['#fff6ea', '#e2391c', '#23202a'], ['#2a2730', '#e8541f', '#fff1e0'], ['#f6b62c', '#ffd873', null], ['#7f9fbe', '#f07a35', '#3c5877'], ['#fff9f0', '#f08a2c', null]];
function koi([dasar, corak, bercak], biji) {
  const G = new THREE.Group(), U = { uT: { value: biji }, uA: { value: 1 } }, kc = new THREE.Color(dasar), kr = new THREE.Color(corak), kb = bercak && new THREE.Color(bercak), putih = new THREE.Color('#fffaf2'), c = new THREE.Color();
  const bahanK = o => { const m = new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide }, o)); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat kk=clamp((.34-position.z)/.95,0.,1.);transformed.x+=sin(uT*7.+position.z*5.5)*.13*kk*kk*uA+sin(uT*7.+1.)*.012;'); }; m.customProgramCacheKey = () => 'koi'; return m; };
  const n = 44, m = 22, P = [], C = [], I = [], lebar = u => .135 * Math.pow(Math.sin(Math.PI * Math.pow(u, .62)), .72) * (1 - .25 * u) + .012 * (1 - u), tinggi = u => lebar(u) * (1.12 - .1 * u);
  for (let i = 0; i <= n; i++) { const u = i / n, z = .46 - u * .84; for (let j = 0; j < m; j++) {
    const a = j / m * 6.2832, x = Math.sin(a) * lebar(u), y = Math.cos(a) * tinggi(u); P.push(x, y, z); const q = noise3(x * 6 + biji * 3.1, y * 3 + 4, z * 5 + biji * 1.7), q2 = noise3(x * 11 + biji, y * 6 + 9, z * 9 + biji * 2.3), sisik = u > .22 && u < .93 ? .94 + .06 * Math.cos(u * 150 + (j % 2) * 3.14) : 1;
    c.copy(kc); if (q > .5 && y > -.03) c.copy(kr); if (kb && q2 > .66 && y > -.02) c.copy(kb); if (y < -tinggi(u) * .45) c.lerp(putih, .7); c.multiplyScalar(sisik); C.push(c.r, c.g, c.b);
    if (i < n) { const A = i * m + j, B = i * m + (j + 1) % m; I.push(A, A + m, B, B, A + m, B + m); } } }
  const geo = (P, C, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  G.add(new THREE.Mesh(geo(P, C, I), bahanK()));
  /* sirip: kipas lengkung bertulang; o = pangkal, e1 dan e2 = arah tepi, L = panjang */
  const FP = [], FC = [], FI = [], kipas = (o, a0, a1, L, tegak, miring = 0, cabang = 0) => { const N = 14, M = 5, b0 = FP.length / 3; for (let i = 0; i <= N; i++) for (let k = 0; k <= M; k++) { const f = i / N, a = mix(a0, a1, f), r = k / M * L * (.72 + .28 * Math.sin(f * Math.PI)) * (1 - cabang * Math.pow(Math.sin(f * Math.PI), 6)), X = Math.sin(a) * r, Z = -Math.cos(a) * r; tegak ? FP.push(o[0], o[1] + X, o[2] + Z) : FP.push(o[0] + X, o[1] + Math.abs(X) * miring - k / M * .015, o[2] + Z); c.copy(k < 2 ? kc : putih).multiplyScalar(i % 2 ? .86 : 1); if (k < 2) c.lerp(putih, .3); FC.push(c.r, c.g, c.b); if (i < N && k < M) { const A = b0 + i * (M + 1) + k; FI.push(A, A + 1, A + M + 1, A + 1, A + M + 2, A + M + 1); } } };
  kipas([0, 0, -.35], -1.0, 1.0, .3, false, .35, .45); kipas([0, 0, -.35], -.75, .85, .27, true, 0, .4); kipas([.09, -.04, .2], .75, 1.75, .21, false, -.25); kipas([-.09, -.04, .2], -1.75, -.75, .21, false, -.25); kipas([.05, -.06, -.12], .4, 1.2, .12, false, -.3); kipas([-.05, -.06, -.12], -1.2, -.4, .12, false, -.3); kipas([0, .1, .1], .15, 1.05, .22, true);
  G.add(new THREE.Mesh(geo(FP, FC, FI), bahanK({ transparent: true, opacity: .8 })));
  const hitam = new THREE.MeshLambertMaterial({ color: 0x15131a }), kumis = new THREE.MeshLambertMaterial({ color: 0xf0c9a4 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), hitam); e.position.set(s * .074, .035, .375); const k = new THREE.Mesh(new THREE.CylinderGeometry(.004, .003, .09, 5), kumis); k.position.set(s * .05, -.03, .45); k.rotation.set(1.2, 0, -s * .7); G.add(e, k); }
  return { g: G, U };
}
class Teras {
  constructor() {
    const S = this.scene = new THREE.Scene(); this.agen = []; this.emo = []; this.halang = []; this.laser = null; this.az = .5; this.jarak = 1; this.kelap = 0; this.C = [0, 6]; this.tiang = []; this.fr = new THREE.Frustum(); this.fokus = new THREE.Vector3(0, 0, .4); this.ikut = null;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a9a70, .7); this.sun = new THREE.DirectionalLight(0xfff0d4, .5); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1536, 1536); Object.assign(this.sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 }); this.sun.shadow.bias = -.002; this.sun.shadow.normalBias = .04; S.add(this.hemi, this.sun, this.sun.target);
    this.cam = new THREE.PerspectiveCamera(30, 1, .5, 260); this.bangun();
  }
  bangun() {
    const S = this.scene, L = (c, e) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, e)), add = (g, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; S.add(o); return o; };
    const box = (w, h, d, c, x, y, z, ry) => add(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? L(c) : c, x, y + h / 2, z, ry), cyl = (a, b, h, c, x, y, z, n = 10) => add(new THREE.CylinderGeometry(a, b, h, n), L(c), x, y + h / 2, z), blok = (x, z, r, f) => this.halang.push([x, z, r, f]);
    /* benda kecil yang banyak digambar sekali jalan */
    const banyak = (g, L2, bayang) => { const o = new THREE.InstancedMesh(g, L('#ffffff'), L2.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); L2.forEach(([x, y, z, w, sx = 1, sy = 1, ry = 0], i) => { m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, ry, 0)), new THREE.Vector3(sx, sy, sx)); o.setMatrixAt(i, m); o.setColorAt(i, c.set(w)); }); o.castShadow = !!bayang; o.receiveShadow = true; o.frustumCulled = false; S.add(o); };
    const [CX, CZ] = this.C, acak = n => frac(Math.sin(n * 91.7) * 4375.85);
    const tt = tegel(); tt.repeat.set(9, 5.2); this.lantai = add(new THREE.BoxGeometry(9, .12, 5.2), [0, 0, 1, 0, 0, 0].map(q => q ? L('#ffffff', { map: tt }) : L('#b59d70')), -.6, 0, -3.3);
    /* rumah */
    box(9, 3, .3, '#f6e7c6', -.6, 0, -6); box(9.02, .7, .34, '#1d7f82', -.6, 0, -5.99); box(1.3, 2.3, .16, '#8a4b2a', 1.7, .05, -5.82); box(1.05, 2.05, .1, '#a9643b', 1.7, .1, -5.74); add(new THREE.SphereGeometry(.06, 6, 5), L('#f0c040'), 2.08, 1.1, -5.66);
    this.kaca = L('#8fd0dc', { emissive: 0x000000 }); this.kaca.userData.hidup = true; box(2, 1.2, .12, '#8a4b2a', -2.6, 1.1, -5.82); box(.85, 1, .08, this.kaca, -3.08, 1.2, -5.74); box(.85, 1, .08, this.kaca, -2.12, 1.2, -5.74);
    const at = add(new THREE.BoxGeometry(9.8, .16, 2.2), L('#c4513a'), -.6, 3.25, -5.2); at.rotation.x = .28; for (let i = 0; i < 12; i++) { const o = add(new THREE.BoxGeometry(.1, .1, 2.2), L('#a53f2c'), -5.2 + i * .84, 3.36, -5.2); o.rotation.x = .28; }
    for (const x of [-4.8, 3.6]) { box(.2, 2.9, .2, '#f6e7c6', x, 0, -4.3); blok(x, -4.3, .3); }
    box(1.9, .1, .6, '#a9643b', -3, .42, -5.1); for (const x of [-3.8, -2.2]) box(.1, .42, .5, '#8a4b2a', x, 0, -5.1); blok(-3, -5.1, 1);
    const kd = '#c99b63'; this.kardus = [-.4, -4.6]; for (const [w, d, x, z] of [[1.3, .06, 0, .5], [1.3, .06, 0, -.5], [.06, 1, .62, 0], [.06, 1, -.62, 0]]) box(w, .5, d, kd, this.kardus[0] + x, .06, this.kardus[1] + z); { const f = box(1.25, .04, .36, '#d8ad76', this.kardus[0], .5, this.kardus[1] + .7); f.rotation.x = .5; }
    this.halang.push([...this.kardus, .6, 1]);
    for (const [x, c] of [[2.4, '#d7322d'], [3, '#2c6fbb']]) { cyl(.24, .3, .16, c, x, .06, -1.35); cyl(.2, .2, .02, c === '#d7322d' ? '#8a5a35' : '#9adcf0', x, .21, -1.35); blok(x, -1.35, .35); }
    const daun = ['#2f8a4c', '#3c9d55', '#4cae5c']; const pot = (x, z, s) => { cyl(.3 * s, .22 * s, .42 * s, '#c4513a', x, .02, z); for (let i = 0; i < 7; i++) { const o = add(new THREE.ConeGeometry(.12 * s, .95 * s, 4), L(daun[i % 3]), x + Math.cos(i * .9) * .16 * s, .8 * s, z + Math.sin(i * .9) * .16 * s); o.rotation.set(Math.sin(i * .9) * .45, 0, -Math.cos(i * .9) * .45); } blok(x, z, .4 * s); };
    pot(3.2, -5.2, 1.25); pot(-4.5, -5.2, 1); pot(-5.7, -2.2, 1.15); pot(4.6, -2.6, .9);
    const pohon = (x, z, s, w = daun) => { cyl(.17 * s, .26 * s, 1.7 * s, '#7d5233', x, 0, z, 7); [[0, 2.2, 0, 1], [.6, 1.9, .3, .7], [-.55, 1.95, -.2, .72], [.1, 2.8, .1, .66]].forEach(([a, b, c, r], i) => add(new THREE.IcosahedronGeometry(r * s, 1), L(w[i % 3]), x + a * s, b * s, z + c * s)); blok(x, z, .5 * s); };
    pohon(-8.6, -1.8, 1.2); pohon(8, -2.4, 1.4, ['#f6b3cc', '#fbd0df', '#f09ebd']); pohon(10.6, 12.4, 1.3, ['#fbd0df', '#f6b3cc', '#ffe3ec']); pohon(-10.8, 12.6, 1.35, ['#f09ebd', '#f6b3cc', '#fbd0df']); pohon(8.6, 16.4, 1.1);
    /* kolam ikan */
    this.kolam = [-7.4, 8.6, 2.7]; { const [x, z, r] = this.kolam; const a = add(new THREE.CylinderGeometry(r, r, .06, 48), L('#2f8fa8'), x, .01, z); a.castShadow = false; const d = add(new THREE.CylinderGeometry(r * .62, r * .62, .02, 56), L('#1f6f8d'), x + .2, .045, z); d.castShadow = false; banyak(new THREE.DodecahedronGeometry(.38, 0), Array.from({ length: 26 }, (_, i) => { const q = i / 26 * 6.283; return [x + Math.cos(q) * (r + .1), .08, z + Math.sin(q) * (r + .12), ['#a7a79f', '#8f918c', '#bdbab0'][i % 3], .8 + acak(i) * .5, .8, i]; }), true); blok(x, z, r); for (const [a, b, s] of [[-1.3, .8, .42], [-.7, 1.5, .3], [1.4, -.9, .38]]) { cyl(s, s, .02, '#58b05c', x + a, .31, z + b, 18); } add(new THREE.SphereGeometry(.13, 7, 6), L('#ef8fb0'), x - 1.3, .4, z + .8);
      this.ikan = KOI.map((k, i) => { const f = koi(k, i * 1.9 + 1), q = i * 1.05; f.g.scale.setScalar(.95 + (i % 3) * .16); S.add(f.g); return Object.assign(f, { x: x + Math.cos(q) * 1.3, z: z + Math.sin(q) * 1.3, a: q, v: .4, w: i }); });
      const air = add(new THREE.CylinderGeometry(r, r, .01, 30), new THREE.MeshLambertMaterial({ color: '#7fd6e4', transparent: true, opacity: .15, depthWrite: false }), x, .3, z); air.castShadow = air.receiveShadow = false; air.renderOrder = 2;
      this.riak = [0, 1, 2, 3].map(() => { const o = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 26), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.visible = false; o.renderOrder = 3; S.add(o); return { o, u: 9 }; }); }
    /* jalur lompat: tiga palang lalu terowongan */
    [10.8, 8.6, 6.4].forEach((z, i) => { for (const s of [-.85, .85]) box(.12, .75, .12, '#fff8e8', 5.6 + s, 0, z); for (let k = 0; k < 6; k++) box(.29, .09, .09, k % 2 ? '#fff8e8' : ['#d7322d', '#2c6fbb', '#e9a92f'][i], 5.6 - .72 + k * .29, .3, z); blok(5.6, z, .55, 2); });
    for (let i = 0; i < 6; i++) { const o = add(new THREE.CylinderGeometry(1, 1, .52, 14, 1, true, -1.75, 3.5), L(i % 2 ? '#f4b52f' : '#1d7f82', { side: THREE.DoubleSide }), 9, .12, 6.2 + i * .52); o.rotation.set(Math.PI / 2, 0, 0); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.z = 1; }
    for (const z of [6.4, 7.5, 8.6]) blok(9, z, .75, 2); this.jalur = [[5.6, 12.6], [5.6, 10.8, 1], [5.6, 8.6, 1], [5.6, 6.4, 1], [6.9, 4.4], [9, 4.6], [9, 10.2], [8, 12.4]];
    /* bak pasir */
    this.pasir = [.6, 14.6, 2.2]; { const [x, z, r] = this.pasir, o = add(new THREE.CylinderGeometry(r, r, .08, 8), L('#ecd59c'), x, .02, z, .39); o.castShadow = false; for (let i = 0; i < 8; i++) { const a = i * .7854, b = box(1.84, .22, .2, '#a9643b', x + Math.sin(a) * r * .94, 0, z + Math.cos(a) * r * .94); b.rotation.y = a; } add(new THREE.ConeGeometry(.42, .5, 7), L('#dfc382'), x + 1, .28, z - .8); cyl(.2, .15, .32, '#d7322d', x - 1.1, .06, z - .7, 8); }
    /* menara kucing dan garukan */
    { const [x, z] = [-10.4, 2.6]; cyl(.95, .95, .12, '#8a4b2a', x, 0, z, 12); for (const [a, b, h] of [[-.45, 0, 2.05], [.5, .25, 1.1]]) cyl(.13, .13, h, '#d9c08c', x + a, .1, z + b); cyl(.62, .62, .12, '#1d7f82', x + .5, 1.15, z + .25, 12); cyl(.68, .68, .12, '#c4402f', x - .45, 2.1, z, 12); add(new THREE.SphereGeometry(.13, 7, 6), L('#e9a92f'), x + 1.02, .8, z + .3); blok(x, z, 1); }
    cyl(.42, .42, .1, '#8a4b2a', -4.4, .06, -1.6); cyl(.13, .13, 1.2, '#d9c08c', -4.4, .1, -1.6); add(new THREE.SphereGeometry(.24, 8, 6), L('#e9a92f'), -4.4, 1.4, -1.6); blok(-4.4, -1.6, .55);
    /* tempat bertengger: titik ancang-ancang di tanah, lalu lompat ke atas */
    this.tengger = [{ x: -3, y: .52, z: -5.05, kx: -3, kz: -3.4, semua: 1 }, { x: -9.9, y: 1.27, z: 2.85, kx: -8.6, kz: 3.6 }, { x: -10.85, y: 2.22, z: 2.6, kx: -9.8, kz: 4.4 }, { x: -1.9, y: 3.4, z: -5.2, kx: -5.9, kz: -3.6 }, { x: 1.2, y: 3.4, z: -5.2, kx: 4.9, kz: -3.9 }];
    /* jalan setapak, pagar, bunga, semak */
    const batu = [], jejak = (P) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], n = Math.round(Math.hypot(c - a, d - b) / .85); for (let k = 0; k < n; k++) batu.push([mix(a, c, k / n) + (acak(batu.length) - .5) * .2, .012, mix(b, d, k / n), ['#c9c3b2', '#b7b2a4', '#d6d0be'][batu.length % 3], .3 + acak(batu.length + 9) * .1, 1, batu.length]); } }; jejak([[0, 0], [.4, 4], [.3, 11.2], [-2.9, 14.4], [-1.4, 21.5]]); jejak([[.3, 4.4], [-8, 4.7], [-15, 4.6]]); jejak([[.3, 4.6], [6.6, 4], [15, 4.6]]); banyak(new THREE.CylinderGeometry(1, 1.05, .05, 7), batu);
    banyak(new THREE.CylinderGeometry(.075, .075, .9, 6), Array.from({ length: 170 }, (_, i) => { const a = i / 170 * 6.283; return [CX + Math.cos(a) * 13.2, .45, CZ + Math.sin(a) * 13.2, i % 2 ? '#d8b65a' : '#c7a44b', 1, 1 + (i % 3) * .07]; }).filter(q => daratan(q[0], q[2]) > -1.25), true);
    const bunga = [], semak = []; for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 90) * 12.4, x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r; if (z < .2 && Math.abs(x + .6) < 5.4 || this.nabrak(x, z) || Math.hypot(x - .6, z - 14.6) < 2.7 || Math.abs(x) < 1 && z < 13) continue; const w = ['#f7d04a', '#f4f0e6', '#e2574c', '#d58ad0'][i % 4]; for (let k = 0; k < 3; k++) bunga.push([x + (k - 1) * .2, .14 + (k % 2) * .06, z + (k % 2) * .16, w]); if (i % 3 === 0 && !this.nabrak(x + .8, z + .45)) for (let k = 0; k < 3; k++) semak.push([x + .7 + k * .1, .12, z + .4 + (k % 2) * .1, daun[k], .8, .8 + acak(i + k) * .6, k]); }
    banyak(new THREE.BoxGeometry(.1, .1, .1), bunga); banyak(new THREE.ConeGeometry(.06, .3, 4), semak);
    this.lampu = []; const lampu = (x, z) => { cyl(.05, .07, 1.9, '#2b4a4d', x, 0, z, 6); const m = L('#fff3c4', { emissive: 0x000000 }), b = add(new THREE.BoxGeometry(.3, .34, .3), m, x, 2.05, z); b.userData.hidup = true; b.castShadow = false; box(.42, .08, .42, '#2b4a4d', x, 2.24, z); this.lampu.push(m); this.tiang.push([x, 1.9, z]); blok(x, z, .3); }; for (const [x, z] of [[4.4, 1.6], [-4.6, 4.9], [3.6, 16.4], [11, 9.6]]) lampu(x, z);
    this.sorot = [0, 1, 2].map(() => { const p = new THREE.PointLight(0xffc56b, 0, 8, 1.3); S.add(p); return p; }); this.halang.push([LAGUNA[0], LAGUNA[1], LAGUNA[2] - .5, 3]); for (const p of this.tengger) p.m = 'semi';
    bangunMusim(this, { add, box, cyl, blok, banyak, acak, L, lampu }); this.tiang.push([...this.apiLampu, 1]);
    this.titik = add(new THREE.SphereGeometry(.11, 7, 6), new THREE.MeshBasicMaterial({ color: 0xff2430 }), 0, .1, 0); this.titik.castShadow = false; this.titik.visible = false;
    { const g = new THREE.SphereGeometry(.27, 12, 9), c = [], p = g.attributes.position; for (let i = 0; i < p.count; i++) { const w = new THREE.Color(Math.floor((Math.atan2(p.getZ(i), p.getX(i)) + 3.15) / 1.05) % 2 ? '#fff8e8' : '#e2422f'); c.push(w.r, w.g, w.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); this.bola = { m: add(g, L('#ffffff', { vertexColors: true }), 2.4, .27, 3), x: 2.4, z: 3, vx: 0, vz: 0, cd: 0 }; }
    this.titik.userData.hidup = this.bola.m.userData.hidup = true; for (const q of this.riak) q.o.userData.hidup = true; for (const o of S.children) if (o.material?.userData?.hidup) o.userData.hidup = true;
    gabung(S); for (const o of S.children) if (o.isMesh && !o.userData.hidup) { o.updateMatrix(); o.matrixAutoUpdate = false; }
  }
  malam(m) { this.gelap = m; this.kaca.emissive.set(m ? 0xe0a030 : 0); for (const a of this.lampu) a.emissive.set(m ? 0xffc050 : 0); }
  titikBebas(dekat, m) { let x, z, n = 0; const Z = dekat ? null : MUSIM[m || acakDari(URUT)]; do { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (dekat ? 5.5 : Z.r - 1.5); x = (dekat ? dekat.x : Z.c[0]) + Math.cos(a) * r; z = (dekat ? dekat.z : Z.c[1]) + Math.sin(a) * r; } while ((this.nabrak(x, z) || Math.hypot(x - LAGUNA[0], z - LAGUNA[1]) < LAGUNA[2] + .4) && n++ < 60); return [x, z]; }
  tambah(pet, nama, milik) {
    let [x, z] = this.titikBebas(this.agen.length < 7 ? { x: 0, z: 2 } : null); if (milik) { x = .6; z = 1.4; }
    const A = { pet, nama, milik, x, z, arah: Math.random() * 6, mau: 'diam', sisa: 1 + Math.random() * 3, cd: 6, naik: 0, macet: 0 }; pet.root.scale.setScalar(.62); this.scene.add(pet.root); this.agen.push(A); return A;
  }
  buangMilik() { this.agen = this.agen.filter(a => { if (a.milik) { this.scene.remove(a.pet.root); a.pet.root.scale.setScalar(1); if (this.ikut === a) this.ikut = null; } return !a.milik; }); }
  rumahKah(x, z, p = 0) { return x > -5.4 - p && x < 4.2 + p && z > -6.5 - p && z < -5 + p; }
  nabrak(x, z) { return daratan(x, z) > -1.5 || this.rumahKah(x, z, .2) || z < -6 && Math.abs(x) < 8 || this.halang.some(h => h[3] !== 3 && Math.hypot(x - h[0], z - h[1]) < h[2] + .4); }
  sibuk(A) { return A.kejar || A.dus || A.tengger || A.pindah || A.rute || A.buru || A.via?.length; }
  bersih(A) { A.dus = false; A.zz = 0; A.rute = A.lihat = A.incarT = A.buru = A.via = null; A.tiba = null; A.lama = A.hop = 0; A.macet = 0; }
  /* lintas musim lewat gerbang, supaya tidak ada yang memotong laut */
  tuju(A, x, z, lari, lalu) {
    const a = zona(A.x, A.z), b = zona(x, z), V = []; if (a !== b) { if (a !== 'semi') V.push(GERBANG[a]); if (b !== 'semi') V.push(GERBANG[b]); lari = true; } V.push([x, z]); let q = 0, px = A.x, pz = A.z; for (const v of V) { q += Math.hypot(v[0] - px, v[1] - pz); [px, pz] = v; }
    A.mau = lari ? 'lari' : 'jalan'; [A.tx, A.tz] = V.shift(); A.via = V; A.sisa = Math.max(9, q / (lari ? 2.7 : .72) * 1.4); A.lalu = lalu || 'diam';
  }
  pikir(A) {
    this.bersih(A); const kc = A.pet.S.id === 'kucing', r = Math.random(), m = zona(A.x, A.z), [x, z] = this.titikBebas(Math.random() < .6 ? A : null, m), jauh = Math.hypot(x - A.x, z - A.z) > 5, d = a => a[Math.random() * a.length | 0];
    const santai = (q, a, b) => { A.mau = q; A.sisa = a + Math.random() * b; }, ke = (a, b, lari, lalu, lihat, lama) => { this.tuju(A, a, b, lari, lalu); A.lihat = lihat || null; A.lama = lama || 0; }, keliling = (c, R, lari, lalu, lama) => { const q = Math.atan2(A.z - c[1], A.x - c[0]) + (Math.random() - .5) * 1.6; ke(c[0] + Math.cos(q) * R, c[1] + Math.sin(q) * R, lari, lalu, c, lama); };
    const naik = () => { const p = this.tengger.filter(p => p.m === m && (kc || p.semua) && !this.agen.some(b => b.tengger === p || b.incarT === p)); if (!p.length) return this.tuju(A, x, z); const q = d(p); this.tuju(A, q.kx, q.kz, Math.random() < .5); A.incarT = q; };
    if (Math.random() < .16) { const [a, b] = this.titikBebas(null, d(URUT.filter(q => q !== m))); return this.tuju(A, a, b, true); }
    if (A.pet.S.pikir) return A.pet.S.pikir(A, this, { r, m, x, z, jauh, d, santai, ke, keliling, naik });
    if (m === 'dingin') {
      const es = () => { const q = Math.random() * 6.283, R = ES[2] * .7; ke(ES[0] + Math.cos(q) * R, ES[1] + Math.sin(q) * R, true, 'duduk'); };
      if (r < (kc ? .42 : .16)) keliling(API, 2.2, kc, kc ? d(['roti', 'uleni', 'duduk']) : d(['tidur', 'duduk']), 1); else if (r < .56) es(); else if (r < .66) naik(); else if (kc) r < .8 ? santai('duduk', 2, 2) : this.tuju(A, x, z, jauh); else r < .8 ? santai('main', 2, 2) : r < .88 ? santai('kibas', 1, .4) : this.tuju(A, x, z, true); return;
    }
    if (m === 'gugur') { if (r < .42) { const q = d(TIMBUNAN); ke(q[0], q[1], true, kc ? 'uleni' : 'main'); A.hop = 1; } else if (r < .56) naik(); else if (r < .68) santai(kc ? 'roti' : 'tidur', 5, 7); else if (r < .78) santai('duduk', 3, 4); else this.tuju(A, x, z, jauh); return; }
    if (m === 'panas') {
      if (r < .3) { const q = this.handuk.filter(h => !this.agen.some(b => b !== A && Math.hypot(b.x - h[0], b.z - h[1]) < 1)); if (q.length) { const h = d(q); ke(h[0], h[1], false, kc ? 'roti' : 'tidur', null, 1); return; } }
      if (r < .62) { if (kc) return keliling(LAGUNA, LAGUNA[2] + .75, false, 'incar'); const P = [0, 1, 2].map(() => { const q = Math.random() * 6.283, R = Math.random() * 2.8; return [LAGUNA[0] + Math.cos(q) * R, LAGUNA[1] + Math.sin(q) * R]; }); ke(...P[0], true, 'kibas'); A.via.push(P[1], P[2], [LAGUNA[0] - 5.9, LAGUNA[1] - 2 + Math.random() * 3]); A.sisa = 30; return; }
      if (r < .8) return santai(kc ? 'roti' : 'tidur', 6, 8); return r < .88 ? santai('ngulet', 3.4, .4) : this.tuju(A, x, z);
    }
    const buru = (o, a) => { A.buru = o; A.mau = 'lari'; A.sisa = a; }, bolaSini = zona(this.bola.x, this.bola.z) === 'semi';
    const jalur = () => { if (this.agen.some(b => b.rute && b.rute.length > 5)) return this.tuju(A, x, z, true); this.tuju(A, ...this.jalur[0], true); A.rute = this.jalur.slice(1); }, gali = () => { const [a, b, c] = this.pasir, q = Math.random() * 6; this.tuju(A, a + Math.cos(q) * c * .5, b + Math.sin(q) * c * .5, true, kc ? 'uleni' : 'main'); };
    if (kc) { if (r < .2) this.tuju(A, x, z, jauh); else if (r < .29 && !this.agen.some(b => b !== A && b.dus)) { this.tuju(A, ...this.kardus, true, 'roti'); A.dus = true; } else if (r < .47) naik(); else if (r < .56) keliling(this.kolam, this.kolam[2] + .75, true, 'incar'); else if (r < .6) jalur(); else if (r < .64) gali(); else if (r < .74) buru(d(this.kupu), 6); else if (r < .84) santai('roti', 7, 9); else if (r < .9) santai('duduk', 4, 5); else if (r < .96 || !bolaSini) santai('ngulet', 3.6, .4); else buru(this.bola, 4); }
    else { if (r < .24) this.tuju(A, x, z, jauh); else if (r < .47 && bolaSini) buru(this.bola, 8 + Math.random() * 5); else if (r < .62) jalur(); else if (r < .71) gali(); else if (r < .77) keliling(this.kolam, this.kolam[2] + .75, true, 'main'); else if (r < .81) naik(); else if (r < .89) santai('duduk', 3, 4); else if (r < .94) santai('tidur', 6, 8); else santai('kibas', 1, .4); }
  }
  /* room: ringkasan keadaan untuk dikirim, dan sebaliknya */
  ringkas() { const r = v => Math.round(v * 100); return { a: this.agen.filter(A => A.w?.id).map(A => [A.w.id, r(A.x), r(A.z), r(Math.atan2(Math.sin(A.arah), Math.cos(A.arah))), MAU.indexOf(A.mau), r(A.naik + (A.lp || 0))]), b: [r(this.bola.x), r(this.bola.z)], l: this.laser ? [r(this.laser.x), r(this.laser.z)] : 0 }; }
  terapkan(s) {
    if (!s || !Array.isArray(s.a)) return; const ok = v => Array.isArray(v) && v.every(q => typeof q === 'number' && Math.abs(q) < 9000), P = new Map(this.agen.map(A => [A.w?.id, A]));
    for (const e of s.a.slice(0, 40)) { const A = P.get(e?.[0]), v = Array.isArray(e) && e.slice(1); if (A && ok(v) && v.length === 5) A.net = { x: v[0] / 100, z: v[1] / 100, arah: v[2] / 100, mau: MAU[v[3]] || 'diam', y: v[4] / 100 }; }
    if (ok(s.b) && s.b.length === 2) this.bolaNet = [s.b[0] / 100, s.b[1] / 100]; this.laser = ok(s.l) && s.l.length === 2 ? { x: s.l[0] / 100, z: s.l[1] / 100, sisa: .6 } : null;
  }
  ambilAlih() { for (const A of this.agen) { this.bersih(A); A.kejar = 0; A.pindah = A.tengger = A.net = null; A.mau = 'diam'; A.sisa = Math.random() * 2; A.naik = clamp(A.naik, 0, .06); } this.bolaNet = null; }
  frameTamu(dt, t) {
    const k = 1 - Math.exp(-dt * 9), B = this.bola, n = this.bolaNet; if (n) { const x = B.x + (n[0] - B.x) * k, z = B.z + (n[1] - B.z) * k; B.m.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), (z - B.z) / .27); B.m.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -(x - B.x) / .27); B.x = x; B.z = z; B.m.position.set(x, .27 + this.dasar(x, z), z); }
    for (const A of this.agen) {
      const p = A.pet, q = A.net; if (q) { if (Math.hypot(q.x - A.x, q.z - A.z) > 4) { A.x = q.x; A.z = q.z; A.naik = q.y; } A.x += (q.x - A.x) * k; A.z += (q.z - A.z) * k; A.naik += (q.y - A.naik) * k * 1.3; A.arah += Math.atan2(Math.sin(q.arah - A.arah), Math.cos(q.arah - A.arah)) * k; A.mau = q.mau; }
      A.lp = 0; this.tampil(A, dt); this.sifat(A, dt, t); if ((A.mau === 'roti' || A.mau === 'tidur') && Math.random() < dt * .16) this.emosi(A, 'tidur', '#ffffff', 1, true);
    }
  }
  emosi(A, nama, warna, n = 1, diam) { if (!diam && nama !== 'tidur') this.padaEmo?.(A, nama, warna, n); for (let i = 0; i < n; i++) { const s = emo(nama, warna); s.scale.set(.55, .5, 1); s.position.set(A.x + (Math.random() - .5) * .6, 1.25 + A.naik + Math.random() * .3, A.z); s.userData.umur = -i * .12; this.scene.add(s); this.emo.push(s); } }
  lompatKe(A, x, z, y, lalu) { A.pindah = { a: [A.x, A.z, A.naik], b: [x, z, y], t: 0, d: .42 + Math.abs(y - A.naik) * .13, lalu }; A.hadap = Math.atan2(x - A.x, z - A.z); A.mau = 'lari'; }
  /* liang kelinci: masuk di satu musim, keluar di musim lain */
  lewatLiang(A) {
    const L = this.liang, m = zona(A.x, A.z), a = L.find(l => zona(l[0], l[1]) === m); if (!a) return; const b = acakDari(L.filter(l => l !== a)); this.tuju(A, a[0], a[1] + 1, true);
    A.tiba = () => { this.letus(a[0], .1, a[1], ['#8a5f3c', '#6e4a2e'], 9, .7); this.lompatKe(A, a[0], a[1], -1.6, () => { A.pindah = { a: [a[0], a[1], -1.6], b: [a[0], a[1], -1.6], t: 0, d: 1.8, lalu: () => { A.x = A.lx = b[0]; A.z = A.lz = b[1]; this.letus(b[0], .1, b[1], ['#8a5f3c', '#6e4a2e'], 9, .7); this.lompatKe(A, b[0], b[1] + 1.1, 0, () => { A.mau = 'tegak'; A.sisa = 2.4; }); } }; }); };
  }
  tendang(dx, dz, v) { const b = this.bola, d = Math.hypot(dx, dz) || 1; b.vx = dx / d * v; b.vz = dz / d * v; b.cd = .35; }
  bolaFrame(dt) {
    const b = this.bola; b.cd -= dt; const k = Math.exp(-dt * .75); b.vx *= k; b.vz *= k; if (Math.hypot(b.vx, b.vz) < .06) b.vx = b.vz = 0; let x = b.x + b.vx * dt, z = b.z + b.vz * dt; const pantul = (nx, nz) => { const q = b.vx * nx + b.vz * nz; if (q < 0) { b.vx -= 1.7 * q * nx; b.vz -= 1.7 * q * nz; } };
    for (const h of this.halang) { if (h[3] === 3) continue; const dx = x - h[0], dz = z - h[1], q = Math.hypot(dx, dz) || .01, R = h[2] + .27; if (q < R) { x = h[0] + dx / q * R; z = h[1] + dz / q * R; pantul(dx / q, dz / q); } }
    { const p = { x, z }, n = keDarat(p, -.8); if (n) { x = p.x; z = p.z; pantul(-n[0], -n[1]); } } if (this.rumahKah(x, z, .27)) { z = -4.72; pantul(0, 1); }
    b.m.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), (z - b.z) / .27); b.m.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -(x - b.x) / .27); b.x = x; b.z = z; b.m.position.set(x, .27 + this.dasar(x, z), z);
  }
  riakDi(x, z) { const q = this.riak.reduce((a, b) => a.u > b.u ? a : b); q.u = 0; q.o.position.set(x, .32, z); }
  ikanFrame(dt, t) {
    const [cx, cz, r] = this.kolam, F = this.pakan; if (F && (F.sisa -= dt) <= 0) this.pakan = null;
    for (const f of this.ikan) {
      let mau = f.a + Math.sin(t * .5 + f.w * 2.1) * .9 * dt * 4, cepat = .34 + .14 * Math.sin(t * .31 + f.w * 1.7); const dx = f.x - cx, dz = f.z - cz, D = Math.hypot(dx, dz);
      if (F) { mau = Math.atan2(F.x - f.x, F.z - f.z); const j = Math.hypot(F.x - f.x, F.z - f.z); cepat = j > .5 ? 1.25 : .16; if (j < .5 && Math.random() < dt * 1.2) this.riakDi(f.x, f.z); }
      for (const o of this.ikan) if (o !== f) { const x = f.x - o.x, z = f.z - o.z, j = Math.hypot(x, z) || .01; if (j < .6) { f.x += x / j * dt * .35; f.z += z / j * dt * .35; } }
      if (D > r - .95 && !F) mau = Math.atan2(-dx, -dz) + (Math.sin(f.a - Math.atan2(-dx, -dz)) > 0 ? .7 : -.7);
      const s = Math.atan2(Math.sin(mau - f.a), Math.cos(mau - f.a)); f.a += s * Math.min(1, dt * 1.9); f.v += (cepat - f.v) * Math.min(1, dt * 2.5); f.x += Math.sin(f.a) * f.v * dt; f.z += Math.cos(f.a) * f.v * dt;
      const x = f.x - cx, z = f.z - cz, q = Math.hypot(x, z); if (q > r - .55) { f.x = cx + x / q * (r - .55); f.z = cz + z / q * (r - .55); }
      f.U.uT.value += dt * (.45 + f.v * 1.5); f.U.uA.value = .65 + f.v * .5; f.g.position.set(f.x, .14 + Math.sin(t * .8 + f.w) * .025, f.z); f.g.rotation.set(0, f.a, -s * .25);
    }
    if (Math.random() < dt * .25) { const f = acakDari(this.ikan); this.riakDi(f.x, f.z); }
    for (const q of this.riak) { q.u += dt; q.o.visible = q.u < 1.4; q.o.scale.setScalar(.1 + q.u * .42); q.o.material.opacity = Math.max(0, .6 - q.u * .43); }
  }
  dasar(x, z, renang) { return Math.abs(x + .6) < 4.5 && z < -.7 && z > -5.9 ? .06 : renang && Math.hypot(x - LAGUNA[0], z - LAGUNA[1]) < LAGUNA[2] - .4 ? -.4 : 0; }
  /* gambar dan hitung pose hanya untuk yang masuk layar; bulu jauh ditipiskan */
  tampil(A, dt) {
    const p = A.pet; p.root.position.set(A.x, A.naik + (A.lp || 0), A.z); p.root.rotation.set(0, A.arah, A.gigil || 0); p.act = A.mau; _s3.center.set(A.x, A.naik + .6, A.z); const v = this.fr.intersectsSphere(_s3); p.root.visible = v; if (!v) { p.t += dt; return; }
    const D = _s3.center.distanceTo(this.cam.position); p.lod(D < 13 ? 0 : D < 30 ? 1 : 2); p.pose(dt);
  }
  frame(dt, t) {
    if (this.laser) { this.laser.sisa -= dt; const l = this.laser; this.titik.visible = l.sisa > 0; this.titik.position.set(l.x + Math.sin(t * 5) * .1 + Math.sin(t * 13) * .04, .16, l.z + Math.cos(t * 6.3) * .1); if (l.sisa <= 0) this.laser = null; }
    this.ikanFrame(dt, t);
    if (this.pasif) this.frameTamu(dt, t); else {
    this.bolaFrame(dt); this.kelap -= dt; if (this.kelap < 0) { this.kelap = .4; this.temu(); }
    const lepas = A => !A.dus && !A.tengger && !A.pindah;
    for (let i = 0; i < this.agen.length; i++) for (let j = i + 1; j < this.agen.length; j++) { const A = this.agen[i], B = this.agen[j], x = A.x - B.x, z = A.z - B.z, D = Math.hypot(x, z) || .01; if (D < 1.05 && lepas(A) && lepas(B)) { const k = (1.05 - D) / D * Math.min(1, dt * 4) * .5; A.x += x * k; A.z += z * k; B.x -= x * k; B.z -= z * k; } }
    for (const A of this.agen) {
      const p = A.pet; A.sisa -= dt; A.cd -= dt; const kc = p.S.id === 'kucing', B = this.bola;
      if (this.laser && p.S.abaiLaser && !this.sibuk(A) && A.cd < 4 && Math.hypot(A.x - this.laser.x, A.z - this.laser.z) < 6) { this.bersih(A); A.mau = 'tegak'; A.sisa = 2.6; A.cd = 9; A.hadap = Math.atan2(this.laser.x - A.x, this.laser.z - A.z); this.emosi(A, 'seru', '#ffd23f'); }
      if (this.laser && !p.S.abaiLaser && !A.kejar && !A.tengger && !A.pindah && !A.rute && A.cd < 4 && (kc || A.milik || A.nama.length % 2) && Math.hypot(A.x - this.laser.x, A.z - this.laser.z) < 9) { this.bersih(A); A.kejar = 1; A.mau = kc ? 'incar' : 'duduk'; A.sisa = .5 + Math.random() * .7; this.emosi(A, 'seru', '#ffd23f'); }
      if (A.pindah) { /* melompat ke atau dari tempat bertengger */
        const q = A.pindah; q.t += dt / q.d; const u = Math.min(1, q.t), s = u * u * (3 - 2 * u); A.x = mix(q.a[0], q.b[0], s); A.z = mix(q.a[1], q.b[1], s); A.naik = mix(q.a[2], q.b[2], Math.sin(u * Math.PI / 2)) + Math.sin(u * Math.PI) * .45; if (u >= 1) { A.pindah = null; A.naik = q.b[2]; q.lalu(); }
      } else if (A.kejar) {
        if (!this.laser) { A.kejar = 0; A.mau = 'duduk'; A.sisa = 2; A.cd = 5; } else { const D = Math.hypot(A.x - this.laser.x, A.z - this.laser.z); A.hadap = Math.atan2(this.laser.x - A.x, this.laser.z - A.z);
          if (A.sisa <= 0 && A.mau !== 'lari') { A.mau = 'lari'; A.sisa = 9; } if (A.mau === 'lari') { A.tx = this.laser.x; A.tz = this.laser.z; A.lalu = kc ? 'incar' : 'main'; if (D < 1.2) { if (kc) A.lompat = .45; A.mau = A.lalu; A.sisa = 1 + Math.random(); const s = Math.random() * 6; if (!this.laser.lari) { this.laser.lari = 1; const nx = this.laser.x + Math.cos(s) * 2.4, nz = this.laser.z + Math.sin(s) * 2.4; if (!this.nabrak(nx, nz)) { this.laser.x = nx; this.laser.z = nz; } setTimeout(() => { if (this.laser) this.laser.lari = 0; }, 900); } } } }
      } else if (A.buru) { A.mau = 'lari'; if (A.buru !== B && !(A.lompat > 0) && Math.hypot(A.buru.x - A.x, A.buru.z - A.z) < .9 && Math.random() < dt * 3) A.lompat = .5; if (A.sisa <= 0 || zona(A.buru.x, A.buru.z) !== 'semi') { A.buru = null; A.mau = kc ? 'duduk' : 'main'; A.sisa = 2; } }
      else if (A.sisa <= 0) { if (A.tengger) { const g = A.tengger; A.zz = 0; this.lompatKe(A, g.kx, g.kz, this.dasar(g.kx, g.kz), () => { A.tengger = null; this.pikir(A); }); } else this.pikir(A); }
      const gerak = !A.pindah && !A.tengger && (A.mau === 'jalan' || A.mau === 'lari');
      if (gerak) {
        if (A.buru) { A.tx = A.buru.x; A.tz = A.buru.z; }
        const dx = A.tx - A.x, dz = A.tz - A.z, D = Math.hypot(dx, dz); A.hadap = Math.atan2(dx, dz);
        if (A.rute && A.rute.siap && D < .85) { A.lompat = .5; A.rute.siap = 0; }
        if (A.hop && !A.via?.length && D < 1.25) { A.lompat = .5; A.hop = 0; }
        if (A.via?.length && D < 1) { [A.tx, A.tz] = A.via.shift(); }
        else if (!A.buru && D < (A.rute ? .35 : .16)) {
          if (A.rute && A.rute.length) { const q = A.rute.shift(); A.tx = q[0]; A.tz = q[1]; A.rute.siap = q[2]; A.sisa = 9; if (!A.rute.length) { A.rute = null; A.lalu = p.S.girang; this.emosi(A, 'nada', '#ffd23f', 2); } }
          else if (A.tiba) { const f = A.tiba; A.tiba = null; f(); }
          else if (A.incarT) { const g = A.incarT; A.incarT = null; if (this.agen.some(b => b.tengger === g)) { A.mau = 'duduk'; A.sisa = 2; } else { A.tengger = g; this.lompatKe(A, g.x, g.z, g.y, () => { A.mau = kc ? acakDari(['roti', 'duduk', 'roti']) : 'duduk'; A.sisa = 9 + Math.random() * 10; A.hadap = g.hadap ?? (Math.random() - .5) * 1.4; }); } }
          else { A.mau = A.lalu || 'diam'; A.sisa = A.dus ? 10 : A.lama ? 8 + Math.random() * 8 : A.mau === 'kibas' ? 1.1 : A.lihat || A.mau === 'uleni' || A.mau === 'main' ? 3.5 + Math.random() * 3 : 1.5 + Math.random() * 2; if (A.lihat) A.hadap = Math.atan2(A.lihat[0] - A.x, A.lihat[1] - A.z); if (A.dus) { A.x = this.kardus[0]; A.z = this.kardus[1]; A.hadap = 0; } }
        } else {
          const v = (A.mau === 'lari' ? 2.7 : .72) * dt, a = A.arah; const es = Math.hypot(A.x - ES[0], A.z - ES[1]) < ES[2] - .2, kl = es ? Math.min(1, dt * 1.3) : 1; A.gx = (A.gx || 0) + (Math.sin(a) * v / dt - (A.gx || 0)) * kl; A.gz = (A.gz || 0) + (Math.cos(a) * v / dt - (A.gz || 0)) * kl; let nx = A.x + A.gx * dt, nz = A.z + A.gz * dt; for (const h of this.halang) { if (h[3] === 1 && A.dus || h[3] === 2 && A.rute || h[3] === 3 && p.S.renang) continue; const q = Math.hypot(nx - h[0], nz - h[1]), R = h[2] + .38; if (q < R && q > .01) { const s = Math.sign((h[0] - A.x) * dz - (h[1] - A.z) * dx) || 1; nx = h[0] + (nx - h[0]) / q * R + (nz - h[1]) / q * v * s; nz = h[1] + (nz - h[1]) / q * R - (nx - h[0]) / q * v * s; } }
          { const p = { x: nx, z: nz }; if (keDarat(p, -1.1)) { nx = p.x; nz = p.z; } }
          if (this.rumahKah(nx, nz)) { if (A.z >= -5) nz = -5; else if (A.z <= -6.5) nz = -6.5; else nx = A.x < 0 ? -5.4 : 4.2; }
          A.macet = Math.hypot(nx - A.tx, nz - A.tz) > D - v * .15 ? A.macet + dt : Math.max(0, A.macet - dt); A.x = nx; A.z = nz; if (A.macet > 1.1 && !A.kejar) { A.macet = 0; if (A.buru) A.sisa = 0; else this.pikir(A); }
          if (B.cd <= 0 && Math.hypot(B.x - nx, B.z - nz) < .62 && A.naik < .2) this.tendang(Math.sin(a) + (Math.random() - .5) * .7, Math.cos(a) + (Math.random() - .5) * .7, A.mau === 'lari' ? 5.2 : 1.8);
        }
      }
      else if (!A.pindah && !A.tengger && Math.hypot(A.gx || 0, A.gz || 0) > .12) { /* meluncur di es */ if (Math.hypot(A.x - ES[0], A.z - ES[1]) < ES[2] - .2) { const g = Math.hypot(A.gx, A.gz), k = Math.exp(-dt * .9); A.x += A.gx * dt; A.z += A.gz * dt; A.gx *= k; A.gz *= k; A.hadap = null; A.arah += g * dt * 1.6; } else A.gx = A.gz = 0; }
      if (A.hadap != null) { let s = A.hadap - A.arah; s = Math.atan2(Math.sin(s), Math.cos(s)); A.arah += s * Math.min(1, dt * (A.mau === 'lari' ? 9 : 6)); }
      if (A.lompat > 0) A.lompat -= dt; const lp = A.lompat > 0 ? Math.sin(A.lompat / .5 * Math.PI) * .62 : 0; A.lp = Math.max(0, lp); if (!A.pindah) A.naik += ((A.tengger ? A.tengger.y : this.dasar(A.x, A.z, p.S.renang)) - A.naik) * Math.min(1, dt * 10);
      this.tampil(A, dt); this.sifat(A, dt, t); A.zz = (A.mau === 'roti' || A.mau === 'tidur') && !A.pindah ? 1 : 0;
      if (A.zz && Math.random() < dt * .16) this.emosi(A, 'tidur', '#ffffff');
    }
    }
    this.emo = this.emo.filter(s => { s.userData.umur += dt; const u = s.userData.umur; s.visible = u > 0; s.position.y += dt * .55; s.material.opacity = clamp(3 - u * 2, 0, 1); if (u > 1.5) { this.scene.remove(s); s.material.dispose(); return false; } return true; });
    if (this.terbang) { const k = 1 - Math.exp(-dt * 4), [x, z] = this.terbang; this.fokus.x += (x - this.fokus.x) * k; this.fokus.z += (z - this.fokus.z) * k; if (Math.hypot(x - this.fokus.x, z - this.fokus.z) < .1) this.terbang = null; }
    this.cuacaFrame(dt, t);
    if (this.ikut) { const k = 1 - Math.exp(-dt * 3); this.fokus.x += (this.ikut.x - this.fokus.x) * k; this.fokus.z += (this.ikut.z - this.fokus.z) * k; }
    const sx = Math.round(this.fokus.x), sz = Math.round(this.fokus.z); this.sun.target.position.set(sx, 0, sz); this.sun.position.set(sx + 8, 15, sz + 9);
  }
  /* pertemuan antarhewan: tiap pasangan spesies punya kebiasaan sendiri */
  temu() {
    for (let i = 0; i < this.agen.length; i++) for (let j = i + 1; j < this.agen.length; j++) {
      const A = this.agen[i], B = this.agen[j], D = Math.hypot(A.x - B.x, A.z - B.z); if (D > 1.5 || D < .01 || A.cd > 0 || B.cd > 0 || this.sibuk(A) || this.sibuk(B) || ['roti', 'tidur'].includes(A.mau) || ['roti', 'tidur'].includes(B.mau)) continue;
      const ia = A.pet.S.id, ib = B.pet.S.id, ada = q => ia === q || ib === q; A.hadap = Math.atan2(B.x - A.x, B.z - A.z); B.hadap = A.hadap + Math.PI; A.cd = B.cd = 12 + Math.random() * 10; const atur = (X, m, t) => { X.mau = m; X.sisa = t; };
      if (ia === ib) {
        if (ia === 'kucing') { atur(A, 'diam', 2.2); atur(B, 'diam', 2.2); this.emosi(A, 'hati', '#ff5a7a', 2); } else if (ia === 'kelinci') { atur(A, 'cuci', 2.4); atur(B, 'binky', 2.1); this.emosi(A, 'hati', '#ff5a7a', 2); } else { atur(A, 'main', 1.6); atur(B, 'main', 1.2); this.emosi(B, 'nada', '#ffd23f', 2); }
      } else if (ada('kelinci')) { /* kelinci berdiri mengamati; yang lain kalem, lalu biasanya jadi teman */
        const K = ia === 'kelinci' ? A : B, W = K === A ? B : A; atur(K, 'tegak', 2.2); atur(W, 'duduk', 2.6); if (Math.random() < .65) this.emosi(K, 'hati', '#ff5a7a', 2); else { this.emosi(K, 'seru', '#ffd23f'); K.mau = 'binky'; }
      } else { const K = ia === 'kucing' ? A : B, W = K === A ? B : A; if (Math.random() < .5) { atur(K, 'mendesis', 2.2); this.emosi(K, 'seru', '#ff4a3d', 1); atur(W, 'main', 2.4); } else { atur(K, 'duduk', 3); atur(W, 'duduk', 3); this.emosi(K, 'hati', '#ff5a7a', 2); } }
    }
  }
  kamera(w, h) { const c = this.cam, a = w / h, d = this.d = (a > 1.35 ? 19 : a > 1 ? 21 : 27) * this.jarak, f = this.fokus; c.aspect = a; c.position.set(f.x + Math.sin(this.az) * d * .82, .2 + d * .58, f.z + Math.cos(this.az) * d * .82); c.lookAt(f.x, .2, f.z); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.fr.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); }
  /* geser layar sebesar dx,dy piksel, tinggi panggung H piksel */
  geser(dx, dy, H) { const k = 2 * this.d * Math.tan(Math.PI / 12) / H, s = Math.sin(this.az), c = Math.cos(this.az), q = dy * k / .58, f = this.fokus; this.ikut = this.terbang = null; f.x += -dx * k * c - q * s; f.z += dx * k * s - q * c; keDarat(f, 1.5); }
}
Object.assign(Teras.prototype, MusimHidup); const _s3 = new THREE.Sphere(new THREE.Vector3(), 1.6);
const MAU = ['diam', 'jalan', 'lari', 'duduk', 'roti', 'ngulet', 'uleni', 'kibas', 'main', 'tidur', 'incar', 'mendesis', 'tegak', 'cuci', 'binky', 'makan'];
const acakDari = a => a[Math.random() * a.length | 0];
