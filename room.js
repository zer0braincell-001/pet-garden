/* Room: penyimpanan bersama (db) untuk siapa saja penghuninya, dan saluran langsung (room) untuk di mana mereka sekarang.
   Satu pengunjung jadi "tuan rumah" yang menjalankan simulasi; yang lain menampilkan posisi kirimannya. Tuan rumah pergi, pengunjung berikutnya mengambil alih. */
/* naik setiap kali simulasi mengenal spesies atau gerakan baru: tab yang lebih baru didahulukan jadi tuan rumah */
const VERSI_SIM = 2;
const ringkasHash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36).padStart(7, '0'); };
const idAcak = (n = 6) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
window.Awan = typeof Awan === 'undefined' ? null : Awan;
const Lan = {
  db: null, live: null, user: null, aku: null, pemilik: false, awan: false, panggilan: '', bolehTulis: true, nama: {},
  siap: null,
  sambung() {
    return this.siap = this.siap || (async () => {
      if (!window.claude?.use) {
        if (!window.Awan) return false; try { await Promise.race([Awan.mulai(), new Promise((_, g) => setTimeout(g, 15000, new Error('lama')))]); } catch { this.siap = null; return false; }
        this.awan = true; this.db = Awan.db; this.live = Awan.live; this.aku = Awan.uid; try { this.panggilan = (localStorage.getItem('pet-garden-panggilan') || '').slice(0, 16); } catch { } return true;
      }
      const pakai = n => Promise.race([window.claude.use(n).catch(() => null), new Promise(r => setTimeout(r, 15000, null))]);
      [this.db, this.live, this.user] = await Promise.all(['db', 'room', 'user'].map(pakai));
      const uid = await this.user?.id?.() || null; let lokal = ''; try { lokal = localStorage.getItem('kaki-empat-aku') || ''; if (!lokal) localStorage.setItem('kaki-empat-aku', lokal = 'x' + idAcak(12)); } catch { lokal = 'x' + idAcak(12); }
      this.aku = uid || lokal; this.pemilik = await this.user?.isOwner?.() || false; this.bolehTulis = (await this.user?.can?.('data.write')) !== false; return !!this.db;
    })();
  },
  /* nama pemilik hewan diambil saat ditampilkan, tidak pernah disimpan */
  async namaDari(id, punya) { if (id === this.aku) return 'kamu'; if (this.awan) return punya || 'teman'; try { const p = await this.user?.profiles?.([id]); return p?.[id]?.name || 'teman'; } catch { return 'teman'; } }
};
class RoomHewan {
  constructor(id, kait) { this.id = id; this.kait = kait; this.w = new Map(); this.nama = 'Room'; this.net = null; this.tutup = []; this.tn = 0; this.lahir = Date.now(); this.hidup = false; this.siap = false; this.buang = new Set(); this.dasarId = this.utamaId = 'u' + ringkasHash(Lan.aku); }
  /* satu hewan utama per spesies, supaya ganti dari kucing ke kelinci tidak menimpa kucingnya */
  pilihUtama(sp) { const w = this.w.get(this.dasarId); return this.utamaId = !w || w.cfg.sp === sp ? this.dasarId : this.dasarId + '_' + sp; }
  milikUtama(w) { return w.oleh === Lan.aku && (w.id === this.dasarId || w.id.startsWith(this.dasarId + '_')); }
  get koleksi() { return Lan.db.collection(`rooms/${this.id}/hewan`); }
  async buka() {
    if (Lan.awan) Awan.sambung();
    this.tutup.push(Lan.db.doc(`rooms/${this.id}`).onSnapshot(s => { if (this.selesai) return; if (s.exists) { this.nama = String(s.data().nama || 'Room').slice(0, 24); this.oleh = s.data().oleh; this.kait.info(); } else if (!s.metadata.fromCache) this.kait.hilang(); }, () => this.kait.putus()));
    this.tutup.push(this.koleksi.limit(40).onSnapshot(s => {
      if (this.selesai) return; const ada = new Set(); for (const d of s.docs) { ada.add(d.id); this.kait.terima(d.id, d.data()); }
      if (!s.metadata.fromCache) { for (const [id, w] of [...this.w]) if (!ada.has(id) && !w.belum) { this.w.delete(id); this.kait.pergi(w); } this.siap = true; } this.kait.info();
    }, () => this.kait.putus()));
    if (Lan.live) try {
      const n = await Lan.live.join('k-' + this.id); if (this.selesai) return void n.leave().catch(() => { }); this.net = n; const diam = () => { };
      this.tutup.push(n.onPeers(() => this.kait.info(), diam), n.on('aksi', m => { if (!m.sameTab) this.kait.aksi(m.data); }, diam), n.on('emo', m => { if (!m.sameTab && m.peer === this.tuan()?.peer) this.kait.emo(m.data); }, diam)); this.tampil(this.hidup);
    } catch { this.net = null; }
  }
  keluar() { this.selesai = true; for (const f of this.tutup) try { f(); } catch { } const n = this.net; this.net = null; Promise.resolve(n?.leave()).catch(() => { }).then(() => { if (Lan.awan && !document.body.dataset.room) Awan.putus(); }); }
  /* simpan satu hewan; antre per dokumen dan hanya kalau isinya berubah */
  async simpan(w) {
    if (!Lan.bolehTulis || !Lan.db) return; w.belum = true; const foto = w.foto ? await kecilkanFoto(w.foto) : null; if (this.selesai || this.w.get(w.id) !== w) return;
    const isi = JSON.stringify(Object.assign({ cfg: w.cfg, nama: w.nama, oleh: w.oleh, foto }, Lan.awan ? { punya: w.oleh === Lan.aku ? Lan.panggilan : w.punya || '' } : {})); if (w.kirim === isi) { w.belum = false; return; } w.kirim = isi; w.masuk = this.kait.normal(JSON.parse(isi)); w.jalan = (w.jalan || 0) + 1; this.buang.delete(w.id);
    w.antre = (w.antre || Promise.resolve()).then(() => { if (w.kirim !== isi) return; const p = this.koleksi.doc(w.id).set(JSON.parse(isi)); w.belum = false; return p; }).catch(e => { w.kirim = ''; w.belum = false; this.kait.gagal(e); }).finally(() => { w.jalan--; });
  }
  hapus(w) { this.w.delete(w.id); this.buang.add(w.id); w.kirim = ''; return (w.antre || Promise.resolve()).then(() => this.koleksi.doc(w.id).delete()).catch(e => this.kait.gagal(e)); }
  /* yang paling lama hadir dan layarnya sedang terbuka menjadi tuan rumah */
  tuan() { let t = null; for (const p of this.net?.peers() || []) { const h = +p.presence.h; if (p.kind !== 'viewer' || !h || !p.sameTab && Date.now() - p.updatedAt > 5000) continue; const v = +p.presence.v || 1, w = t && (+t.presence.v || 1); if (!t || v > w || v === w && (h < +t.presence.h || h === +t.presence.h && p.peer < t.peer)) t = p; } return t; }
  tampil(v) { this.hidup = v; this.net?.presence({ h: v && !document.hidden ? this.lahir : 0, v: VERSI_SIM, s: null }).catch(() => { }); }
  kirimAksi(d) { this.net?.emit('aksi', d).catch(() => { }); }
  orang() { const s = new Set(); for (const p of this.net?.peers() || []) if (p.kind === 'viewer') s.add(p.by || p.peer); return Math.max(1, s.size); }
  frame(dt, teras) {
    if (!this.net) { teras.pasif = false; return; } const t = this.tuan(), aku = !t || t.sameTab; if (aku && teras.pasif) teras.ambilAlih(); teras.pasif = !aku;
    if (aku) { this.tn -= dt; if (this.tn <= 0) { this.tn = Lan.awan ? .2 : .12; this.net.presence({ s: teras.ringkas() }).catch(() => { }); } } else if (t.presence.s !== this.s) { this.s = t.presence.s; teras.terapkan(this.s); }
  }
}
/* foto untuk room dikecilkan sampai belasan KB: cukup untuk gaya piksel, ringan untuk penyimpanan bersama */
function kecilkanFoto(f) {
  if (!f.kecil) f.kecil = new Promise(r => { const im = new Image(); im.onload = () => { const k = Math.min(1, 256 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); r(c.toDataURL('image/jpeg', .72)); }; im.onerror = () => r(null); im.src = f.src; });
  return f.kecil.then(src => src && { src, pin: f.pin, bulu: f.bulu, toon: f.toon });
}
