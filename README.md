# Ma'al Pictures — Site Pengiriman & Download Foto Klien

Paket situs siap unggah berisi:
- `index.html` — Halaman portal pengiriman & unduhan foto klien
- `delivery.html` — Halaman pengiriman detail untuk tautan klien
- `admin.html` — Panel admin untuk mengisi data klien, membuat tautan, serta mengecek & mengedit pesan WhatsApp sebelum dikirim

## Panduan Singkat Upload & Integrasi Google Sites

### Cara A: Upload ke Hosting Statis (Vercel / Netlify / GitHub Pages)
1. Ekstrak file ZIP ini ke satu folder.
2. Unggah seluruh isi folder (`index.html`, `delivery.html`, `admin.html`, `vercel.json`) ke proyek Vercel, Netlify, atau repository GitHub Pages.
3. Buka `/admin.html` di domain Anda, masuk dengan password admin (`maal2027` atau sesuai konfigurasi di `admin.html`), isi data klien, lalu salin tautan atau kirim via WhatsApp setelah mengecek draf pesan.

### Cara B: Tampilkan di Google Sites
1. Buka halaman **Google Sites** Anda.
2. Klik menu **Insert** (Sisipkan) > **Embed** (Sematkan) > **Embed code** (Sematkan kode), lalu tempel isi dari `index.html`, `delivery.html`, atau `admin.html` (atau sisipkan URL halaman yang sudah di-host melalui **By URL**).
3. Jika menggunakan halaman *delivery* terpisah di Google Sites, salin URL halaman tersebut ke kolom **URL Halaman Pengiriman Klien** pada `admin.html`.
