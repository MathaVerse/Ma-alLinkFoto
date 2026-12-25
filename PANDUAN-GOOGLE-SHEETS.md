# Panduan Lengkap Menghubungkan Ma'al Pictures ke Google Sheets

Paket ini berisi `index.html`, `admin.html`, `delivery.html` (dengan dukungan Google Sheets via Apps Script Web App), serta skrip `Code.gs` untuk Google Sheets.

## 1. Siapkan Google Spreadsheet
1. Buat **Google Spreadsheet** baru di Google Drive (misalnya `Maal Pictures Deliveries`).
2. Ubah nama *tab* di bawah menjadi `deliveries`.
3. Isi **Baris 1** (`A1:M1`) dengan header berikut:
   - `A1`: `id`
   - `B1`: `clientName`
   - `C1`: `eventTitle`
   - `D1`: `packageName`
   - `E1`: `sessionDate`
   - `F1`: `statusBadge`
   - `G1`: `fileStatus`
   - `H1`: `adminNote`
   - `I1`: `downloadAllUrl`
   - `J1`: `folderUrl`
   - `K1`: `printSelectionUrl`
   - `L1`: `showPreview`
   - `M1`: `photosJson`

## 2. Pasang Google Apps Script (`Code.gs`)
1. Di Google Sheet, klik **Extensions** > **Apps Script**.
2. Salin isi berkas `Code.gs` ke editor Apps Script lalu klik **Save**.
3. Klik **Deploy** > **New deployment** > pilih tipe **Web app**.
4. Atur **Execute as** ke `Me` dan **Who has access** ke `Anyone`, lalu klik **Deploy**.
5. Salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).

## 3. Hubungkan ke HTML (`admin.html`, `delivery.html`, `index.html`)
1. Di `admin.html`, masukkan Web App URL ke kolom **URL Apps Script Google Sheets** (atau atur `googleSheetsUrl` di konfigurasi).
2. Di `delivery.html` dan `index.html`, Anda dapat mengisi `googleSheetsUrl` pada objek konfigurasi `CLIENT_DELIVERY_CONFIG` agar halaman otomatis mengambil data dari Google Sheet ketika dibuka dengan parameter `?id=...` (dan tetap mendukung parameter URL langsung jika `?id=...` tidak dipakai).
3. Saat tombol **Simpan & Salin Link Klien** ditekan di `admin.html`, data disimpan ke Google Sheet dan tautan pendek berbasis `?id=...` otomatis terbentuk serta disalin, lengkap dengan fitur cek & edit pesan WhatsApp sebelum dikirim.
