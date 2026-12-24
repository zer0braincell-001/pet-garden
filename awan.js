/* Server room untuk situs mandiri (di luar Claude), memakai Firebase Realtime Database.
   Nilai di bawah memang publik: yang menjaga data adalah Rules di Firebase, bukan kunci ini.
   SDK baru dimuat saat seseorang membuka Room, dan sambungan diputus begitu keluar. */
const Awan = {
  setelan: { apiKey: 'AIzaSyBm7E9E9xVXH_OrycxBKxjdjgVe39VeCDQ', authDomain: 'pet-garden-ab416.firebaseapp.com', databaseURL: 'https://pet-garden-ab416-default-rtdb.asia-southeast1.firebasedatabase.app', projectId: 'pet-garden-ab416', appId: '1:445807890644:web:4856ee3f854aaf0044eb41' },
  sdk: 'https://www.gstatic.com/firebasejs/10.12.2/', uid: null,
  muat(n) { return new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = this.sdk + n; s.onload = ok; s.onerror = () => gagal(new Error(n)); document.head.append(s); }); },
  async mulai() {
    if (this.uid) return; await this.muat('firebase-app-compat.js'); await Promise.all([this.muat('firebase-auth-compat.js'), this.muat('firebase-database-compat.js')]);
    if (!firebase.apps.length) firebase.initializeApp(this.setelan); await firebase.auth().authStateReady?.(); this.uid = (firebase.auth().currentUser || (await firebase.auth().signInAnonymously()).user).uid; this.r = firebase.database();
  },
  galat: e => ({ code: /permission/i.test(e?.code || e?.message || '') ? 'invalid_argument' : 'unavailable', message: String(e?.message || e) }),
  tahan: 0, putus() { if (!this.tahan) this.r?.goOffline(); }, sambung() { this.r?.goOnline(); },
  /* daftar room hanya diingat di perangkat ini; server tidak membolehkan siapa pun melihat daftar room */
  riwayat(ubah) { let L = []; try { L = JSON.parse(localStorage.getItem('pet-garden-room')) || []; } catch { } if (!Array.isArray(L)) L = []; if (ubah) { L = ubah(L).slice(0, 20); try { localStorage.setItem('pet-garden-room', JSON.stringify(L)); } catch { } } return L; },
  ingat(id, nama) { this.riwayat(L => [{ id, nama, t: Date.now() }, ...L.filter(x => x.id !== id)]); }, lupa(id) { this.riwayat(L => L.filter(x => x.id !== id)); }
};
/* bentuk panggilan dibuat sama dengan penyimpanan di Claude, jadi room.js tidak perlu tahu server mana yang dipakai */
Awan.db = {
  doc(p) {
    const b = p.split('/'), id = b[b.length - 1], hewan = b.length === 4, ref = () => Awan.r.ref(hewan ? p : p + '/info'), coba = f => (Awan.sambung(), f()).catch(e => { throw Awan.galat(e); });
    return {
      set: v => coba(() => { if (!hewan) return ref().set({ nama: v.nama, oleh: v.oleh, t: v.t }); const { oleh, ...isi } = v; return ref().set({ oleh, j: JSON.stringify(isi) }); }),
      delete: () => coba(async () => { await ref().remove(); if (!hewan) { Awan.lupa(id); await new Promise(r => setTimeout(r, 800)); await Awan.r.ref(p + '/langsung').remove(); } }),
      onSnapshot(f, g) { const q = ref(), h = s => f({ id, exists: s.exists(), data: () => s.val(), metadata: { fromCache: false } }); q.on('value', h, e => g?.(Awan.galat(e))); return () => q.off('value', h); }
    };
  },
  collection(p) {
    return {
      doc: i => Awan.db.doc(p + '/' + i), limit() { return this; },
      onSnapshot(f, g) {
        if (p === 'rooms') { const t = setTimeout(() => f({ docs: Awan.riwayat().map(x => ({ id: x.id, data: () => x })), metadata: { fromCache: false } }), 0); return () => clearTimeout(t); }
        const q = Awan.r.ref(p).limitToFirst(40), h = s => { const docs = []; s.forEach(c => { const v = c.val(); let isi; try { isi = JSON.parse(v.j); } catch { } if (isi && typeof isi === 'object') docs.push({ id: c.key, data: () => ({ ...isi, oleh: v.oleh }) }); }); f({ docs, metadata: { fromCache: false } }); }; q.on('value', h, e => g?.(Awan.galat(e))); return () => q.off('value', h);
      }
    };
  }
};
Awan.live = {
  async join(nama) {
    const akar = Awan.r.ref(`rooms/${nama.slice(2)}/langsung`), peer = idAcak(10), P = new Map(), dengar = {}, tamu = new Set(), lepas = [], saya = { peer, by: Awan.uid, sameTab: true, isMe: true, kind: 'viewer', presence: { v: VERSI_SIM }, updatedAt: Date.now() }; P.set(peer, saya); let n = 0, tutup = false;
    const kabari = () => { for (const f of tamu) f({}); }, pasang = (q, ev, h) => { q.on(ev, h, () => { }); lepas.push(() => q.off(ev, h)); }, hadir = akar.child('hadir'), aksi = akar.child('aksi'), sikon = akar.child('s'), tulisHadir = () => hadir.child(peer).set({ u: Awan.uid, h: saya.presence.h || 0, v: VERSI_SIM }).catch(() => { });
    const datang = s => { if (s.key === peer) return; const v = s.val() || {}, lama = P.get(s.key); P.set(s.key, { peer: s.key, by: String(v.u || s.key), sameTab: false, isMe: v.u === Awan.uid, kind: 'viewer', presence: { ...lama?.presence, h: +v.h || 0, v: +v.v || 1 }, updatedAt: Date.now() }); kabari(); };
    pasang(hadir, 'child_added', datang); pasang(hadir, 'child_changed', datang); pasang(hadir, 'child_removed', s => { if (s.key !== peer) { P.delete(s.key); kabari(); } });
    pasang(sikon, 'value', s => { const v = s.val(), p = v && P.get(v.p); if (!p || v.p === peer) return; let d; try { d = JSON.parse(v.d); } catch { return; } P.set(v.p, { ...p, presence: { ...p.presence, s: d }, updatedAt: Date.now() }); });
    const terakhir = {}; let siap = false; const pesan = s => { const v = s.val(); if (s.key === peer || !v || terakhir[s.key] === v.n) return; terakhir[s.key] = v.n; if (!siap) return; let d; try { d = JSON.parse(v.d); } catch { return; } for (const f of dengar[v.t] || []) f({ peer: s.key, sameTab: false, data: d }); }; pasang(aksi, 'child_added', pesan); pasang(aksi, 'child_changed', pesan); setTimeout(() => { siap = true; }, 1200);
    /* tiap kali tersambung ulang, daftarkan lagi kehadiran dan pembersihannya */
    pasang(Awan.r.ref('.info/connected'), 'value', s => { if (!s.val() || tutup) return; hadir.child(peer).onDisconnect().remove(); aksi.child(peer).onDisconnect().remove(); tulisHadir(); });
    return {
      peers: () => [...P.values()], onPeers(f) { tamu.add(f); setTimeout(kabari, 0); return () => tamu.delete(f); }, on(t, f) { (dengar[t] = dengar[t] || []).push(f); return () => { dengar[t] = dengar[t].filter(x => x !== f); }; },
      async presence(x) { if (tutup) return; if ('h' in x && x.h !== saya.presence.h) { saya.presence = { ...saya.presence, h: x.h }; await tulisHadir(); } if (x.s) await sikon.set({ p: peer, d: JSON.stringify(x.s) }).catch(() => { }); },
      async emit(t, d) { if (!tutup) await aksi.child(peer).set({ n: ++n, t, d: JSON.stringify(d) }); },
      async leave() { tutup = true; for (const f of lepas) f(); await Promise.all([hadir.child(peer).remove(), aksi.child(peer).remove()]).catch(() => { }); }
    };
  }
};
