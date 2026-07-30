# ⚡ Listrum — Kalkulator Listrik Rumah

> Capek bingung tagihan listrik bulan ini dari mana aja? Nah, ini solusinya.

**Listrum** adalah kalkulator listrik berbasis web yang bantu kamu prediksi tagihan PLN pascabayar dan hitung kebutuhan token prabayar — cukup masukin daftar perangkat elektronik di rumah, sisanya dihitung otomatis.

---

## 🎯 Dibuat Untuk Siapa?

Buat kamu yang:
- Penasaran kenapa tagihan listrik tiba-tiba melonjak 💸
- Mau tahu berapa token yang harus dibeli bulan ini
- Ingin bandingin kondisi hemat vs. kondisi normal di rumah

---

## ✨ Fitur Utama

- 🏠 **Daftar perangkat elektronik** — tambah alat satu per satu atau pilih dari preset yang sudah tersedia (kulkas, AC, TV, dll.)
- 📊 **Prediksi tagihan pascabayar** — estimasi biaya bulanan dan tahunan berdasarkan golongan tarif PLN
- 🪙 **Kalkulator token prabayar** — tahu berapa kWh yang kamu dapat, atau berapa uang yang harus disiapkan
- 📍 **PPJ otomatis per kota** — pajak penerangan jalan terisi sendiri sesuai wilayahmu
- 🆚 **Perbandingan skenario** — simpan kondisi "Tanpa AC" vs "Pakai AC" dan lihat selisih biayanya
- 🖨️ **Ekspor / Cetak PDF** — hasil perhitungan bisa langsung dicetak atau disimpan
- 🌙 **Dark & light mode** — bisa disesuaikan sama preferensi kamu
- 💾 **Auto-save** — data tersimpan otomatis di browser, tidak hilang meski tab ditutup

---

## 🛠️ Tech Stack

Ini project sederhana — tidak ada framework, tidak ada build tool, tidak ada backend:

- **HTML** — struktur halaman
- **CSS** — styling & responsive layout
- **Vanilla JavaScript** — semua logika perhitungan & interaksi
- **localStorage** — penyimpanan data di browser

---

## 🚀 Cara Jalankan

Karena ini pure static site, caranya super simpel:

**Option 1 — Langsung buka di browser:**
```
Buka file index.html di browser kamu
```

**Option 2 — Jalankan via local server (direkomendasikan):**
```bash
# Pakai Python
python -m http.server 8080

# Buka di browser
http://localhost:8080
```

**Option 3 — Akses dari HP (1 jaringan WiFi):**
```bash
# Jalankan server, lalu cek IP laptop
ipconfig   # Windows → cari IPv4

# Buka di HP
http://192.168.X.X:8080
```

---

## 📁 Struktur Folder

```
listrum/
├── index.html          ← halaman utama
├── assets/
│   ├── css/
│   │   └── app.css     ← styling
│   └── js/
│       └── app.js      ← semua logika kalkulator
└── README.md
```

---

## 🗺️ Roadmap

Project ini masih dalam pengembangan aktif. Ini yang lagi direncanakan:

- [ ] Tambah lebih banyak preset perangkat elektronik
- [ ] Dukungan lebih banyak kota untuk PPJ otomatis
- [ ] Grafik visualisasi pemakaian per perangkat
- [ ] Mode simulasi — "kalau AC dimatiin 2 jam, hemat berapa?"
- [ ] PWA support (bisa diinstall di HP)

---

## ⚠️ Disclaimer

Semua hasil perhitungan bersifat **estimasi**. Tagihan nyata bisa berbeda tergantung:
- Tarif & PPJ yang bisa berubah sewaktu-waktu
- Perangkat berkompresor (AC, kulkas) tidak menyala penuh — gunakan kolom **Faktor Pakai**
- PPN untuk golongan R2/R3 belum dihitung

Selalu cek struk PLN atau aplikasi **PLN Mobile** untuk data yang paling akurat.

---

## 👤 Developer

Dibuat dengan ☕ oleh **rex** — mahasiswa Teknik Informatika yang penasaran sama tagihan listrik sendiri.

> 🚧 *Project ini masih dalam tahap pengembangan. Feedback dan ide sangat disambut!*
