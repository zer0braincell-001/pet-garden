/* Editor: menghubungkan panel, foto, sentuhan, suara, dan dua panggung (meja dan teras). */
{
  const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), acakIdx = a => a[Math.random() * a.length | 0];
  const SEM = Spesies.semua, NAMA_BAJU = { polos: 'Polos', lonceng: 'Kalung lonceng', syal: 'Syal rajut', batik: 'Rompi kawung', lebah: 'Lebah', hujan: 'Jas hujan', pesta: 'Pesta' };
  const NAMA_POLA = { polos: 'Polos', tabby: 'Belang', calico: 'Tiga warna', tuxedo: 'Jas', point: 'Ujung gelap', totol: 'Totol', shiba: 'Perut terang', sadel: 'Pelana', bicolor: 'Dua warna', topeng: 'Topeng', dutch: 'Setengah putih' };
  const SLIDER = { badan: ['Badan', { bl: 'Panjang', bw: 'Lebar', bh: 'Tinggi', ch: 'Gembul', fur: 'Bulu' }], kaki: ['Kaki', { ll: 'Panjang', lt: 'Tebal' }], kepala: ['Kepala', { hs: 'Ukuran', hl: 'Dalam', hw: 'Lebar', sn: 'Moncong', mz: 'Pipi moncong' }] };
  const NAMA_CAT = { badan: 'Badan', perut: 'Perut', kepala: 'Kepala', telinga: 'Telinga', kaki: 'Kaki', tapak: 'Tapak', ekor: 'Ekor', ujung: 'Ujung ekor' };
  const TAB = { foto: 'Foto', ras: 'Ras', warna: 'Warna', lukis: 'Lukis', badan: 'Badan', kaki: 'Kaki', kepala: 'Kepala', telinga: 'Telinga', ekor: 'Ekor', baju: 'Baju' };

  const dariRas = (sp, r) => { const [, v, ear, tail, pat, c, iris, nose] = SEM[sp].ras[r], V = {}; PARAM.forEach((k, i) => V[k] = v[i]); return { sp, ras: r, v: V, ear, tail, pat, c: [...c], iris: iris || '#3a2a20', nose: nose || SEM[sp].hidung, baju: 'polos', seed: 2, cat: {}, tebal: 100, lukis: [] }; };
  /* apa pun yang datang dari luar (kode tempelan, penyimpanan) disaring ke bentuk yang dikenal */
  const MAKS_LUKIS = 90000, HEX = /^#[0-9a-f]{6}$/i;
  function bersih(o) {
    if (!o || !Object.hasOwn(SEM, o.sp)) return null; const S = SEM[o.sp], r = Object.hasOwn(S.ras, o.ras) ? o.ras : S.defaultRas, b = dariRas(o.sp, r), ada = (m, k, d) => typeof k === 'string' && Object.hasOwn(m, k) ? k : d, h = (x, d) => HEX.test(x) ? x : d;
    for (const k of PARAM) if (Number.isFinite(o.v?.[k])) b.v[k] = clamp(o.v[k], 0, 100);
    b.ear = ada(S.telinga, o.ear, b.ear); b.tail = ada(S.ekor, o.tail, b.tail); b.pat = ada(POLA, o.pat, b.pat); b.baju = ada(BAJU, o.baju, 'polos'); b.c = b.c.map((x, i) => h(o.c?.[i], x)); b.iris = h(o.iris, b.iris); b.nose = h(o.nose, b.nose); b.seed = Number.isFinite(o.seed) ? clamp(o.seed, 0, 99) : 2; for (const k of BAGIAN) if (HEX.test(o.cat?.[k])) b.cat[k] = o.cat[k]; if (Number.isFinite(o.tebal)) b.tebal = clamp(o.tebal, 0, 100);
    let sisa = MAKS_LUKIS; if (Array.isArray(o.lukis)) for (const g of o.lukis) { if (!g || typeof g.d !== 'string' || g.d.length > sisa || !/^[A-Za-z0-9+/]+={0,2}$/.test(g.d) || g.d.length % 4 || !(g.c === '' || HEX.test(g.c)) || !Number.isFinite(g.r)) continue; sisa -= g.d.length; b.lukis.push({ c: g.c, r: clamp(g.r, .02, .4), d: g.d }); } return b;
  }
  const bersihFoto = f => { try { if (!f || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f.src) || f.src.length > 900000) return null; const n = x => clamp(+x || 0, 0, 1); return { src: f.src, pin: [0, 1, 2].map(i => f.pin[i].map(n)), bulu: f.bulu.map(n), toon: !!f.toon }; } catch { return null; } };

  const KUNCI = 'kaki-empat-1'; let simpanan = {}; try { simpanan = JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { }
  const mulai0 = window.claude?.hot?.data || simpanan, semula = mulai0.cfg ? mulai0 : simpanan;
  const awal = Spesies.urutan.find(s => SEM[s].addon) || Spesies.urutan[0];
  const st = { sp: Object.hasOwn(SEM, semula.sp) ? semula.sp : awal, cfg: {}, foto: {}, nama: {}, tab: Object.hasOwn(TAB, semula.tab) ? semula.tab : 'ras', suara: semula.suara !== false };
  for (const s of Spesies.urutan) { st.cfg[s] = bersih(semula.cfg?.[s]) || dariRas(s, SEM[s].defaultRas); if (st.cfg[s].sp !== s) st.cfg[s] = dariRas(s, SEM[s].defaultRas); st.foto[s] = bersihFoto(semula.foto?.[s]); st.nama[s] = String(semula.nama?.[s] || '').slice(0, 16); }
  /* penghuni teras: tiap warga punya bentuk, nama, dan foto sendiri */
  const TETANGGA = [['kucing', 'telon', 'Cemong'], ['anjing', 'corgi', 'Molen'], ['kucing', 'hitam', 'Kopi'], ['anjing', 'husky', 'Es Teh'], ['kucing', 'bsh', 'Bakpao'], ['kucing', 'siam', 'Susu'], ['anjing', 'pug', 'Onde'], ['kucing', 'kelabu', 'Abu'], ['anjing', 'dalmatian', 'Tahu'], ['kucing', 'persia', 'Mantu'], ['anjing', 'golden', 'Madu'], ['kucing', 'mainecoon', 'Rendang'], ['anjing', 'shiba', 'Risol'], ['kucing', 'ragdoll', 'Klepon'], ['kelinci', 'dutch', 'Cimol'], ['kelinci', 'hollandlop', 'Wortel'], ['kelinci', 'anggora', 'Kapas']].filter(x => Object.hasOwn(SEM, x[0]));
  const NAMA_BARU = ['Oyen', 'Mochi', 'Kuro', 'Cilok', 'Tempe', 'Lontong', 'Boba', 'Kecap', 'Seblak', 'Nastar', 'Dodol', 'Pempek', 'Cireng', 'Bakso', 'Sate', 'Kerupuk', 'Lemper', 'Terasi', 'Jamu', 'Srikaya', 'Gembul', 'Kunyit'], MAKS = 30;
  st.warga = Array.isArray(semula.warga) ? semula.warga.slice(0, MAKS).map(w => ({ cfg: bersih(w?.cfg), nama: String(w?.nama || '').slice(0, 16), foto: bersihFoto(w?.foto) })).filter(w => w.cfg) : TETANGGA.map(([s, r, n], i) => ({ cfg: Object.assign(dariRas(s, r), { seed: i * 3 + 2, baju: ['polos', 'polos', 'lonceng', 'syal'][i % 4] }), nama: n, foto: null }));
  /* saat mengubah warga, isi editor ditukar dengan warga itu dan hewan utama dititipkan di sini */
  let titip = null, diubah = null, rm = null; const samakan = () => { if (diubah) Object.assign(diubah, { cfg: st.cfg[st.sp], foto: st.foto[st.sp] || null, nama: st.nama[st.sp] || SEM[st.sp].nama }); };
  let tulis, penuhT = 0; const catat = () => { clearTimeout(tulis); tulis = setTimeout(() => { const d = data(); try { localStorage.setItem(KUNCI, JSON.stringify(d)); penuhT = 0; } catch { if (!penuhT) { penuhT = 1; ujar('Penyimpanan browser penuh, perubahan terakhir tidak tersimpan. Hapus beberapa foto dulu.', 6000); } } if (rm && diubah) rm.simpan(diubah); }, 400); };
  const ringkas = f => f ? { src: f.src, pin: f.pin, bulu: f.bulu, toon: f.toon } : null;
  const data = () => { samakan(); const u = titip || st; return { sp: u.sp, cfg: u.cfg, foto: Object.fromEntries(Object.entries(u.foto).map(([k, f]) => [k, ringkas(f)])), nama: u.nama, tab: st.tab, suara: st.suara, warga: st.warga.map(w => ({ cfg: w.cfg, nama: w.nama, foto: ringkas(w.foto) })) }; };
  window.claude?.hot?.snapshot?.(() => data());
  const riwayat = []; const ingat = () => { const j = JSON.stringify([st.sp, st.cfg[st.sp]]); if (riwayat[riwayat.length - 1] !== j) riwayat.push(j); if (riwayat.length > 60) riwayat.shift(); $('urung').disabled = false; };
  const cfg = () => st.cfg[st.sp];

  /* ---------- panggung ---------- */
  let R; try { R = new THREE.WebGLRenderer({ canvas: $('gl'), alpha: true }); } catch (e) { $('ujar').textContent = 'Browser ini tidak bisa menampilkan 3D. Coba nyalakan akselerasi perangkat keras.'; throw e; } R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap; R.setPixelRatio(1);
  const meja = new THREE.Scene(), lampuH = new THREE.HemisphereLight(0xffffff, 0x9a8a80, .6), sun = new THREE.DirectionalLight(0xfff1dd, .56); sun.position.set(3.2, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, far: 14 }); sun.shadow.normalBias = .03; sun.shadow.bias = -.002; meja.add(lampuH, sun);
  { const t = tegel(['#fbf3df', '#b9dcd3', '#f6dfae', '#e6bfa9', '#e9dcc0']), g = new THREE.CylinderGeometry(2.15, 2.15, .16, 40), m = c => new THREE.MeshLambertMaterial(c), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) if (g.attributes.normal.getY(i) > .5) uv.setXY(i, p.getX(i) / .86 + .5, p.getZ(i) / .86 + .5); const o = new THREE.Mesh(g, [m({ color: 0xb59d70 }), m({ map: t }), m({ color: 0x8a744c })]); o.position.y = -.08; o.receiveShadow = true; meja.add(o); }
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 60); let az = .55, el = .24, zoom = 1, spin = true, geser = 0;
  let pet = new Hewan(cfg()); meja.add(pet.root); const hati = []; let teras = null, mode = 'meja', akuTeras = null, W = 1, H = 1;
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches; if (tenang) spin = false;
  const ukur = () => { const r = $('stage').getBoundingClientRect(), px = mode === 'teras' ? (r.width < 700 ? 1.7 : 2) : 2.4; W = Math.max(60, Math.round(r.width / px)); H = Math.max(60, Math.round(r.height / px)); R.setSize(W, H, false); }; new ResizeObserver(ukur).observe($('stage'));

  function terap(ulangThumb) { pet.set(cfg()); pasangFoto(); catat(); }
  function pasangFoto() { const f = st.foto[st.sp]; pet.foto(f && f.tex ? f : null); }
  function muatFoto(s) { const f = st.foto[s]; muatTex(f, () => { if (f === st.foto[st.sp]) { pasangFoto(); if (st.tab === 'foto' && mode === 'meja') gambar(); } }); }
  function muatTex(f, lalu) { if (!f) return; if (f.tex) return lalu(); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); f.tex = new THREE.CanvasTexture(c); f.tex.generateMipmaps = false; f.tex.minFilter = THREE.LinearFilter; f.rasio = im.height / im.width; lalu(); }; im.src = f.src; }

  /* ---------- gambar kecil: hewan yang sama dirender di konteks kedua ---------- */
  const T = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true }); T.setSize(92, 92, false); const ts = new THREE.Scene(), tcam = new THREE.PerspectiveCamera(26, 1, .1, 40); { const s = new THREE.DirectionalLight(0xfff1dd, .42); s.position.set(3, 6, 4); ts.add(new THREE.HemisphereLight(0xffffff, 0x9a8a80, .7), s); }
  const cache = new Map(), antre = []; let jalanAntre = false;
  function thumb(c, fokus, foto) {
    const h = new Hewan(Object.assign({ kasar: 1.25 }, c)); for (let i = 0; i < 40; i++) { h.t = 1; h.pose(.03); } ts.add(h.root); if (foto?.tex) h.foto(foto); const d = h.d, tg = d.Y || h.Y0 + d.bh * .34 + d.hy;
    if (fokus === 'telinga') { tcam.position.set(1.6, tg + .7, d.bl * .47 + 3); tcam.lookAt(0, tg + .16, d.bl * .47 + .1); } else if (fokus === 'ekor') { tcam.position.set(3.4, 1.9, -2.6); tcam.lookAt(0, h.Y0 + .35, -d.bl * .47); }
    else { const u = Math.max(d.bl * .62 + d.hs * .5, (tg + (d.tk || .75) * d.hs) * .62), D = u * 3.6 + 1; tcam.position.set(D * .56, tg * .55 + D * .24, D * .8); tcam.lookAt(0, tg * .56 + .08, .12); }
    T.render(ts, tcam); const url = T.domElement.toDataURL(); ts.remove(h.root); h.bebasVol(); h.root.traverse(o => { o.geometry?.dispose(); if (o.material) o.material.dispose(); }); return url;
  }
  function minta(img, c, fokus, foto) { const k = JSON.stringify([c, fokus, foto?.tex ? [foto.src.length, foto.src.slice(-40), foto.pin, foto.bulu, foto.toon] : 0]); if (cache.has(k)) { img.src = cache.get(k); return; } antre.push([img, c, fokus, k, foto]); if (!jalanAntre) { jalanAntre = true; setTimeout(proses, 30); } }
  function proses() { const q = antre.shift(); if (!q) { jalanAntre = false; return; } if (q[0].isConnected) { const u = thumb(q[1], q[2], q[4]); if (cache.size > 160) cache.clear(); cache.set(q[3], u); q[0].src = u; } setTimeout(proses, q[0].isConnected ? 16 : 0); }

  /* ---------- panel ---------- */
  const kartu = (id, nama, aktif, d) => `<button class="b k" id="${d}-${id}" data-${d}="${id}" aria-pressed="${aktif}"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><span>${nama}</span></button>`;
  const geserS = (k, n) => `<label class="s"><span>${n}</span><input type="range" id="v-${k}" data-v="${k}" min="0" max="100" value="${cfg().v[k]}" style="--p:${cfg().v[k]}%"></label>`;
  const kodeOpsi = { semua: false, foto: true }; let muatYakin = '';
  function buatKode() {
    let o; if (kodeOpsi.semua) { o = Object.assign({ kebun: 1 }, data()); if (!kodeOpsi.foto) { o.foto = {}; o.warga = o.warga.map(w => Object.assign({}, w, { foto: null })); } } else o = Object.assign({}, cfg(), { n: st.nama[st.sp] }, kodeOpsi.foto && st.foto[st.sp] ? { f: ringkas(st.foto[st.sp]) } : {});
    return btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  }
  function muatKode(teks) {
    let o; try { o = JSON.parse(decodeURIComponent(escape(atob(teks.replace(/\s+/g, ''))))); } catch { } const info = x => { $('info').textContent = x; };
    if (o?.kebun) {
      if (!Spesies.urutan.some(q => bersih(o.cfg?.[q]))) return info('Kode itu tidak terbaca. Pastikan tersalin utuh.'); const W = (Array.isArray(o.warga) ? o.warga : []).slice(0, MAKS).map(w => ({ cfg: bersih(w?.cfg), nama: String(w?.nama || '').slice(0, 16) || 'Hewan', foto: bersihFoto(w?.foto) })).filter(w => w.cfg);
      if (muatYakin !== teks) { muatYakin = teks; return info(`Ini mengganti semua hewan di sini dengan ${W.length + 1} hewan dari kode. Tekan Muat sekali lagi untuk lanjut.`); }
      muatYakin = ''; if (diubah) selesaiUbah(); if (rm) tinggalkan(); kosongkan(); riwayat.length = 0; for (const q of Spesies.urutan) { const c = bersih(o.cfg?.[q]); st.cfg[q] = c && c.sp === q ? c : dariRas(q, SEM[q].defaultRas); st.foto[q] = bersihFoto(o.foto?.[q]); st.nama[q] = String(o.nama?.[q] || '').slice(0, 16); } st.warga = W; if (Object.hasOwn(SEM, o.sp)) st.sp = o.sp; terap(); for (const q of Spesies.urutan) muatFoto(q); gambar(); return $('info').textContent = `Seluruh kebun dimuat, ${W.length + 1} hewan.`;
    }
    const n = bersih(o); if (!n) return info('Kode itu tidak terbaca. Pastikan tersalin utuh.'); ingat(); st.sp = n.sp; st.cfg[n.sp] = n; if (o.n) st.nama[n.sp] = String(o.n).slice(0, 16); const f = bersihFoto(o.f); st.foto[n.sp] = f; terap(); if (f) muatFoto(n.sp); gambar(); $('info').textContent = `${st.nama[n.sp] || 'Hewan'} dimuat${f ? ' lengkap dengan fotonya' : ''}.`;
  }
  const asal = () => st.foto[st.sp] ? 'Ikut foto' : 'Ikut corak';
  /* pemilih cat: dipakai di tab Warna (semua bagian) dan di tab bagian masing-masing */
  function catUI(daftar, judul) {
    const c = cfg(), S = SEM[st.sp];
    return `<h3>${judul}</h3><div class="ct">` + daftar.map(k => `<div class="k"><label><input type="color" id="cat-${k}" data-cat="${k}" value="${c.cat[k] || c.c[0]}" class="${c.cat[k] ? '' : 'kosong'}"><span><b>${NAMA_CAT[k]}</b><small>${c.cat[k] ? 'Dicat' : asal()}</small></span></label><button class="b" id="lepas-${k}" data-lepas="${k}" aria-label="Lepas cat ${NAMA_CAT[k].toLowerCase()}" ${c.cat[k] ? '' : 'hidden'}>Lepas</button></div>`).join('') + `</div><label class="s" id="tebalBaris" ${daftar.some(k => c.cat[k]) ? '' : 'hidden'}><span>Tebal cat</span><input type="range" id="tebal" data-tebal="1" min="10" max="100" value="${c.tebal}" style="--p:${c.tebal}%"></label>`;
  }
  function gambar() {
    const S = SEM[st.sp], c = cfg(), isi = $('isi'); antre.length = 0;
    $('sp').innerHTML = Spesies.urutan.map(s => `<button class="b k" id="sp-${s}" data-sp="${s}" aria-pressed="${s === st.sp}">${SEM[s].nama}${SEM[s].addon ? '<small>add-on</small>' : ''}</button>`).join('');
    $('tabs').innerHTML = Object.entries(TAB).map(([k, n]) => `<button class="b k" role="tab" id="tab-${k}" data-tab="${k}" aria-selected="${k === st.tab}">${n}</button>`).join('');
    $('bawah').innerHTML = st.tab === 'lukis' ? Object.keys(ARAH).map(k => `<button class="b k" id="arah-${k}" data-arah="${k}">${k}</button>`).join('') : Object.entries(S.aksi).map(([k, n]) => `<button class="b k" id="aksi-${k}" data-aksi="${k}" aria-pressed="${pet.act === k}">${n}</button>`).join(''); $('nama').value = st.nama[st.sp];
    const t = st.tab, gb = []; let h = '';
    if (t === 'ras') { h = `<h2>Ras ${S.nama.toLowerCase()}</h2><div class="g">` + Object.entries(S.ras).map(([k, r]) => { gb.push([`ras-${k}`, dariRas(st.sp, k)]); return kartu(k, r[0], c.ras === k, 'ras'); }).join('') + '</div>'; }
    if (SLIDER[t]) h = `<h2>${SLIDER[t][0]}</h2>` + Object.entries(SLIDER[t][1]).map(([k, n]) => geserS(k, n)).join('') + catUI({ badan: ['badan', 'perut'], kaki: ['kaki', 'tapak'], kepala: ['kepala'] }[t], 'Cat');
    if (t === 'telinga' || t === 'ekor') { const q = t === 'telinga' ? 'ear' : 'tail'; h = `<h2>${TAB[t]}</h2><div class="g">` + Object.entries(S[t]).map(([k, n]) => { gb.push([`${q}-${k}`, Object.assign({}, c, { [q]: k, baju: 'polos' }), t]); return kartu(k, n, c[q] === k, q); }).join('') + '</div><div style="height:12px"></div>' + geserS(t === 'telinga' ? 'es' : 'tl', t === 'telinga' ? 'Ukuran' : 'Panjang') + catUI(t === 'telinga' ? ['telinga'] : ['ekor', 'ujung'], 'Cat'); }
    if (t === 'baju') h = '<h2>Baju</h2><div class="g">' + Object.entries(NAMA_BAJU).map(([k, n]) => { gb.push([`baju-${k}`, Object.assign({}, c, { baju: k })]); return kartu(k, n, c.baju === k, 'baju'); }).join('') + '</div>';
    if (t === 'warna') h = `<h2>Warna dan pola</h2>${st.foto[st.sp] ? catUI(Object.keys(NAMA_CAT), 'Cat per bagian, di atas foto') + '<h3>Corak</h3><p>Corak dan warna dasar tertutup foto. Hapus foto untuk melihatnya.</p>' : ''}<div class="r">` + Object.entries(NAMA_POLA).map(([k, n]) => `<button class="b k" id="pat-${k}" data-pat="${k}" aria-pressed="${c.pat === k}">${n}</button>`).join('') + `</div><h3>Warna</h3><div class="w3">` + [['c0', 'Dasar', c.c[0]], ['c1', 'Corak', c.c[1]], ['c2', 'Terang', c.c[2]], ['nose', 'Hidung', c.nose]].concat(S.mataCelah || S.warnaMata ? [['iris', 'Mata', c.iris]] : []).map(([k, n, w]) => `<label>${n}<input type="color" id="w-${k}" data-w="${k}" value="${w}"></label>`).join('') + '</div><h3>Letak corak</h3><div class="r"><button class="b k" id="seed">Geser corak</button></div>' + (st.foto[st.sp] ? '' : catUI(Object.keys(NAMA_CAT), 'Cat per bagian'));
    if (t === 'lukis') h = panelLukis(c); siapLukis();
    if (t === 'foto') h = panelFoto(S);
    if (t === 'kode') h = `<h2>Pindahkan hewan</h2><p>Salin kodenya, buka Pet Garden di tempat lain, tempel di sini, lalu tekan Muat.${kodeOpsi.foto ? ' Kode ini berisi foto, jadi kirim ke orang yang kamu percaya saja.' : ''}</p><div class="r" style="margin-bottom:10px"><button class="b k" id="kodeSatu" aria-pressed="${!kodeOpsi.semua}">Hewan ini</button><button class="b k" id="kodeSemua" aria-pressed="${kodeOpsi.semua}">Seluruh kebun</button><button class="b k" id="kodeFoto" aria-pressed="${kodeOpsi.foto}">Dengan foto</button></div><textarea id="teks" spellcheck="false" aria-label="Kode hewan"></textarea><div class="r" style="margin-top:8px"><button class="b k u" id="salin">Salin</button><button class="b k" id="tempelBaru">Kosongkan</button><button class="b k" id="muat">Muat</button></div><p id="info" role="status" style="margin-top:10px"></p>`;
    isi.innerHTML = h; if (t === 'kode') $('teks').value = buatKode();
    for (const [id, cc, f] of gb) minta($(id).querySelector('img'), cc, f); if (t === 'foto') pasangPin(); $('urung').disabled = !riwayat.length;
  }
  const ARAH = { Depan: [0, .12], Kiri: [1.57, .15], Kanan: [-1.57, .15], Belakang: [3.14, .2], Atas: [.4, 1.05] };
  const alat = { hapus: false, w: null, r: 7, sim: true }, warnaKuas = () => alat.w || cfg().c[1];
  function panelLukis(c) {
    const w = warnaKuas(), P = [...new Set([...c.c, c.iris, '#1c1a1f', '#ffffff', '#8b8f98', '#6b4028', '#c4611c', '#f4b52f', '#d7322d', '#ef8fb0', '#2c6fbb', '#1d7f82'].map(x => x.toLowerCase()))].slice(0, 14);
    return `<h2>Lukis corak</h2><p>Coret langsung di badan ${esc(SEM[st.sp].sebut)}. Geser area kosong untuk memutar, atau pakai tombol arah di bawahnya.</p><div class="r"><button class="b k" id="kuas" aria-pressed="${!alat.hapus}">Kuas</button><button class="b k" id="penghapus" aria-pressed="${alat.hapus}">Penghapus</button><button class="b k" id="simetri" aria-pressed="${alat.sim}">Kiri-kanan sama</button></div><h3>Warna</h3><div class="sw2">` + P.map((x, i) => `<button class="k" id="sw-${i}" data-sw="${x}" style="background:${x}" aria-label="Warna ${x}" aria-pressed="${!alat.hapus && x === w.toLowerCase()}"></button>`).join('') + `<label class="b k"><input type="color" id="wk" data-wk="1" value="${w}">Warna lain</label></div><h3>Kuas</h3><label class="s"><span>Ukuran</span><input type="range" id="ukKuas" data-uk="1" min="3" max="25" value="${alat.r}" style="--p:${(alat.r - 3) / .22}%"></label><div class="r" style="margin-top:12px"><button class="b k" id="bersihkan" ${c.lukis.length ? '' : 'disabled'}>Bersihkan semua coretan</button></div>`;
  }
  const melukis = () => st.tab === 'lukis' && mode === 'meja' && !polos;
  function siapLukis() { const l = st.tab === 'lukis'; if (l) { pet.act = 'diam'; pet.t = 1; pet.blinkAt = 2; pet.suka = pet.kesal = 0; dengkur(0); } $('stage').classList.toggle('lukis', l); if (!l) $('kuasLing').hidden = true; if (mode === 'meja') sapa(); }
  let gores = null, akhirG = null;
  function coret(e) {
    const r = $('gl').getBoundingClientRect(), px = pikselKuas() || 8, A = akhirG || [e.clientX, e.clientY], n = Math.min(24, Math.max(1, Math.ceil(Math.hypot(e.clientX - A[0], e.clientY - A[1]) / Math.max(3, px * .45))));
    for (let s = 1; s <= n; s++) {
      if (gores.n >= gores.maks) { ujar('Kanvasnya penuh. Bersihkan sebagian dulu.', 2500); break; } arahkan({ clientX: mix(A[0], e.clientX, s / n), clientY: mix(A[1], e.clientY, s / n) }, cam); const h = pet.titikLukis(ray); if (!h) continue;
      const b = h.q.map(v => Math.round(v * 255)), T = [[h.i, ...b]]; if (alat.sim) T.push([CERMIN[h.i], h.i === 6 || h.i === 7 ? b[0] : 255 - b[0], b[1], b[2]]);
      for (const t of T) { pet.totol(t[0], t[1] / 255, t[2] / 255, t[3] / 255, gores.r, gores.c); gores.a.push(...t); gores.n++; }
    }
    akhirG = [e.clientX, e.clientY]; pet.unggah();
  }
  function selesaiGores() { if (!gores) return; const g = gores; gores = akhirG = null; if (!g.a.length) { riwayat.pop(); $('urung').disabled = !riwayat.length; return; } const c = cfg(); c.lukis = [...c.lukis, { c: g.c, r: g.r, d: totolKe(g.a) }]; pet.lkey = c.lukis.map(q => q.c + q.r + q.d.length + q.d.slice(-12)).join(); catat(); if ($('bersihkan')) $('bersihkan').disabled = false; }
  const pikselKuas = () => alat.r / 100 * $('gl').clientHeight / (2 * Math.tan(cam.fov * Math.PI / 360) * Math.max(1, jr - .4));
  function panelFoto(S) {
    const f = st.foto[st.sp]; if (!f) return `<h2>Pakai foto ${S.sebut}</h2><label id="jatuh" class="k"><input type="file" id="berkas" accept="image/*">Pilih atau seret foto ke sini<span>Paling bagus kalau wajahnya menghadap lurus ke kamera. Foto diproses di perangkat ini saja.</span></label>`;
    return `<h2>Pas-kan tiga pin</h2><div id="fbox"><img id="fimg" alt="Foto yang dipakai" src="${f.src}"><svg id="fsvg" viewBox="0 0 100 ${100 * (f.rasio || 1)}"></svg></div><p>Taruh dua pin di mata dan satu di hidung. Miring atau jauh tidak masalah, posisinya dihitung ulang. Lingkaran Bulu mengambil tekstur untuk badan.</p><div class="r"><button class="b k" id="toon" aria-pressed="${f.toon}">Mata dan hidung kartun</button><button class="b k" id="ganti">Ganti foto</button><button class="b k" id="hapusFoto">Hapus foto</button></div><input type="file" id="berkas" accept="image/*" hidden>`;
  }
  function pasangPin() {
    const f = st.foto[st.sp], sv = $('fsvg'); if (!f || !sv) return; const r = f.rasio || 1, nm = ['Mata', 'Mata', 'Hidung'];
    const lukis = () => { const P = f.pin.map(p => [p[0] * 100, p[1] * 100 * r]), b = [f.bulu[0] * 100, f.bulu[1] * 100 * r, f.bulu[2] * 100]; sv.innerHTML = `<path d="M${P.map(p => p.join(' ')).join('L')}Z" fill="#f4b52f33" stroke="#fff8e8" stroke-width=".6" stroke-dasharray="2 1.4"/><circle class="p" data-i="3" cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill="#1d7f8255" stroke="#fff8e8" stroke-width="1"/><circle class="p" data-i="4" cx="${b[0] + b[2] * .707}" cy="${b[1] + b[2] * .707}" r="2.6" fill="#1d7f82" stroke="#fff8e8" stroke-width=".9"/><text x="${b[0]}" y="${b[1] + 1.4}" text-anchor="middle" font-size="4" font-weight="700" fill="#fff" pointer-events="none">Bulu</text>` + P.map((p, i) => `<g class="p" data-i="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="6" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="2.8" fill="${i < 2 ? '#c4402f' : '#f4b52f'}" stroke="#fff8e8" stroke-width=".9"/><text x="${p[0]}" y="${p[1] - 4.4}" text-anchor="middle" font-size="4" font-weight="700" fill="#fff" stroke="#1f2a2c" stroke-width="1" paint-order="stroke">${nm[i]}</text></g>`).join(''); };
    lukis(); let g = -1; const at = e => { const b = sv.getBoundingClientRect(); return [clamp((e.clientX - b.left) / b.width, 0, 1), clamp((e.clientY - b.top) / b.height, 0, 1)]; };
    sv.onpointerdown = e => { const q = e.target.closest('[data-i]'); if (!q) return; g = +q.dataset.i; sv.setPointerCapture(e.pointerId); e.preventDefault(); };
    sv.onpointermove = e => { if (g < 0) return; const p = at(e); if (g < 3) f.pin[g] = p; else if (g === 3) { f.bulu[0] = p[0]; f.bulu[1] = p[1]; } else f.bulu[2] = clamp(Math.hypot(p[0] - f.bulu[0], (p[1] - f.bulu[1]) * r), .03, .4); lukis(); pasangFoto(); };
    sv.onpointerup = sv.onpointercancel = () => { g = -1; catat(); };
  }
  async function pakaiBerkas(file) {
    if (!file || !file.type.startsWith('image/')) return ujar('Berkas itu bukan gambar.');
    try { const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 640 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); st.foto[st.sp] = { src: c.toDataURL('image/jpeg', .85), pin: [[.38, .45], [.62, .45], [.5, .6]], bulu: [.5, .33, .06], toon: true }; muatFoto(st.sp); spin = false; $('putar').setAttribute('aria-pressed', false); az = .25; } catch { ujar('Foto itu tidak bisa dibuka. Coba format JPG atau PNG.'); }
  }
  $('isi').addEventListener('input', e => { const d = e.target.dataset, c = cfg(); if (d.v) { c.v[d.v] = +e.target.value; e.target.style.setProperty('--p', e.target.value + '%'); terap(); } if (d.w) { if (d.w[0] === 'c') c.c[+d.w[1]] = e.target.value; else c[d.w] = e.target.value; terap(); }
    if (d.uk) { alat.r = +e.target.value; e.target.style.setProperty('--p', (alat.r - 3) / .22 + '%'); }
    if (d.wk) { alat.w = e.target.value; alat.hapus = false; $('kuas').setAttribute('aria-pressed', true); $('penghapus').setAttribute('aria-pressed', false); for (const q of $('isi').querySelectorAll('[data-sw]')) q.setAttribute('aria-pressed', false); }
    if (d.tebal) { c.tebal = +e.target.value; e.target.style.setProperty('--p', e.target.value + '%'); terap(); }
    if (d.cat) { c.cat[d.cat] = e.target.value; e.target.className = ''; e.target.parentNode.querySelector('small').textContent = 'Dicat'; $('lepas-' + d.cat).hidden = false; $('tebalBaris').hidden = false; terap(); } });
  $('isi').addEventListener('click', e => { if (e.target.dataset.cat || e.target.dataset.w) ingat(); }, true);
  $('isi').addEventListener('pointerdown', e => { if (e.target.dataset.v || e.target.dataset.w || e.target.dataset.tebal) ingat(); }); $('isi').addEventListener('keydown', e => { if ((e.target.dataset.v || e.target.dataset.tebal) && /Arrow|Page|Home|End/.test(e.key)) ingat(); });
  $('isi').addEventListener('change', e => { if (e.target.id === 'berkas') pakaiBerkas(e.target.files[0]); });
  $('isi').addEventListener('dragover', e => e.preventDefault()); $('isi').addEventListener('drop', e => { e.preventDefault(); if (st.tab === 'foto') pakaiBerkas(e.dataTransfer.files[0]); });
  $('isi').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, c = cfg();
    if (d.ras) { ingat(); const n = dariRas(st.sp, d.ras); n.baju = c.baju; if (st.foto[st.sp]) { n.cat = c.cat; n.tebal = c.tebal; } n.lukis = c.lukis; st.cfg[st.sp] = n; }
    else if (d.lepas) { ingat(); delete c.cat[d.lepas]; }
    else if (d.ear || d.tail || d.baju || d.pat) { ingat(); for (const k of ['ear', 'tail', 'baju', 'pat']) if (d[k]) c[k] = d[k]; if (d.tail) az = 2.3; }
    else if (d.sw) { alat.w = d.sw; alat.hapus = false; } else if (b.id === 'kuas') alat.hapus = false; else if (b.id === 'penghapus') alat.hapus = true; else if (b.id === 'simetri') alat.sim = !alat.sim;
    else if (b.id === 'bersihkan') { ingat(); c.lukis = []; }
    else if (b.id === 'seed') { ingat(); c.seed = (c.seed + 1.7) % 90; }
    else if (b.id === 'ganti') return $('berkas').click(); else if (b.id === 'hapusFoto') st.foto[st.sp] = null; else if (b.id === 'toon') st.foto[st.sp].toon = !st.foto[st.sp].toon;
    else if (b.id === 'salin') { try { await navigator.clipboard.writeText($('teks').value); $('info').textContent = 'Kode tersalin.'; } catch { $('teks').select(); $('info').textContent = 'Kodenya sudah dipilih, salin dengan Ctrl+C.'; } return; }
    else if (b.id === 'muat') return muatKode($('teks').value); else if (b.id === 'tempelBaru') { $('teks').value = ''; return $('teks').focus(); }
    else if (b.id === 'kodeSatu' || b.id === 'kodeSemua') kodeOpsi.semua = b.id === 'kodeSemua'; else if (b.id === 'kodeFoto') kodeOpsi.foto = !kodeOpsi.foto; else return;
    const fk = b.id; terap(); gambar(); ($(fk)?.offsetParent ? $(fk) : $('cat-' + d.lepas))?.focus({ preventScroll: true });
  });
  $('tabs').addEventListener('click', e => { const k = e.target.closest('[data-tab]')?.dataset.tab; if (!k) return; st.tab = k; gambar(); $('isi').scrollTop = 0; $('tab-' + k).focus({ preventScroll: true }); $('tab-' + k).scrollIntoView({ block: 'nearest', inline: 'nearest' }); catat(); });
  $('sp').addEventListener('click', e => { const s = e.target.closest('[data-sp]')?.dataset.sp; if (!s || s === st.sp) return; st.sp = s; pet.act = 'diam'; sabar = 0; if (st.tab === 'kode') st.tab = 'ras'; terap(); gambar(); sapa(); $('sp-' + s).focus(); });
  $('bawah').addEventListener('click', e => { const q = e.target.closest('[data-arah]')?.dataset.arah; if (q) { [az, el] = ARAH[q]; spin = false; $('putar').setAttribute('aria-pressed', false); return; } const a = e.target.closest('[data-aksi]')?.dataset.aksi; if (!a) return; pet.act = a; for (const b of $('bawah').children) b.setAttribute('aria-pressed', b.dataset.aksi === a); });
  $('nama').addEventListener('input', e => { st.nama[st.sp] = e.target.value; if (diubah) { samakan(); sapa(); } catat(); });
  $('putar').onclick = e => { spin = !spin; e.currentTarget.setAttribute('aria-pressed', spin); };
  $('suara').onclick = e => { st.suara = !st.suara; e.currentTarget.setAttribute('aria-pressed', st.suara); if (!st.suara) dengkur(0); catat(); }; $('suara').setAttribute('aria-pressed', st.suara);
  $('kode').onclick = () => { st.tab = 'kode'; gambar(); };
  $('urung').onclick = () => { const j = riwayat.pop(); if (!j) return; const [s, c] = JSON.parse(j); st.sp = s; st.cfg[s] = c; terap(); gambar(); };
  $('acak').onclick = () => { ingat(); const S = SEM[st.sp], n = dariRas(st.sp, acakIdx(Object.keys(S.ras))); for (const k of PARAM) n.v[k] = clamp(Math.round(n.v[k] + (Math.random() - .5) * 44), 0, 100); n.ear = acakIdx(Object.keys(S.telinga)); n.tail = acakIdx(Object.keys(S.ekor)); const w = dariRas(st.sp, acakIdx(Object.keys(S.ras))); n.pat = w.pat; n.c = w.c; n.iris = w.iris; n.nose = w.nose; n.seed = Math.random() * 80; n.baju = acakIdx(Object.keys(BAJU)); n.ras = ''; if (st.foto[st.sp]) { n.cat = cfg().cat; n.tebal = cfg().tebal; n.lukis = cfg().lukis; } st.cfg[st.sp] = n; terap(); gambar(); };

  /* ---------- simpan gambar ---------- */
  let unduh = null; if (window.claude?.use) window.claude.use('downloads').then(d => { unduh = d; }).catch(() => { });
  $('simpan').onclick = async () => {
    const px = 270, k = 4, c = document.createElement('canvas'); c.width = c.height = px * k; if (pet.bajuMesh) pet.bajuMesh.visible = true; if (pet.leher) pet.leher.visible = true; R.setSize(px, px, false); atur(1); cam.updateProjectionMatrix(); R.render(meja, cam); const g = c.getContext('2d'); const w = g.createLinearGradient(0, 0, 0, px * k); w.addColorStop(0, '#8fd3dd'); w.addColorStop(1, '#d9f0dc'); g.fillStyle = w; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.drawImage(R.domElement, 0, 0, c.width, c.height); ukur();
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), nm = (st.nama[st.sp] || SEM[st.sp].nama).replace(/[^\p{L}\p{N} _-]/gu, '') || 'hewan';
    if (!window.claude?.use) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nm + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return ujar('Gambar tersimpan.'); }
    if (!unduh) return ujar('Unduhan tidak tersedia di tampilan ini. Buka halamannya langsung di Claude.');
    try { await unduh.save({ filename: nm + '.png', data: blob }); ujar('Gambar tersimpan.'); } catch { ujar('Gambar belum disimpan.'); }
  };

  /* ---------- suara ---------- */
  let ac, gd; function dengkur(v) { if (!ac && v > 0 && st.suara) { try { ac = new AudioContext(); const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) { q = q * .96 + (Math.random() * 2 - 1) * .2; d[i] = q; } const s = ac.createBufferSource(); s.buffer = n; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340; const am = ac.createGain(); am.gain.value = .5; const lfo = ac.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 25; const lg = ac.createGain(); lg.gain.value = .5; lfo.connect(lg).connect(am.gain); gd = ac.createGain(); gd.gain.value = 0; s.connect(f).connect(am).connect(gd).connect(ac.destination); s.start(); lfo.start(); } catch { ac = null; } } if (gd) gd.gain.setTargetAtTime(st.suara ? v : 0, ac.currentTime, .15); }
  function bunyi(id) { if (!st.suara || !ac) return; const kucing = id === 'kucing'; if (id === 'kelinci') { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(980, t); o.frequency.linearRampToValueAtTime(1320, t + .05); o.frequency.linearRampToValueAtTime(860, t + .13); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .02); g.gain.linearRampToValueAtTime(0, t + .14); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .15); return; } const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime; o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2; if (kucing) { o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(780, t + .12); o.frequency.linearRampToValueAtTime(470, t + .42); f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1900, t + .15); f.frequency.linearRampToValueAtTime(800, t + .42); } else { o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(130, t + .13); f.frequency.value = 700; } const L = kucing ? .45 : .15; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.14, t + .03); g.gain.linearRampToValueAtTime(0, t + L); o.connect(f).connect(g).connect(ac.destination); o.start(t); o.stop(t + L); }

  /* ---------- sentuhan ---------- */
  let ujarT; function ujar(s, lama = 3500) { $('ujar').textContent = s; $('ujar').hidden = false; clearTimeout(ujarT); if (lama) ujarT = setTimeout(() => mode === 'meja' ? sapa() : ($('ujar').hidden = true), lama); }
  const sapa = () => ujar(melukis() ? 'Coret langsung di badannya' : diubah ? `Mengubah ${diubah.nama}` : `Elus ${SEM[st.sp].sebut}`, 0);
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(); let sabar = 0, elus = false, kenaTadi = false, tarik = null, jalanE = 0, tunjuk = null;
  const arahkan = (e, c) => { const r = $('gl').getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(nd, c); };
  const kena = p => ray.intersectObjects([p.bm, p.hmesh, ...p.legs.map(l => l.leg)], false)[0];
  function beriHati(pt, n) { for (let i = 0; i < n; i++) { const s = emo('hati', '#ff5a7a'); s.scale.set(.3, .27, 1); s.position.copy(pt).add(new THREE.Vector3((Math.random() - .5) * .5, .15 + Math.random() * .2, .1)); s.userData.umur = -i * .09; meja.add(s); hati.push(s); } }
  function belai(k, pt) {
    if (pet.kesal > 0) return; pet.suka = 1.3; sabar += k; if (Math.random() < k * 1.1) beriHati(pt, 1); const S = pet.S;
    if (S.batasSabar) { dengkur(S.id === 'kucing' ? .75 : .22); if (sabar > S.batasSabar) { pet.suka = 0; pet.kesal = 4.5; sabar = 0; dengkur(0); bunyi(S.id); ujar(S.kata.kesal, 4500); } else ujar(sabar > S.batasSabar * .65 ? S.kata.gelisah : S.kata.puas, 1600); } else ujar(S.kata.puas, 1600);
  }
  const G = $('gl'), jari = new Map(); let cubit = null; G.addEventListener('contextmenu', e => e.preventDefault());
  const ukurCubit = () => { const [a, b] = [...jari.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  G.addEventListener('pointerdown', e => {
    jari.set(e.pointerId, { x: e.clientX, y: e.clientY }); G.setPointerCapture(e.pointerId);
    if (jari.size === 2) { cubit = ukurCubit(); tarik = null; elus = false; kenaTadi = true; if (gores) { gores = akhirG = null; riwayat.pop(); $('urung').disabled = !riwayat.length; pet.lukisUlang(cfg().lukis, true); } return; } if (jari.size > 2) return; kenaTadi = false; tarik = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, putar: e.button === 2 || e.shiftKey }; jalanE = 0;
    if (melukis()) { arahkan(e, cam); if (pet.titikLukis(ray)) { ingat(); const pakai = cfg().lukis.reduce((s, g) => s + g.d.length, 0); gores = { c: alat.hapus ? '' : warnaKuas(), r: alat.r / 100, a: [], n: 0, maks: (MAKS_LUKIS - pakai) / 5.34 - 2 }; akhirG = null; coret(e); } return; }
    if (mode === 'meja') { arahkan(e, cam); const h = kena(pet); elus = kenaTadi = !!h; if (h) { if (!ac) dengkur(.001); if (pet.kesal > 0) ujar('Belum mau dielus.', 1500); else { beriHati(h.point, 3); belai(.8, h.point); if (!pet.S.batasSabar) bunyi(pet.S.id); } } }
  });
  G.addEventListener('pointermove', e => {
    if (jari.has(e.pointerId)) jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cubit) { if (jari.size < 2) return; const q = ukurCubit(), k = cubit.d / q.d, s = Math.atan2(Math.sin(q.s - cubit.s), Math.cos(q.s - cubit.s)); if (mode === 'teras') { teras.jarak = clamp(teras.jarak * k, .3, 3.2); teras.az += s; teras.geser(q.x - cubit.x, q.y - cubit.y, G.clientHeight); } else { zoom = clamp(zoom * k, .45, 1.6); az -= (q.x - cubit.x) * .009; el = clamp(el + (q.y - cubit.y) * .006, -.05, 1.1); } cubit = q; return; }
    const r = G.getBoundingClientRect(); tunjuk = [(e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1]; if (melukis()) { const L = $('kuasLing'), D = Math.max(6, pikselKuas() * 2); L.hidden = e.pointerType === 'touch'; L.style.width = L.style.height = D + 'px'; L.style.transform = `translate(${e.clientX - r.left - D / 2}px,${e.clientY - r.top - D / 2}px)`; if (gores) { for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) coret(q); return; } }
    if (!tarik) return; const dx = e.clientX - tarik.x, dy = e.clientY - tarik.y; tarik.x = e.clientX; tarik.y = e.clientY;
    if (mode === 'teras') { if (tarik.putar) teras.az -= dx * .006; else if (Math.hypot(e.clientX - tarik.x0, e.clientY - tarik.y0) > 6) teras.geser(dx, dy, G.clientHeight); return; }
    if (elus) { arahkan(e, cam); const h = kena(pet); if (h) belai(Math.min(.12, Math.hypot(dx, dy) * .006), h.point); } else { az -= dx * .009; el = clamp(el + dy * .006, -.05, 1.1); geser = 1.5; }
  });
  const lepas = e => { jari.delete(e.pointerId); if (cubit) { if (!jari.size) cubit = null; tarik = null; return; } if (mode === 'teras' && tarik && e.type === 'pointerup' && Math.hypot(e.clientX - tarik.x0, e.clientY - tarik.y0) < 7) ketukTeras(e); tarik = null; elus = false; selesaiGores(); }; G.addEventListener('pointerup', lepas); G.addEventListener('pointercancel', lepas); G.addEventListener('pointerleave', () => { tunjuk = null; $('kuasLing').hidden = true; });
  G.addEventListener('wheel', e => { e.preventDefault(); const k = Math.exp(e.deltaY * .001); if (mode === 'teras') teras.jarak = clamp(teras.jarak * k, .3, 3.2); else zoom = clamp(zoom * k, .55, 1.6); }, { passive: false });

  /* ---------- teras ---------- */
  let pilih = null, pulang = null, pulangT;
  const kasar = w => Object.assign({}, w.cfg, { kasar: 1.3 }), agenDari = w => teras?.agen.find(a => a.w === w), fotoWarga = (A, w) => { A.pet.foto(null); muatTex(w.foto, () => A.pet.foto(w.foto)); };
  function datangkan(w) { const A = teras.tambah(new Hewan(kasar(w)), w.nama); A.w = w; fotoWarga(A, w); return A; }
  function bar() {
    const b = $('bar'), T = (id, t, u) => `<button class="b k${u ? ' u' : ''}" id="${id}">${t}</button>`; $('label').textContent = (pilih || akuTeras)?.nama || ''; const boleh = pilih && (!rm || Lan.bolehTulis && (pilih.w?.oleh === Lan.aku || Lan.pemilik || Lan.awan && rm.oleh === Lan.aku)), penuh = rm ? rm.w.size >= MAKS_ROOM || !Lan.bolehTulis : st.warga.length >= MAKS;
    b.innerHTML = pulang ? '<span class="n k"></span>' + T('batal', 'Batalkan') : pilih ? '<span class="n k"></span>' + (boleh ? T('ubahW', 'Ubah', 1) : '') + T('ikutW', teras.ikut === pilih ? 'Berhenti ikuti' : 'Ikuti') + (pilih.milik || !boleh ? '' : T('usirW', 'Keluarkan')) + T('lepasW', 'Tutup') : penuh ? '' : T('tambahW', 'Tambah hewan');
    if (pulang || pilih) b.firstChild.textContent = pulang ? pulang.w.nama + ' pulang' : pilih.nama; if (rm && pilih?.w) { const A = pilih, el = b.firstChild; Lan.namaDari(A.w.oleh, A.w.punya).then(n => { if (el.isConnected) el.textContent = `${A.nama} · punya ${n}`; }); }
  }
  function ubahWarga(w) { samakan(); titip = { sp: st.sp, cfg: st.cfg, foto: st.foto, nama: st.nama }; diubah = w; const s = w.cfg.sp; riwayat.length = 0; st.sp = s; st.cfg = {}; st.foto = {}; st.nama = {}; for (const q of Spesies.urutan) { st.cfg[q] = q === s ? w.cfg : dariRas(q, SEM[q].defaultRas); st.foto[q] = q === s ? w.foto : null; st.nama[q] = w.nama; } if (st.tab === 'kode') st.tab = 'ras'; terap(); muatFoto(s); labelTeras(); }
  function selesaiUbah() { if (!diubah) return null; samakan(); const w = diubah; diubah = null; Object.assign(st, titip); titip = null; riwayat.length = 0; const A = agenDari(w); if (A) { A.nama = w.nama; A.pet.set(kasar(w)); fotoWarga(A, w); teras.bersih(A); A.kejar = 0; A.mau = 'duduk'; A.sisa = 2.5; } labelTeras(); terap(); if (rm && w.id) rm.simpan(w); return A; }
  const labelTeras = () => $('keTeras').textContent = diubah ? 'Selesai' : rm ? 'Ke room' : 'Ke teras';
  $('bar').addEventListener('click', e => {
    const id = e.target.closest('button')?.id; if (!id) return;
    if (id === 'ubahW') { const w = pilih.w; if (rm && rm.milikUtama(w)) { if (st.sp !== w.cfg.sp) { st.sp = w.cfg.sp; terap(); } } else if (!pilih.milik) ubahWarga(w); location.hash = 'meja'; rute(); return; }
    if (id === 'ikutW') { teras.ikut = teras.ikut === pilih ? null : pilih; if (teras.ikut) teras.jarak = Math.min(teras.jarak, .62); }
    if (id === 'usirW') { if (teras.ikut === pilih) teras.ikut = null; const w = pilih.w, i = st.warga.indexOf(w); if (rm) rm.hapus(w); else st.warga.splice(i, 1); teras.agen = teras.agen.filter(a => a !== pilih); teras.scene.remove(pilih.pet.root); pulang = { w, i, A: pilih }; pilih = null; clearTimeout(pulangT); pulangT = setTimeout(() => { pulang = null; bar(); }, 7000); catat(); }
    else if (id === 'batal') { if (rm) { rm.w.set(pulang.w.id, pulang.w); rm.simpan(pulang.w); } else st.warga.splice(pulang.i, 0, pulang.w); teras.agen.push(pulang.A); teras.scene.add(pulang.A.pet.root); pulang = null; clearTimeout(pulangT); catat(); }
    else if (id === 'lepasW') pilih = null;
    else if (id === 'tambahW') { const s = acakIdx(Spesies.urutan), pakai = (rm ? [...rm.w.values()] : st.warga).map(w => w.nama), n = NAMA_BARU.filter(x => !pakai.includes(x)), w = { cfg: Object.assign(dariRas(s, acakIdx(Object.keys(SEM[s].ras))), { seed: Math.random() * 80 }), nama: acakIdx(n.length ? n : NAMA_BARU), foto: null }; if (rm) { w.id = idAcak(); w.oleh = Lan.aku; rm.w.set(w.id, w); rm.simpan(w); } else st.warga.push(w); pilih = datangkan(w); [pilih.x, pilih.z] = teras.nabrak(teras.fokus.x, teras.fokus.z) ? teras.titikBebas(teras.fokus) : [teras.fokus.x, teras.fokus.z]; teras.emosi(pilih, 'hati', '#ff5a7a', 3); ujar(w.nama + ' datang. Ubah kalau mau bentuk lain.', 3500); catat(); }
    bar(); $('bar').querySelector('button')?.focus({ preventScroll: true });
  });
  function masukTeras() {
    if (mode === 'teras') return; if (pet.bajuMesh) pet.bajuMesh.visible = true; if (pet.leher) pet.leher.visible = true; const baru = selesaiUbah(); mode = 'teras'; document.body.classList.add('teras'); dengkur(0); if (!teras) { teras = new Teras(); teras.padaEmo = (A, n, w, j) => { if (rm?.net && !teras.pasif && A.w?.id) rm.net.emit('emo', [A.w.id, n, w, j]).catch(() => { }); }; const j = new Date().getHours(); malam(j < 6 || j >= 18); } else malam(teras.gelap);
    isiTeras(); pilih = baru; bar(); rm?.tampil(true); if (!baru) { teras.fokus.set(0, 0, .8); teras.ikut = teras.terbang = null; } ujar(matchMedia('(pointer:coarse)').matches ? 'Geser untuk jalan-jalan, cubit untuk zoom, putar dua jari untuk berkeliling' : 'Geser untuk jalan-jalan, scroll untuk zoom, klik kanan sambil geser untuk memutar', 7000); ukur();
  }
  /* isi teras dari sumber yang aktif: teras sendiri atau room */
  function isiTeras() {
    meja.remove(pet.root); if (rm) { akuTeras = null; for (const w of rm.w.values()) if (!agenDari(w)) datangkan(w); utamaKeRoom(); return; }
    [...st.warga].forEach((w, i) => setTimeout(() => { if (!rm && st.warga.includes(w) && !agenDari(w)) datangkan(w); }, 120 + i * 90)); akuTeras = teras.tambah(pet, st.nama[st.sp] || SEM[st.sp].nama, true);
  }
  function kosongkan() { if (!teras) return; teras.buangMilik(); for (const A of teras.agen) lepasAgen(A); teras.agen = []; akuTeras = pilih = pulang = null; teras.laser = teras.ikut = null; teras.pasif = false; }
  function lepasAgen(A) { teras.scene.remove(A.pet.root); A.pet.bebasVol(); A.pet.root.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }

  /* ---------- room ---------- */
  const MAKS_ROOM = 24;
  function utamaKeRoom() {
    if (!rm || diubah || !Lan.bolehTulis || mode !== 'teras' || !rm.siap && !rm.w.size) return; let w = rm.w.get(rm.pilihUtama(st.sp)); if (!w && (!rm.siap || rm.w.size >= MAKS_ROOM)) return; const baru = !w; if (baru) { w = { id: rm.utamaId, oleh: Lan.aku }; rm.w.set(w.id, w); }
    Object.assign(w, { cfg: JSON.parse(JSON.stringify(st.cfg[st.sp])), nama: st.nama[st.sp] || SEM[st.sp].nama, foto: st.foto[st.sp] || null }); const A = agenDari(w); if (A) { A.nama = w.nama; A.pet.set(kasar(w)); fotoWarga(A, w); } else { const N = datangkan(w); N.x = .6; N.z = 1.4; } rm.simpan(w);
  }
  const kaitRoom = r => ({
    info() { if (rm !== r) return; if (Lan.awan && r.oleh && r.catat !== r.nama) { r.catat = r.nama; Awan.ingat(r.id, r.nama); } if (r.siap && !r.disapa) { r.disapa = true; if (mode === 'teras') ujar(`Kamu di room ${r.nama}`, 3000); } const t = r.net ? `${r.nama} · ${r.orang()} orang` : r.nama; if (r.siap && !diubah && mode === 'teras' && !r.w.has(r.pilihUtama(st.sp)) && !r.buang.has(r.utamaId)) utamaKeRoom(); if ($('room').textContent !== t) { $('room').textContent = t; if (!$('dlg').hidden) dialog(); } if (r.jml !== r.w.size) { r.jml = r.w.size; if (mode === 'teras' && !pilih && !pulang) bar(); } },
    normal: d => JSON.stringify([bersih(d.cfg), bersihFoto(d.foto), String(d.nama || '').slice(0, 16) || 'Hewan', String(d.oleh || ''), String(d.punya || '').slice(0, 16)]),
    terima(id, d) {
      if (rm !== r || !d || r.buang.has(id)) return; const cfg = bersih(d.cfg), foto = bersihFoto(d.foto), nama = String(d.nama || '').slice(0, 16) || 'Hewan', oleh = String(d.oleh || ''); if (!cfg) return; let w = r.w.get(id); const j = r.kait.normal(d);
      if (w && (w.masuk === j || w === diubah || w.belum || w.jalan)) return; if (!w && r.w.size >= MAKS_ROOM + 6) return;
      const baru = !w; if (baru) { w = { id }; r.w.set(id, w); } Object.assign(w, { cfg, foto, nama, oleh, masuk: j, punya: String(d.punya || '').slice(0, 16) }); if (!teras || mode !== 'teras' && baru) return; const A = agenDari(w); if (A) { A.nama = nama; A.pet.set(kasar(w)); fotoWarga(A, w); if (pilih === A) bar(); } else { const N = datangkan(w); if (r.siap) { teras.emosi(N, 'hati', '#ff5a7a', 3, true); if (oleh !== Lan.aku) Lan.namaDari(oleh, w.punya).then(n => { if (rm === r && mode === 'teras') ujar(`${nama} datang, dibawa ${n}`, 3500); }); } }
    },
    pergi(w) { const A = agenDari(w); if (!A) return; teras.agen = teras.agen.filter(a => a !== A); lepasAgen(A); if (teras.ikut === A) teras.ikut = null; if (pilih === A) { pilih = null; bar(); } if (diubah === w) { ujar('Hewan ini baru saja dikeluarkan dari room.', 4000); } },
    aksi(d) {
      if (rm !== r || mode !== 'teras' || !d || typeof d !== 'object') return; const a = v => Number.isFinite(v) ? clamp(v, -60, 60) : 0;
      if (d.t === 'pakan') tabur(a(d.x), a(d.z)); if (d.t === 'sapa') { const A = teras.agen.find(q => q.w?.id === d.k); if (A) sapaHewan(A); } if (teras.pasif) return; if (d.t === 'laser' && !teras.nabrak(a(d.x), a(d.z))) nyalaLaser(a(d.x), a(d.z)); if (d.t === 'bola') teras.tendang(a(d.x), a(d.z), 7);
    },
    emo(d) { if (rm !== r || mode !== 'teras' || !Array.isArray(d) || !Object.hasOwn(PIX, d[1]) || !HEX.test(d[2])) return; const A = teras.agen.find(q => q.w?.id === d[0]); if (A) teras.emosi(A, d[1], d[2], clamp(d[3] | 0, 1, 5), true); },
    gagal(e) { if (rm !== r) return; if (e?.code === 'invalid_argument') { Lan.bolehTulis = false; ujar('Kamu bisa menonton, tapi belum diberi izin menambah hewan di sini.', 5000); if (mode === 'teras') bar(); } else ujar(e?.code === 'quota_exceeded' ? 'Penyimpanan room penuh. Keluarkan beberapa hewan dulu.' : 'Perubahan belum tersimpan ke room. Coba lagi sebentar.', 5000); },
    putus() { if (rm === r) ujar('Sambungan ke room terputus. Muat ulang halaman untuk mencoba lagi.', 6000); },
    hilang() { if (rm === r && !r.baru) { ujar('Room ini sudah tidak ada.', 4000); if (Lan.awan) Awan.lupa(r.id); tinggalkan(); location.hash = 'teras'; rute(); } }
  });
  let menuju = null; async function masukRoom(id, baru) {
    if (rm?.id === id) return masukTeras(); if (menuju === id) return; menuju = id; ujar('Menyambung ke room…', 0); const ok = await Lan.sambung(); if (menuju !== id) return; menuju = null;
    if (!ok) { ujar(window.claude?.use ? 'Room butuh dibuka di Claude dalam keadaan masuk akun.' : 'Belum bisa menyambung ke server room. Cek internetmu, lalu coba lagi.', 6000); if (mode !== 'teras') { location.hash = 'teras'; rute(); } return; }
    if (diubah) selesaiUbah(); tinggalkan(true); document.body.dataset.room = id; const r = rm = new RoomHewan(id, null); r.kait = kaitRoom(r); r.baru = !!baru; labelTeras(); $('room').textContent = r.nama; if (mode === 'teras') { kosongkan(); isiTeras(); bar(); r.tampil(true); } else { kosongkan(); masukTeras(); } r.hidup = true; r.buka();
  }
  function tinggalkan(diamSaja) { if (!rm) return; const r = rm; if (diubah) selesaiUbah(); rm = null; delete document.body.dataset.room; r.keluar(); kosongkan(); labelTeras(); $('room').textContent = 'Room'; if (mode === 'teras' && !diamSaja) { isiTeras(); bar(); } }
  document.addEventListener('visibilitychange', () => rm?.tampil(mode === 'teras'));
  /* dialog room */
  let daftar = null, stopDaftar = null, hapusYakin = false;
  function bukaDialog(v) { $('dlg').hidden = !v; if (!v) { stopDaftar?.(); stopDaftar = null; hapusYakin = false; $('room').focus({ preventScroll: true }); return; } dialog(); Lan.sambung().then(ok => { Lan.gagalSambung = !ok; if ($('dlg').hidden) return; dialog(); if (ok && !stopDaftar) stopDaftar = Lan.db.collection('rooms').limit(50).onSnapshot(s => { daftar = s.docs.map(d => ({ id: d.id, nama: String(d.data().nama || 'Room').slice(0, 24), t: +d.data().t || 0 })).filter(d => /^[a-z0-9]{4,12}$/.test(d.id)).sort((a, b) => b.t - a.t); dialog(); }, () => { daftar = daftar || []; dialog(); }); }); }
  const linkRoom = () => location.origin + location.pathname + '#room-' + rm.id, isianPanggilan = () => '<label for="panggilan">Nama panggilanmu</label><div class="r" style="margin-bottom:14px"><input id="panggilan" class="k" maxlength="16" placeholder="Biar temanmu tahu ini hewan siapa" autocomplete="off"></div>';
  $('dlg').addEventListener('change', e => { if (e.target.id !== 'panggilan') return; Lan.panggilan = e.target.value.trim().slice(0, 16); try { localStorage.setItem('pet-garden-panggilan', Lan.panggilan); } catch { } if (rm) for (const w of rm.w.values()) if (w.oleh === Lan.aku) { w.punya = Lan.panggilan; rm.simpan(w); } });
  function dialog() {
    const D = $('dlgIsi'), fokus = document.activeElement?.id, tulisan = $('namaRoom')?.value, tp = $('panggilan')?.value; let h = '';
    if (rm) { h = `<h2></h2><p>${Lan.awan ? 'Kirim link ini ke temanmu. Begitu dibuka, hewannya langsung ikut masuk. Siapa pun yang punya link bisa masuk dan melihat foto hewan di sini.' : 'Undang teman lewat tombol Share di halaman ini, lalu kirim tautannya. Saat mereka memilih room ini, hewannya muncul di sini juga.'}</p>${Lan.awan ? '<div class="r" style="margin-bottom:12px"><input id="linkRoom" class="k" readonly aria-label="Link room"><button class="b k u" id="salinLink">Salin link</button></div>' + isianPanggilan() : ''}<div class="r"><button class="b k" id="keluarRoom">Kembali ke terasku</button>${Lan.bolehTulis && (rm.oleh === Lan.aku || Lan.pemilik) ? `<button class="b k" id="hapusRoom">${hapusYakin ? 'Yakin? Semua hewannya hilang' : 'Hapus room'}</button>` : ''}</div>`; }
    else if (!Lan.db) h = `<h2>Room bareng teman</h2><p>${Lan.gagalSambung ? (window.claude?.use ? 'Room hanya jalan kalau halaman ini dibuka di Claude dalam keadaan masuk akun.' : 'Belum bisa menyambung ke server room. Cek internetmu, lalu tutup dan buka lagi.') : 'Menyambung…'}</p>`;
    else h = `<h2>Room bareng teman</h2><p>Hewan semua orang main di satu teras. Yang ikut terlihat: bentuk, coretan, nama, dan foto hewanmu.</p>${Lan.awan ? isianPanggilan() : ''}${daftar === null ? '<p>Memuat daftar room…</p>' : daftar.length ? '<div id="daftarRoom">' + daftar.map((_, i) => `<button class="b k" id="r-${i}" data-room="${i}"></button>`).join('') + '</div>' : Lan.awan ? '' : '<p>Belum ada room. Buat yang pertama.</p>'}${Lan.bolehTulis ? '<form id="buatRoom"><label for="namaRoom">Nama room baru</label><div class="r"><input id="namaRoom" class="k" maxlength="24" placeholder="Kos Melati" autocomplete="off"><button class="b k u" id="buatTombol">Buat</button></div></form>' : '<p>Aksesmu hanya untuk menonton, jadi kamu bisa masuk tapi belum bisa menambah hewan.</p>'}`;
    D.innerHTML = h; if ($('panggilan')) $('panggilan').value = tp ?? Lan.panggilan; if ($('linkRoom')) $('linkRoom').value = linkRoom(); if (rm) D.querySelector('h2').textContent = rm.nama; else daftar?.forEach((d, i) => { const b = $('r-' + i); if (b) b.textContent = d.nama; }); if (tulisan && $('namaRoom')) $('namaRoom').value = tulisan; if (fokus && fokus !== 'room') $(fokus)?.focus({ preventScroll: true });
  }
  if (!window.claude?.use && !window.Awan) $('room').hidden = true;
  $('room').onclick = () => bukaDialog($('dlg').hidden); $('tutupDlg').onclick = () => bukaDialog(false);
  $('dlg').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.room) { const d = daftar[+b.dataset.room]; bukaDialog(false); location.hash = 'room-' + d.id; rute(); }
    if (b.id === 'salinLink') { try { await navigator.clipboard.writeText(linkRoom()); b.textContent = 'Tersalin'; } catch { $('linkRoom').select(); } return; }
    if (b.id === 'keluarRoom') { bukaDialog(false); tinggalkan(); location.hash = 'teras'; rute(); }
    if (b.id === 'hapusRoom') { if (!hapusYakin) { hapusYakin = true; return dialog(); } const r = rm, W = [...r.w.values()]; if (Lan.awan) Awan.tahan++; bukaDialog(false); tinggalkan(); location.hash = 'teras'; rute(); try { for (const w of W) await Lan.db.doc(`rooms/${r.id}/hewan/${w.id}`).delete(); await Lan.db.doc(`rooms/${r.id}`).delete(); ujar('Room dihapus.', 3000); } catch { ujar('Room belum terhapus sepenuhnya. Coba lagi.', 4000); } finally { if (Lan.awan) { Awan.tahan--; if (!rm) Awan.putus(); } } }
  });
  $('dlg').addEventListener('submit', async e => { e.preventDefault(); const n = $('namaRoom').value.trim().slice(0, 24); if (!n) return $('namaRoom').focus(); const id = idAcak(10); $('buatTombol').disabled = true; try { await Lan.db.doc('rooms/' + id).set({ nama: n, oleh: Lan.aku, t: Date.now() }); bukaDialog(false); location.hash = 'room-' + id; await masukRoom(id, true); if (Lan.awan) bukaDialog(true); } catch (x) { if (x?.code === 'invalid_argument') Lan.bolehTulis = false; dialog(); ujar('Room belum bisa dibuat dengan akses akunmu sekarang.', 4500); } });
  if (window.claude?.use) Lan.sambung().then(ok => { Lan.gagalSambung = !ok; if (!$('dlg').hidden) dialog(); });
  function tabur(x, z) { const K = teras.kolam, D = Math.hypot(x - K[0], z - K[1]), q = Math.min(1, (K[2] - .8) / (D || 1)); teras.pakan = { x: K[0] + (x - K[0]) * q, z: K[1] + (z - K[1]) * q, sisa: 6 }; teras.riakDi(teras.pakan.x, teras.pakan.z); }
  function sapaHewan(A) { A.pet.suka = 2; if (!teras.pasif && !teras.sibuk(A)) { A.mau = 'duduk'; A.sisa = 2.5; } teras.emosi(A, 'hati', '#ff5a7a', 4, true); }
  function nyalaLaser(x, z) { teras.laser = { x, z, sisa: 7 }; for (const A of teras.agen) if (A.cd > 3.9) A.cd = 3; }
  /* ---------- daftar hewan: ketuk satu, kamera langsung mengikutinya ---------- */
  const KEGIATAN = { diam: 'Santai', jalan: 'Jalan-jalan', lari: 'Lari', duduk: 'Duduk', roti: 'Jadi roti', ngulet: 'Ngulet', uleni: 'Nguleni', kibas: 'Mengibas badan', main: 'Ajak main', tidur: 'Tidur', incar: 'Mengincar sesuatu', mendesis: 'Kesal', tegak: 'Mengintip', cuci: 'Cuci muka', binky: 'Binky', makan: 'Ngunyah' };
  let sidikDaftar = '', detakDaftar = 0;
  const milikku = A => A.milik || rm && A.w?.oleh === Lan.aku, dataA = A => A.w || { cfg: cfg(), foto: st.foto[st.sp] };
  const urutDaftar = () => [...teras.agen].sort((a, b) => !!milikku(b) - !!milikku(a) || a.nama.localeCompare(b.nama));
  function bukaDaftar(v) { $('daftar').hidden = !v; $('hewan').setAttribute('aria-pressed', v); sidikDaftar = ''; if (v) isiDaftar(); }
  function isiDaftar() {
    $('hewan').textContent = `Hewan ${teras.agen.length}`; if ($('daftar').hidden) return; const U = urutDaftar(), D = $('daftarIsi');
    { const P = $('daftar'), o = P.offsetParent?.getBoundingClientRect(), t = [...$('atas').querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect().bottom); if (o && t.length) { const y = Math.max(...t) - o.top + 8, q = $('bar').getBoundingClientRect().top - o.top; P.style.top = y + 'px'; P.style.maxHeight = Math.max(170, q - y - 12) + 'px'; } }
    const s = JSON.stringify(U.map(A => { const w = dataA(A); return [A.nama, w.id, w.oleh, w.punya, w.cfg, !!w.foto?.tex, w.foto?.pin]; }));
    if (s !== sidikDaftar) {
      sidikDaftar = s; const f = document.activeElement?.closest?.('#daftarIsi button')?.dataset.i, y = D.scrollTop; D.innerHTML = U.map((_, i) => `<button class="k" data-i="${i}"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><span><b></b><small></small><small></small></span></button>`).join('');
      U.forEach((A, i) => { const b = D.children[i], w = dataA(A), t = b.querySelectorAll('small'); b.agen = A; b.querySelector('b').textContent = A.nama; minta(b.querySelector('img'), w.cfg, undefined, w.foto); if (A.milik) t[0].textContent = 'Hewanmu'; else if (rm) Lan.namaDari(w.oleh, w.punya).then(n => { t[0].textContent = n === 'kamu' ? 'Hewanmu' : 'Punya ' + n; }); else t[0].textContent = A.pet.S.nama; }); D.scrollTop = y; if (f != null) D.children[f]?.focus({ preventScroll: true });
    }
    for (const b of D.children) { const A = b.agen, x = A.naik < -.6 && A.pet.S.id === 'kelinci' ? 'Di dalam liang' : A.naik < -.2 ? 'Berenang' : KEGIATAN[A.mau] || 'Santai', t = `${x}, ${MUSIM[zona(A.x, A.z)].nama}`, k = b.lastChild.lastChild; if (k.textContent !== t) k.textContent = t; b.setAttribute('aria-pressed', teras.ikut === A); }
  }
  $('hewan').onclick = () => bukaDaftar($('daftar').hidden);
  $('daftar').addEventListener('click', e => {
    if (e.target.closest('#tutupDaftar')) { bukaDaftar(false); return $('hewan').focus({ preventScroll: true }); } const A = e.target.closest('[data-i]')?.agen; if (!A || !teras.agen.includes(A)) return;
    if (teras.ikut === A) { teras.ikut = null; pilih = null; } else { teras.terbang = null; teras.ikut = pilih = A; pulang = null; teras.jarak = Math.min(teras.jarak, .62); $('ujar').hidden = true; if ($('stage').clientWidth < 620) bukaDaftar(false); }
    bar(); isiDaftar();
  });
  function keluarTeras() { if (mode !== 'teras') return; bukaDaftar(false); pilih = null; mode = 'meja'; rm?.tampil(false); if (!$('dlg').hidden) bukaDialog(false); document.body.classList.remove('teras'); $('stage').classList.remove('malam'); teras.buangMilik(); pet.root.position.set(0, 0, 0); pet.root.rotation.y = 0; pet.root.visible = true; pet.root.rotation.z = 0; pet.U.uSalju.value = 0; pet.lod(0); pet.act = 'diam'; meja.add(pet.root); $('label').hidden = true; gambar(); sapa(); ukur(); }
  function malam(m) { teras.malam(m); $('stage').classList.toggle('malam', m); $('waktu').textContent = m ? 'Siang' : 'Malam'; }
  $('waktu').onclick = () => malam(!teras.gelap);
  function ketukTeras(e) {
    arahkan(e, teras.cam); let best = null; for (const A of teras.agen) { const h = kena(A.pet); if (h && (!best || h.distance < best[1])) best = [A, h.distance]; }
    { const o = ray.ray.origin, v = ray.ray.direction, k = (.3 - o.y) / v.y, x = o.x + v.x * k, z = o.z + v.z * k, K = teras.kolam, D = Math.hypot(x - K[0], z - K[1]); if (D < K[2] && (!best || best[1] > k)) { tabur(x, z); rm?.kirimAksi({ t: 'pakan', x, z }); kenaTadi = true; return ujar('Pakan ditabur, koinya merapat', 2200); } }
    kenaTadi = !!best; if (best) { const A = best[0]; pilih = A; pulang = null; bar(); sapaHewan(A); if (A.w?.id) rm?.kirimAksi({ t: 'sapa', k: A.w.id }); if (!ac) dengkur(.001); bunyi(A.pet.S.id); return ujar(A.nama + A.pet.S.kata.sapa, 2000); }
    const h = { point: ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()) || new THREE.Vector3(999, 0, 999) }; if (h && Math.hypot(h.point.x - teras.bola.x, h.point.z - teras.bola.z) < .7) { const x = -Math.sin(teras.az) + Math.random() - .5, z = -Math.cos(teras.az) + Math.random() - .5; if (teras.pasif) rm?.kirimAksi({ t: 'bola', x, z }); else teras.tendang(x, z, 7); return; } if (h && !teras.nabrak(h.point.x, h.point.z)) { if (teras.pasif) rm?.kirimAksi({ t: 'laser', x: h.point.x, z: h.point.z }); else nyalaLaser(h.point.x, h.point.z); $('ujar').hidden = true; }
  }
  const rute = () => { const q = /^#room-([a-z0-9]{4,12})$/.exec(location.hash); if (q) return masukRoom(q[1]); if (location.hash === '#teras') { if (rm) tinggalkan(); return masukTeras(); } keluarTeras(); };
  $('keTeras').onclick = () => { location.hash = rm ? 'room-' + rm.id : 'teras'; rute(); }; $('keMeja').onclick = () => { location.hash = 'meja'; rute(); }; addEventListener('hashchange', rute);

  /* ---------- mode bersih: hanya hewan. Tombol keluar muncul sebentar saat masuk dan saat area kosong diketuk ---------- */
  let polos = false, tutupT, diamT; const intip = () => { $('tutup').hidden = false; clearTimeout(tutupT); tutupT = setTimeout(() => $('tutup').hidden = true, 2200); };
  function aturPolos(v) {
    if (v === polos) return; polos = v; document.body.classList.toggle('polos', v); document.body.classList.remove('diam'); clearTimeout(tutupT); $('tutup').hidden = true;
    if (v) { intip(); document.documentElement.requestFullscreen?.()?.catch(() => { }); } else { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); $('polos').focus({ preventScroll: true }); } ukur();
  }
  $('polos').onclick = () => aturPolos(true); $('tutup').onclick = () => aturPolos(false);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) aturPolos(false); });
  G.addEventListener('pointermove', () => { if (!polos) return; document.body.classList.remove('diam'); clearTimeout(diamT); diamT = setTimeout(() => document.body.classList.add('diam'), 1800); });
  G.addEventListener('pointerup', e => { if (polos && !kenaTadi) intip(); });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'Escape') return !$('dlg').hidden ? bukaDialog(false) : polos || $('daftar').hidden ? aturPolos(false) : bukaDaftar(false); if (e.key === 'h' || e.key === 'H') return aturPolos(!polos);
    if (mode === 'teras' && e.key.startsWith('Arrow') && e.target.tagName !== 'BUTTON') { e.preventDefault(); const q = 60; return teras.geser(e.key === 'ArrowLeft' ? q : e.key === 'ArrowRight' ? -q : 0, e.key === 'ArrowUp' ? q : e.key === 'ArrowDown' ? -q : 0, G.clientHeight); }
    const a = Object.keys(SEM[st.sp].aksi)[+e.key - 1]; if (a && mode === 'meja') $('aksi-' + a)?.click();
  });

  /* ---------- putaran utama ---------- */
  let jr = 5; function atur(a) { const d = pet.d, atas = pet.Y0 + d.bh * .34 + d.hy + d.hs * (d.tk || .75), u = Math.max(atas * .62, (d.bl * .6 + d.hs * .68) / Math.min(1, a * 1.02), 1.02 / Math.min(1, a)); const D = (u * 3.75 + .9) * zoom; jr += (D - jr) * .12; const ty = atas * .47; cam.aspect = a; cam.position.set(Math.sin(az) * Math.cos(el) * jr, ty + Math.sin(el) * jr, Math.cos(az) * Math.cos(el) * jr); cam.lookAt(0, ty, 0); }
  let akhir = performance.now(), T0 = 0; const v3 = new THREE.Vector3();
  function frame(now) {
    const dt = Math.min(.05, (now - akhir) / 1000); akhir = now; T0 += dt; langkahi(dt); requestAnimationFrame(frame);
  }
  let kali = 0, musimKini = ''; $('musim').innerHTML = ['dingin', 'semi', 'gugur', 'panas'].map(m => `<button class="b k" id="m-${m}" data-musim="${m}">${MUSIM[m].nama}</button>`).join('');
  $('musim').onclick = e => { const m = e.target.closest('[data-musim]')?.dataset.musim; if (!m || !teras) return; teras.ikut = null; teras.terbang = m === 'semi' ? [0, 3] : MUSIM[m].c; bar(); };
  function langkahi(dt) {
    if (mode === 'meja') {
      geser = Math.max(0, geser - dt); if (spin && !melukis() && !tarik && !geser && pet.suka <= 0) az += dt * .42; sabar = Math.max(0, sabar - dt * .35); if (pet.suka <= 0) dengkur(0);
      /* kepala mengikuti penunjuk selama penunjuk ada di depannya */
      const a = Math.atan2(Math.sin(az), Math.cos(az)); if (tunjuk && Math.abs(a) < 1.5) pet.look = [clamp(a * .55 + tunjuk[0] * .7 * Math.cos(a), -.95, .95), clamp(-tunjuk[1] * .35 - el * .3, -.45, .35)]; else pet.look = Math.abs(a) < 1.2 ? [a * .5, -el * .25] : [0, 0];
      if (['roti', 'ngulet', 'kibas', 'lari'].includes(pet.act)) pet.look = [0, 0]; if (melukis()) { pet.look = pet.lk = [0, 0]; pet.pose(0); } else pet.pose(dt); if (pet.bajuMesh) pet.bajuMesh.visible = !melukis(); if (pet.leher) pet.leher.visible = !melukis(); lampuH.intensity = melukis() ? .86 : .6; sun.intensity = melukis() ? .24 : .56; atur(W / H); cam.updateProjectionMatrix();
      for (let i = hati.length - 1; i >= 0; i--) { const s = hati[i], u = s.userData.umur += dt; s.visible = u > 0; s.position.y += dt * .5; s.material.opacity = clamp(3 - u * 2.4, 0, 1); if (u > 1.25) { meja.remove(s); s.material.dispose(); hati.splice(i, 1); } }
      R.shadowMap.autoUpdate = true; R.render(meja, cam);
    } else {
      if ((detakDaftar -= dt) <= 0) { detakDaftar = .5; isiDaftar(); }
      pet.look = [0, 0]; rm?.frame(dt, teras); teras.frame(dt, T0); teras.kamera(W, H); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = ++kali % 2 === 1; R.render(teras.scene, teras.cam); { const m = zona(teras.fokus.x, teras.fokus.z); if (m !== musimKini) { musimKini = m; for (const b of $('musim').children) b.setAttribute('aria-pressed', b.dataset.musim === m); } } const L = pilih || akuTeras || (rm && teras.agen.find(a => a.w?.id === rm.utamaId)); $('label').hidden = !L; if (L) { if ($('label').textContent !== L.nama) $('label').textContent = L.nama; v3.set(L.x, 1.35 + L.naik, L.z).project(teras.cam); const r = $('stage'); $('label').style.transform = `translate(${(v3.x + 1) / 2 * r.clientWidth}px,${(1 - v3.y) / 2 * r.clientHeight}px) translate(-50%,-100%)`; }
    }
  }
  $('logo').innerHTML = ['K.....K..................HH...HH.', 'KK...KK.....AAAAAAAA.....HP...PH.', 'KPK.KPK...AAAAAAAAAAAA...HP...PH.', 'KKKKKKK..BBAAAAAAAAAABB..HP...PH.', 'KKKKKKKK.BBAAAAAAAAAABB..HHHHHHH.', 'KGXKGXKK.BBAXXAAAAXXABB.HHHHHHHHH', 'KGXKGXKK.BBAXXAAAAXXABB.HXHHHHHXH', 'KKKPKKKK.BBAAAAXXAAAABB.HXHHPHHXH', 'KKWWWKK...BAAWWXXWWAAB..HHHWWWHHH', '.KKKKK.....AWWWWWWWWA...HHWWWWWHH', '............AWWWWWWA.....HHHHHHH.'].map((r, y) => [...r].map((c, x) => c === '.' ? '' : `<rect x="${x + 1}" y="${y + 4}" width="1.02" height="1.02" fill="${{ K: '#f0a04b', P: '#e58a86', G: '#c9e04a', X: '#1f2a2c', A: '#fff8e8', B: '#c4402f', W: '#f4d9a8', H: '#b3aeb8' }[c]}"/>`).join('')).join('');
  for (const s of Spesies.urutan) muatFoto(s);
  window.KE = { info: () => R.info.render, rm: () => rm, Lan, data, st, cam: () => cam, az: () => az, langkahi, pet: () => pet, teras: () => teras, set: o => { if ('az' in o) az = o.az; if ('spin' in o) spin = o.spin; }, pakaiBerkas };
  gambar(); sapa(); ukur(); rute(); requestAnimationFrame(frame);
}
