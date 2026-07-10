# Kalkulator Listrik Rumah

Aplikasi web statis untuk memperkirakan konsumsi listrik rumah, tagihan PLN pascabayar, serta kebutuhan token listrik prabayar berdasarkan perangkat elektronik yang digunakan.

## Fitur

- Memilih golongan tarif/daya PLN atau mengubah tarif per kWh secara manual.
- Menambahkan perangkat elektronik secara manual atau melalui pilihan cepat.
- Menghitung konsumsi listrik per hari dan per bulan.
- Mengestimasi tagihan pascabayar, termasuk biaya beban dan PPJ.
- Menghitung kWh dari nominal token atau nominal token yang dibutuhkan per bulan.
- Menyimpan serta membandingkan beberapa skenario pemakaian listrik.
- Mengekspor ringkasan perhitungan melalui fitur cetak/PDF browser.
- Menyimpan data otomatis di `localStorage` browser pengguna.

## Menjalankan Aplikasi

Tidak ada instalasi atau dependensi yang diperlukan.

1. Buka file `kalkulator-listrik-v3.html` di browser.
2. Pilih golongan tarif dan masukkan daftar perangkat elektronik.
3. Sesuaikan PPJ, biaya admin, atau biaya beban bila diperlukan.

Untuk pengalaman terbaik, jalankan melalui server lokal sederhana jika browser membatasi akses file lokal.

## Struktur Proyek

```text
.
├── kalkulator-listrik-v3.html  # Halaman utama aplikasi
├── assets/
│   ├── css/app.css             # Gaya tampilan aplikasi
│   └── js/app.js               # Logika perhitungan dan interaksi
├── CHANGELOG.md                # Catatan perubahan proyek
└── test.txt                    # Berkas uji sederhana
```

## Catatan

Hasil perhitungan merupakan estimasi. Tarif PLN, PPJ, biaya administrasi, dan penggunaan aktual perangkat dapat berbeda menurut wilayah, golongan pelanggan, serta kebiasaan pemakaian.
