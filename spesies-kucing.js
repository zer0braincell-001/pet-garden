/* Add-on: kucing. Hapus tag <script> berkas ini dari index.html dan situs kembali jadi pembuat anjing saja.
   Yang membedakan kucing dari anjing bukan cuma tekstur: pupil celah yang melebar, jalan empat ketuk dengan kaki segaris,
   punggung yang bisa melengkung, ekor sebagai penunjuk suasana hati, dan batas sabar saat dielus. */
{
  const R = { bl: [1.0, 1.95], bw: [.38, .84], bh: [.38, .8], ch: [0, 1], fur: [0, 1], ll: [.2, .95], lt: [.065, .15], hs: [.66, 1.3], hl: [.85, 1.15], hw: [.82, 1.22], sn: [0, .2], mz: [.75, 1.35], es: [.6, 1.6], tl: [.5, 1.9] };
  Spesies.daftar('kucing', {
    nama: 'Kucing', sebut: 'kucingmu', addon: true, hidung: '#d9807c', mataCelah: true, girang: 'duduk', kata: { puas: 'Purrr…', gelisah: 'Masih mendengkur, tapi ekornya mulai gelisah', kesal: 'Kupingnya turun, ekornya mengibas. Kasih jeda dulu.', sapa: ' mengedip pelan' }, kumis: true, defaultRas: 'oren', batasSabar: 9,
    telinga: { tegak: 'Tegak', lipat: 'Lipat', keriting: 'Melenting', bulat: 'Bulat kecil' }, ekor: { panjang: 'Panjang', lebat: 'Lebat', kinking: 'Bengkok', none: 'Buntung' },
    aksi: { diam: 'Diam', jalan: 'Jalan', lari: 'Lari', duduk: 'Duduk', roti: 'Jadi roti', ngulet: 'Ngulet', uleni: 'Nguleni', kibas: 'Kibas' },
    ukur(v, c) {
      const d = {}; for (const k in R) d[k] = mix(R[k][0], R[k][1], v[k] / 100);
      const { hw, hl, sn, mz } = d, w = .47 * hw, D = .38 * hl;
      Object.assign(d, { hy: .27 * d.hs, hz: .17 * d.hs, ex: .205 * hw, ey: .045, er: .108, es: .22, ny: -.1, nw: .055 * (.6 + .4 * mz), nz: D + .06 + sn, furHead: .55, puncak: .37, surai: d.fur > .55 });
      d.kepala = (x, y, z) => {
        let s = ell(x, y, z, 0, .03, 0, w, .39, D * 1.05); s = smin(s, rbox(x, y, z, 0, .03, -.02, w * .82, .31, D * .8, .24), .1);
        const X = Math.abs(x); s = smin(s, ell(X, y, z, w * .52, -.14, .04, w * .46, .2, D * .72), .1);
        s = smin(s, ell(X, y, z, .075 * mz, -.17, D * .78 + sn, .115 * mz, .095 * mz, .13), .05); return smin(s, ell(x, y, z, 0, -.24, D * .6 + sn * .8, .1, .075, .12), .06);
      };
      const e = d.es2 = mix(R.es[0], R.es[1], v.es / 100);
      d.telinga = { tegak: { x: w * .6, y: .27, z: -.02, w: .38 * e, h: .4 * e, rz: .24, cond: .1 }, lipat: { x: w * .62, y: .3, z: .08, w: .34 * e, h: .3 * e, rz: .34, rx: .9, lipat: .8 }, keriting: { x: w * .6, y: .27, z: 0, w: .36 * e, h: .4 * e, rz: .14, rx: -.12, lipat: -.75 }, bulat: { x: w * .68, y: .27, z: 0, w: .34 * e, h: .23 * e, rz: .4, bulat: 1 } }[c.ear] || { x: 0, y: 0, w: .01, h: .01 };
      const tb = .06 + d.fur * .035, L = d.tl;
      d.ekor = { none: { len: .16, lift: .3, curl: 0, r: u => .085 * (1 - .4 * u) }, panjang: { len: L, lift: .95, curl: .075, curlMulai: .55, r: u => tb * (1.1 - .3 * u) }, lebat: { len: L, lift: .75, curl: .07, r: u => tb * (1.1 + 1.5 * Math.sin(Math.min(1, u * 1.05) * 2.7)) }, kinking: { len: Math.min(.8, L * .55), lift: .85, curl: .02, patah: [8, 1.5], r: u => tb * (1.25 - .2 * u) } }[c.tail];
      return d;
    },
    ras: {
      oren: ['Oren', [44, 42, 42, 42, 8, 48, 46, 55, 50, 50, 20, 52, 50, 56], 'tegak', 'panjang', 'tabby', ['#f0a04b', '#c4611c', '#fff1dc'], '#a8c83c'],
      telon: ['Kembang telon', [40, 36, 38, 28, 10, 50, 42, 52, 50, 48, 20, 48, 52, 40], 'tegak', 'kinking', 'calico', ['#ee9a45', '#2a2423', '#fffaf1'], '#c9b43a'],
      kelabu: ['Belang abu', [44, 38, 40, 24, 10, 54, 42, 52, 50, 48, 24, 50, 52, 60], 'tegak', 'panjang', 'tabby', ['#a39c90', '#3b3632', '#efe8db'], '#b9cc55'],
      hitam: ['Hitam', [44, 34, 38, 16, 6, 58, 38, 50, 50, 46, 22, 46, 58, 66], 'tegak', 'panjang', 'polos', ['#34313a', '#1a181d', '#4a4650'], '#f2c230', '#3a2c2e'],
      tuxedo: ['Jas hitam putih', [42, 40, 40, 34, 10, 50, 44, 53, 50, 50, 20, 52, 50, 56], 'tegak', 'panjang', 'tuxedo', ['#2b2930', '#19181c', '#fffdf7'], '#9ccb52'],
      persia: ['Persia', [34, 60, 54, 50, 88, 16, 60, 60, 40, 72, 0, 56, 14, 36], 'bulat', 'lebat', 'polos', ['#f3ead9', '#cdb994', '#ffffff'], '#e58a2a'],
      siam: ['Siam', [54, 22, 30, 4, 0, 74, 26, 48, 58, 34, 58, 40, 78, 76], 'tegak', 'panjang', 'point', ['#efe0c5', '#4a3329', '#efe0c5'], '#4aa6e8', '#4a3533'],
      bsh: ['British Shorthair', [38, 62, 56, 58, 24, 34, 66, 62, 48, 74, 6, 66, 28, 30], 'bulat', 'panjang', 'polos', ['#7f8b9b', '#566173', '#a4aebb'], '#f0992c', '#56606f'],
      fold: ['Scottish Fold', [36, 56, 52, 52, 28, 34, 58, 62, 46, 72, 6, 60, 40, 40], 'lipat', 'panjang', 'tabby', ['#b9b4ad', '#77716c', '#f5f1ea'], '#eeb03a'],
      mainecoon: ['Maine Coon', [78, 58, 56, 36, 72, 66, 66, 62, 56, 54, 52, 72, 78, 74], 'tegak', 'lebat', 'tabby', ['#a37650', '#4a2e1f', '#efdcc0'], '#b6c24a'],
      munchkin: ['Munchkin', [48, 44, 40, 42, 16, 0, 50, 56, 50, 52, 18, 50, 50, 50], 'tegak', 'panjang', 'calico', ['#c9b8a2', '#6b5647', '#fff8ec'], '#58b7d8'],
      sphynx: ['Sphynx', [46, 26, 32, 40, 0, 62, 24, 50, 54, 36, 34, 48, 100, 52], 'tegak', 'panjang', 'polos', ['#e7b9a4', '#b98371', '#f3d3c5'], '#7fc6dd'],
      ragdoll: ['Ragdoll', [62, 56, 50, 42, 62, 46, 58, 58, 50, 56, 22, 58, 44, 62], 'tegak', 'lebat', 'bicolor', ['#eadfcf', '#6e5a50', '#fffdf8'], '#3f8fe0'],
      bengal: ['Bengal', [62, 40, 42, 12, 0, 64, 46, 48, 54, 44, 38, 58, 36, 56], 'tegak', 'panjang', 'totol', ['#dba052', '#3a2115', '#fbe9c9'], '#8fc34f'],
      curl: ['American Curl', [48, 38, 40, 22, 38, 52, 42, 52, 50, 46, 26, 46, 56, 62], 'keriting', 'lebat', 'tabby', ['#d8c3a5', '#96704a', '#fff6e8'], '#6fb7c9']
    },
    gerak(a, t, d, P, me) {
      const L = Math.min(1, d.ll / .5), s = Math.sin, Y0 = d.ll + d.bh * .36;
      P.tf = 1.5; P.ta = .16; P.tc = s(t * .8) * .02; P.y = s(t * 2) * .01; if (s(t * .37) > .93) P.ec = 1; /* kedip pelan */
      if (a === 'jalan') { langkah(P, t, { f: 1.25, off: [.75, .25, 0, .5], topang: .66, a: .25 * L, h: .1, rapat: d.bw * .2 }); P.r = s(t * 1.25 * 6.283) * .035; P.y = s(t * 1.25 * 12.57) * .012; P.tl = .45; P.ec = 0; }
      if (a === 'lari') { langkah(P, t, { f: 2.6, off: [.5, .6, 0, .1], topang: .32, a: .52 * L, h: .2 }); const q = t * 2.6 * 6.283; P.y = .06 + s(q) * .09; P.p = Math.cos(q) * .16; P.hp = -P.p * .9; P.ar = Math.cos(q + .6) * .13; P.eb = .35; P.tl = -.55; P.ta = .12; P.pu = .9; P.ec = 0; }
      if (a === 'duduk') { duduk(P, d); P.ts = .2; P.tl = -1.1; P.tc = -.03; P.ta = .1; }
      if (a === 'roti') { P.y = d.bh * .53 - Y0 + s(t * 1.7) * .012; P.f = [.04, 0, -.12, -.04, 0, -.12, .04, 0, .16, -.04, 0, .16]; P.ec = s(t * .5) > -.2 ? 1 : .55; P.tl = -1.6; P.ts = .24; P.tc = 0; P.ta = .04; P.hd = -.06; }
      if (a === 'ngulet') { const k = .5 - .5 * Math.cos(Math.min(1, frac(t / 4.2) * 1.5) * 6.283); P.p = .46 * k; P.y = (-.2 * L - .06) * k; P.hp = -.5 * k; P.f[2] = P.f[5] = .42 * L * k; P.f[8] = P.f[11] = -.06 * k; P.ar = -.12 * k; P.tl = .35 * k; P.ec = k > .35 ? 1 : 0; P.eb = .3 * k; }
      if (a === 'uleni') { duduk(P, d); P.p *= .6; P.hp = -P.p + .12; P.y -= .03; const q = s(t * 5.2); P.f[1] = Math.max(0, q) * .15; P.f[4] = Math.max(0, -q) * .15; P.f[2] = P.f[5] = .1; P.hr = q * .05; P.ec = .85; P.ts = .2; P.tl = -1.1; P.ta = .08; }
      if (a === 'kibas') { P.hr = s(t * 36) * .5; P.r = s(t * 36 + .5) * .16; P.ec = 1; P.eb = .5 + .4 * s(t * 36); P.ta = .4; P.tf = 20; }
      if (a === 'incar') { P.y = -.45 * d.ll; P.p = .06; P.hd = -.08; P.r = s(t * 15) * .045; P.f[8] = P.f[11] = .08; P.pu = 1; P.tl = -.9; P.ta = .45; P.tf = 9; P.ec = 0; P.eb = -.1; }
      if (a === 'mendesis') { P.ar = .36; P.y = .05; P.eb = 1; P.tb = 2.5; P.tl = .5; P.ta = .1; P.tf = 14; P.pu = 1; P.ec = 0; P.f[2] = P.f[5] = -.14; P.f[8] = P.f[11] = .16; P.hp = .1; P.r = .04; }
      return P;
    },
    senang(P, t) { P.ec = 1; P.hp -= .16; P.hr += Math.sin(t * 2.2) * .16; P.tl = Math.max(P.tl, .4); P.ta = .1; P.tf = 5; },
    marah(P) { P.ec = .3; P.eb = 1; P.ta = .75; P.tf = 10; P.pu = .9; P.hy += .5; P.hp = .1; }
  });
}
