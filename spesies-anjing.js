/* Modul inti: anjing. */
{
  const R = { bl: [1.05, 2.5], bw: [.44, .95], bh: [.44, .92], ch: [0, 1], fur: [0, 1], ll: [.2, 1.05], lt: [.075, .17], hs: [.62, 1.3], hl: [.85, 1.2], hw: [.8, 1.2], sn: [.02, .5], mz: [.75, 1.35], es: [.6, 1.6], tl: [.35, 1.35] };
  Spesies.daftar('anjing', {
    nama: 'Anjing', sebut: 'anjingmu', hidung: '#1c1717', mataCelah: false, renang: true, girang: 'main', kata: { puas: 'Ekornya kencang sekali', sapa: ' mengibaskan ekor' }, kumis: false, defaultRas: 'kampung',
    telinga: { tegak: 'Tegak', flap: 'Lampai', none: 'Tanpa' }, ekor: { tegak: 'Tegak', gulung: 'Melingkar', turun: 'Turun', none: 'Buntung' },
    aksi: { diam: 'Diam', jalan: 'Jalan', lari: 'Lari', duduk: 'Duduk', main: 'Ajak main', kibas: 'Kibas' },
    ukur(v, c) {
      const d = {}; for (const k in R) d[k] = mix(R[k][0], R[k][1], v[k] / 100);
      const { hw, hl, sn, mz } = d, w = .43 * hw, D = .4 * hl;
      Object.assign(d, { hy: .3 * d.hs, hz: .2 * d.hs, ex: .215 * hw, ey: .11, er: .066, es: sn - .1, ny: -.13, nw: .078 * mz, nz: D + sn + .1, furHead: .8, puncak: .42, surai: d.fur > .75 });
      d.kepala = (x, y, z) => { let s = rbox(x, y, z, 0, .02, 0, w, .41, D, .27); s = smin(s, rbox(x, y, z, 0, -.21, D * .7 + sn * .5, .19 * mz, .14 * mz, .16 + sn * .5, .11), .1); return s; };
      const e = mix(R.es[0], R.es[1], v.es / 100); d.telinga = c.ear === 'flap' ? { flap: 1, x: w * .93, y: .3, z: -.02, w: .36 * e, h: .56 * e, rz: .16 } : { x: w * .66, y: .32, z: -.04, w: .3 * e, h: .5 * e, rz: .14, cond: .15 };
      const tb = .085 + d.fur * .07, L = d.tl;
      d.ekor = { none: null, tegak: { len: L, lift: .95, curl: .03, r: u => tb * (1 - .55 * u) }, gulung: { len: L * 1.15, lift: 1.25, curl: .36, r: u => tb * (1.15 - .5 * u) }, turun: { len: L, lift: -.75, curl: .05, r: u => tb * (1.1 - .5 * u) } }[c.tail];
      return d;
    },
    ras: {
      kampung: ['Kampung', [40, 34, 34, 22, 6, 58, 40, 50, 45, 45, 45, 45, 45, 50], 'tegak', 'tegak', 'shiba', ['#c98b4b', '#7a4a22', '#f3e3c6']],
      shiba: ['Shiba', [36, 46, 44, 34, 22, 48, 48, 55, 45, 58, 38, 50, 34, 40], 'tegak', 'gulung', 'shiba', ['#d9813a', '#8a4a1c', '#fbeedd']],
      corgi: ['Corgi', [58, 50, 44, 40, 18, 8, 52, 56, 45, 55, 46, 48, 62, 5], 'tegak', 'none', 'shiba', ['#dd8a3c', '#8a4a1c', '#fff4e2']],
      husky: ['Husky', [54, 52, 54, 24, 36, 64, 52, 56, 48, 54, 52, 52, 40, 62], 'tegak', 'gulung', 'sadel', ['#f4f5f7', '#4a505c', '#f4f5f7']],
      golden: ['Golden', [60, 54, 54, 34, 52, 58, 56, 56, 50, 50, 56, 56, 45, 70], 'flap', 'turun', 'polos', ['#dca24e', '#a86c28', '#f3d59b']],
      pudel: ['Pudel', [32, 46, 46, 28, 92, 62, 44, 54, 45, 46, 48, 40, 52, 20], 'flap', 'tegak', 'polos', ['#a55f35', '#6d3a1c', '#c98a5e']],
      dachshund: ['Dachshund', [92, 24, 22, 20, 0, 4, 40, 46, 52, 36, 72, 40, 48, 48], 'flap', 'tegak', 'topeng', ['#8c4322', '#5b2713', '#c27a45']],
      dalmatian: ['Dalmatian', [58, 42, 46, 16, 0, 74, 44, 48, 50, 46, 56, 48, 40, 60], 'flap', 'tegak', 'totol', ['#fafafa', '#1d1d20', '#fafafa']],
      beagle: ['Beagle', [48, 44, 42, 34, 0, 42, 44, 50, 48, 48, 52, 50, 50, 46], 'flap', 'tegak', 'sadel', ['#c97a3a', '#2c2422', '#fbf6ea']],
      pug: ['Pug', [30, 58, 50, 62, 0, 28, 50, 58, 38, 66, 6, 66, 16, 20], 'flap', 'gulung', 'topeng', ['#dcbd8b', '#2b2220', '#dcbd8b']],
      maltese: ['Maltese', [28, 46, 42, 34, 88, 22, 44, 56, 45, 52, 24, 45, 50, 30], 'flap', 'gulung', 'polos', ['#f7f5f0', '#cfc7b8', '#ffffff']]
    },
    gerak(a, t, d, P, me) {
      const L = Math.min(1, d.ll / .55), s = Math.sin;
      P.tf = 5; P.ta = .22; P.pu = 1; P.y = s(t * 2.4) * .012;
      if (a === 'jalan') { langkah(P, t, { f: 1.7, off: [0, .5, .5, 0], topang: .56, a: .24 * L, h: .13 }); P.y = Math.abs(s(t * 1.7 * 6.283)) * .04; P.hp = s(t * 1.7 * 12.57) * .035; P.ta = .35; P.tf = 9; }
      if (a === 'lari') { langkah(P, t, { f: 2.7, off: [.45, .55, 0, .1], topang: .36, a: .46 * L, h: .2 }); const w = s(t * 2.7 * 6.283); P.y = .08 + w * .09; P.p = Math.cos(t * 2.7 * 6.283) * .15; P.hp = -P.p * .7; P.eb = .5; P.ta = .2; P.tf = 12; }
      if (a === 'duduk') duduk(P, d); if (a === 'duduk') { P.ta = .5; P.tf = 11; }
      if (a === 'main') { P.p = .42; P.y = -.16 * L - d.bl * .03; P.hp = -.55; P.f[2] = P.f[5] = .3 * L; P.f[0] = -.05; P.f[3] = .05; P.ta = .8; P.tf = 16; P.z = -.05; P.y += Math.max(0, s(t * 6)) * .05; }
      if (a === 'kibas') { P.r = s(t * 34) * .26; P.hr = s(t * 34 + .8) * .4; P.eb = .3 + .3 * s(t * 34); P.ec = .7; P.ta = .7; P.tf = 34; }
      if (a === 'tidur') { P.y = -(d.ll + d.bh * .36) + d.bh * .54; P.f[2] = P.f[5] = .22; P.f[8] = P.f[11] = .12; P.hd = -.12; P.hp = .22; P.ec = 1; P.ta = 0; P.y += s(t * 1.6) * .012; }
      return P;
    },
    senang(P, t) { P.ta = .95; P.tf = 19; P.eb = .35; P.hp -= .12; P.hr += Math.sin(t * 5) * .1; P.y += Math.abs(Math.sin(t * 8)) * .035; P.ec = Math.max(P.ec, .45); }
  });
}
/* duduk dipakai bersama: badan mendongak, pinggul belakang turun ke lantai, kepala tetap mendatar */
function duduk(P, d) {
  const a = .5, Y0 = d.ll + d.bh * .36, Yc = Math.sin(a) * d.bl * .36 + d.bh * .5; P.p = -a * Math.min(1, .45 + d.ll); P.y = Yc - Y0; P.hp = -P.p;
  P.f[2] = P.f[5] = -d.bl * .09; P.f[8] = P.f[11] = .16; P.f[6] = -.05; P.f[9] = .05; P.tl = -.35;
}
