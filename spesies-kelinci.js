/* Add-on: kelinci. Seperti kucing, cukup hapus tag <script>-nya untuk mencabutnya.
   Khas kelinci: bergerak dengan melompat (dua kaki belakang bareng), hidung kembang kempis, berdiri mengintip, binky saat senang,
   menghentak kaki saat kesal, dan pindah musim lewat liang. */
{
  const R = { bl: [.82, 1.6], bw: [.46, .96], bh: [.46, .9], ch: [0, 1], fur: [0, 1], ll: [.12, .44], lt: [.07, .14], hs: [.7, 1.22], hl: [.88, 1.15], hw: [.78, 1.18], sn: [0, .2], mz: [.75, 1.3], es: [.55, 1.6], tl: [.6, 1.5] };
  Spesies.daftar('kelinci', {
    nama: 'Kelinci', sebut: 'kelincimu', addon: true, hidung: '#e39a98', mata: -1, warnaMata: true, kumis: true, defaultRas: 'kampung', batasSabar: 12, girang: 'binky', abaiLaser: true, hidungGerak: true,
    kata: { puas: 'Giginya bergemeretak pelan, tandanya nyaman', gelisah: 'Badannya mulai kaku, sebentar lagi minta berhenti', kesal: 'Kaki belakangnya menghentak. Kasih jeda dulu.', sapa: ' mengembang-kempiskan hidungnya' },
    telinga: { tegak: 'Panjang', pendek: 'Pendek', lop: 'Jatuh' }, ekor: { bulat: 'Bulat', besar: 'Bulat besar', none: 'Tanpa' },
    aksi: { diam: 'Diam', jalan: 'Lompat', lari: 'Lari', tegak: 'Berdiri', makan: 'Ngunyah', cuci: 'Cuci muka', roti: 'Jadi roti', binky: 'Binky', tidur: 'Rebahan' },
    ukur(v, c) {
      const d = {}; for (const k in R) d[k] = mix(R[k][0], R[k][1], v[k] / 100);
      const { hw, hl, sn, mz } = d, w = .4 * hw, D = .4 * hl;
      Object.assign(d, { hy: .25 * d.hs, hz: .15 * d.hs, ex: .235 * hw, ey: .06, er: .082, es: -.05, ny: -.085, nw: .048, nz: D + .08 + sn, furHead: .6, puncak: .33, surai: d.fur > .5, pinggul: 1, tapakB: 1.75 });
      d.kepala = (x, y, z) => {
        const X = Math.abs(x); let s = ell(x, y, z, 0, .03, -.03, w, .36, D * 1.08); s = smin(s, ell(X, y, z, w * .42, -.12, .06, w * .5, .2, D * .75), .12);
        s = smin(s, ell(X, y, z, .06 * mz, -.13, D * .8 + sn, .12 * mz, .11 * mz, .15), .07); return smin(s, ell(x, y, z, 0, -.2, D * .6 + sn * .7, .1, .07, .12), .06);
      };
      const e = mix(R.es[0], R.es[1], v.es / 100);
      d.telinga = c.ear === 'lop' ? { flap: 1, x: w * .82, y: .27, z: -.04, w: .4 * e, h: .74 * e, rz: .1 } : { x: w * .4, y: .29, z: -.1, w: .27 * Math.sqrt(e), h: (c.ear === 'pendek' ? .42 : .74) * e, rz: .13, rx: -.1, bulat: .6 };
      d.tk = Math.max(.75, c.ear === 'lop' ? 0 : .32 + d.telinga.h); d.ekorZ = .57;
      const b = (c.tail === 'besar' ? .22 : .165) * (.85 + d.fur * .3) * d.tl; d.ekor = c.tail === 'none' ? null : { len: b * 1.75, lift: .7, curl: 0, r: u => b * Math.sqrt(Math.max(.02, 1 - Math.pow(u * 1.75 - .75, 2))) };
      return d;
    },
    ras: {
      kampung: ['Kelinci kampung', [46, 42, 44, 34, 12, 52, 44, 50, 50, 46, 30, 48, 52, 45], 'tegak', 'bulat', 'shiba', ['#a98660', '#6b4d33', '#f4e9d6'], '#5a3a22'],
      dutch: ['Dutch', [38, 46, 46, 42, 10, 44, 44, 52, 48, 50, 24, 50, 44, 45], 'tegak', 'bulat', 'dutch', ['#2f2b30', '#1c191d', '#fffdf8'], '#4a2f1f'],
      putih: ['Putih mata merah', [58, 50, 50, 40, 14, 50, 48, 52, 50, 48, 32, 52, 56, 48], 'tegak', 'bulat', 'polos', ['#fbf9f5', '#d9d2c8', '#ffffff'], '#d8344a', '#f0a3a6'],
      hollandlop: ['Holland Lop', [26, 56, 54, 56, 34, 28, 54, 64, 44, 62, 8, 60, 44, 50], 'lop', 'bulat', 'shiba', ['#c98a52', '#8a5630', '#fbeeda'], '#4a2f1f'],
      dwarf: ['Netherland Dwarf', [8, 48, 48, 50, 14, 22, 42, 70, 42, 60, 0, 48, 30, 42], 'pendek', 'bulat', 'polos', ['#8f8a8c', '#5d585b', '#c9c4c4'], '#3b2a24'],
      anggora: ['Anggora', [40, 62, 60, 50, 100, 24, 60, 52, 46, 58, 12, 50, 46, 70], 'tegak', 'besar', 'polos', ['#f6f1ea', '#d6cabb', '#ffffff'], '#6d8fb0'],
      lionhead: ['Lionhead', [24, 46, 46, 40, 58, 34, 46, 60, 44, 56, 10, 50, 34, 60], 'pendek', 'besar', 'point', ['#e9c795', '#8a5a34', '#fff3df'], '#4a2f1f'],
      himalaya: ['Himalaya', [46, 42, 44, 32, 20, 50, 42, 50, 50, 46, 26, 48, 52, 45], 'tegak', 'bulat', 'point', ['#faf6ef', '#3e3230', '#ffffff'], '#d8344a'],
      harlequin: ['Harlequin', [52, 44, 46, 30, 10, 56, 44, 50, 50, 46, 30, 50, 54, 45], 'tegak', 'bulat', 'calico', ['#e59a4c', '#2f2a2a', '#fbe6c8'], '#5a3a22'],
      totol: ['English Spot', [60, 36, 40, 18, 6, 66, 40, 48, 52, 42, 36, 48, 60, 42], 'tegak', 'bulat', 'totol', ['#fcfaf5', '#35302f', '#fcfaf5'], '#5a3a22'],
      rex: ['Rex', [50, 48, 48, 38, 18, 48, 46, 52, 50, 50, 26, 52, 50, 45], 'tegak', 'bulat', 'polos', ['#6d4a36', '#452c1f', '#a98468'], '#3b2a24'],
      raksasa: ['Flemish Giant', [100, 74, 70, 58, 18, 74, 78, 70, 58, 54, 44, 64, 78, 55], 'tegak', 'bulat', 'polos', ['#8c8680', '#59544f', '#c9c2b8'], '#4a2f1f']
    },
    gerak(a, t, d, P, me) {
      const s = Math.sin, Y0 = d.ll + d.bh * .36, bl = d.bl, lx = d.bw * .3;
      /* badan tegak dengan sudut A: pinggul di lantai, kaki depan menggantung di dada */
      const berdiri = (A, tz, ty) => { const Yc = s(A) * bl * .36 + d.bh * .44, c = Math.cos(A); P.p = -A; P.hp = A * .96; P.y = Yc - Y0; P.f[8] = P.f[11] = bl * .36 * (1 - c) + .1; for (const i of [0, 3]) { P.f[i + 1] = Yc + s(A) * bl * .3 - .1 + ty; P.f[i + 2] = c * bl * .36 + s(A) * d.bh * .42 - bl * .36 + tz; } P.f[0] = lx * .35; P.f[3] = -lx * .35; };
      P.tf = 6; P.ta = .05; P.y = s(t * 3) * .008; P.pu = 1; if (s(t * .5) > .96) P.eb = .35;
      if (a === 'jalan' || a === 'lari') {
        const L = a === 'lari', f = L ? 2.5 : 1.55, h = frac(t * f), u = h < .56 ? s(h / .56 * Math.PI) : 0, A = L ? .34 : .2; P.y = u * (L ? .26 : .17) - (h >= .56 ? .035 : 0); P.p = Math.cos(h * 6.283) * (L ? -.24 : -.15); P.hp = -P.p * .8; P.ar = Math.cos(h * 6.283 + .5) * -(L ? .14 : .07); P.eb = L ? .95 : .2 + u * .25;
        for (let i = 0; i < 4; i++) { const g = frac(h + (i < 2 ? .28 : 0)), k = g < .56 ? mix(-A, A, g / .56) : mix(A, -A, (g - .56) / .44); P.f[i * 3 + 2] = k; P.f[i * 3 + 1] = g < .56 ? s(g / .56 * Math.PI) * (L ? .24 : .16) : 0; }
      }
      if (a === 'duduk') { P.p = -.24; P.hp = .22; P.y = -d.ll * .2; P.f[8] = P.f[11] = .12; P.f[2] = P.f[5] = -.06; }
      if (a === 'tegak') { berdiri(1.12 + s(t * 2) * .02, 0, 0); P.hy = s(t * 1.1) * .55; P.eb = -.12; }
      if (a === 'cuci') { const q = s(t * 9); berdiri(.78, .16, .3 + q * .09); P.hp += .22; P.hr = s(t * 4.5) * .12; P.ec = 1; P.eb = .3; }
      if (a === 'makan') { P.p = .1; P.hp = .3 + s(t * 16) * .035; P.hd = -.06; P.y = -d.ll * .15; P.eb = .15; if (s(t * .9) > .7) { P.hp = -.1 + s(t * 18) * .04; } }
      if (a === 'roti') { P.y = d.bh * .53 - Y0 + s(t * 2.4) * .01; P.f = [.04, 0, -.1, -.04, 0, -.1, .04, 0, .14, -.04, 0, .14]; P.hd = -.05; P.eb = .85; P.ec = s(t * .6) > -.1 ? 1 : .3; }
      if (a === 'binky') { const h = frac(t / 1.05), u = h < .62 ? s(h / .62 * Math.PI) : 0, k = Math.floor(t / 1.05) % 2 ? 1 : -1; P.y = u * .72 - (h > .62 ? .05 : 0); P.r = u * .5 * k; P.hy = -u * .6 * k; P.p = -.3 * Math.cos(h / .62 * Math.PI) * (h < .62 ? 1 : 0); P.ar = u * .1; P.eb = u * .5; for (let i = 0; i < 4; i++) { P.f[i * 3 + 1] = u * .8; P.f[i * 3 + 2] = (i < 2 ? .14 : -.34) * u; P.f[i * 3] = -u * .25 * k; } }
      if (a === 'tidur') { P.r = 1.32; P.y = d.bw * .47 - Y0 + s(t * 1.7) * .012; P.ec = 1; P.eb = .5; for (let i = 0; i < 4; i++) { const S = i % 2 ? 1 : -1; P.f[i * 3] = d.bh * .62 - S * lx; P.f[i * 3 + 1] = i % 2 ? .22 : .02; P.f[i * 3 + 2] = i < 2 ? .08 : -.12; } }
      if (a === 'kibas') { P.hr = s(t * 34) * .45; P.r = s(t * 34 + .6) * .14; P.eb = .4 + .4 * s(t * 34); P.ec = 1; }
      return P;
    },
    senang(P, t) { P.ec = Math.max(P.ec, .8); P.eb = Math.max(P.eb, .85); P.hd -= .05; P.y += Math.sin(t * 30) * .004; },
    marah(P, t) { P.ec = 0; P.eb = 1; P.p -= .06; const k = Math.max(0, Math.sin(t * 11)); P.f[7] += k * .22; P.f[10] += k * .22; P.hy += .4; },
    /* kebiasaan di dunia; T = teras, k = alat bantu dari mesin */
    pikir(A, T, k) {
      const { r, m, d } = k; if (r < .13) return T.lewatLiang(A);
      if (r < .3) return k.santai('makan', 4, 5); if (r < .37) return k.santai('tegak', 2.2, 2); if (r < .44) return k.santai('binky', 2.1, 2.1); if (r < .5) return k.santai('cuci', 3, 2);
      if (m === 'semi' && r < .68) { const [a, b] = T.kebunWortel; return k.ke(a + (Math.random() - .5) * 2, b + 1.35, false, 'makan', [a, b], 1); }
      if (m === 'dingin' && r < .66) return k.keliling(API, 2.4, false, d(['roti', 'tidur']), 1);
      if (m === 'gugur' && r < .72) { const q = d(TIMBUNAN); k.ke(q[0], q[1], true, 'binky'); A.hop = 1; return; }
      if (m === 'panas' && r < .7) { const q = d([[-5.6, 32.6], [-1, 38.8]]); return k.ke(q[0] + Math.random() - .5, q[1] + 1 + Math.random() * .4, false, d(['roti', 'tidur']), null, 1); }
      if (r < .82) return k.santai(d(['roti', 'tidur']), 6, 7); T.tuju(A, k.x, k.z, k.jauh);
    }
  });
}
