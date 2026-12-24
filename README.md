# Pet Garden

Pembuat hewan 3D bergaya piksel untuk anjing, kucing, dan kelinci, langsung di browser. Tanpa proses build.

- Pilih ras, lalu ubah badan, kaki, kepala, telinga, ekor, bulu, dan baju
- Pakai foto wajah hewanmu dengan tiga pin: dua mata dan hidung
- Lukis corak langsung di badannya
- Lepas ke dunia empat musim yang tersambung: semi (rumah, kolam koi, kupu-kupu), panas (pantai dan laguna), gugur (tumpukan daun), dan dingin (danau es, iglo, api unggun)

## Menjalankan

```
python3 -m http.server 8000
```

Buka `http://localhost:8000`.

## Isi

| Berkas | Tugas |
|---|---|
| `engine.js` | Bentuk dari SDF, bulu, pose, kaki, dan kanvas lukis. Tidak tahu spesies apa pun |
| `spesies-anjing.js` | Modul inti: ras, ukuran, dan gerak anjing |
| `spesies-kucing.js` | Add-on kucing. Hapus tag `<script>`-nya dan situs jadi pembuat anjing saja |
| `spesies-kelinci.js` | Add-on kelinci, lengkap dengan kebiasaannya di dunia (liang, kebun wortel, binky) |
| `teras.js` | Dunia teras dan perilaku hewan |
| `musim.js` | Daratan, laut, hiasan, cuaca, dan sifat tiap musim |
| `room.js` | Room bersama: penghuni, tuan rumah simulasi, dan sinkronisasi gerak |
| `awan.js` | Sambungan room ke Firebase Realtime Database untuk situs ini |
| `app.js` | Editor, foto, suara, dan sentuhan |

Foto diproses di browser dan disimpan di perangkat pengguna.

Memakai [three.js](https://threejs.org) r147. Terinspirasi dari [dog3d](https://dog3d.pages.dev/), kodenya ditulis dari nol.

Hewan yang dibawa ke room, termasuk fotonya, disimpan di Firebase dan bisa dilihat siapa pun yang punya link room itu.

Setiap kali berkas `.js` berubah, naikkan angka `?v=` di `index.html` supaya browser mengambil versi baru.
