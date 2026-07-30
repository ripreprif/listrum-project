  ## Bug terkonfirmasi

  - Tinggi — rincian per alat dan estimasi token tidak diperbarui saat pengguna mengubah
    alat. Handler input hanya menjalankan liveTotals(), sehingga total pascabayar
    berubah, tetapi tabel rincian, grafik, serta token dapat tetap menampilkan nilai
    lama sampai render penuh berikutnya. assets/js/app.js:204 dan assets/js/app.js:248.

  - Tinggi — tombol “Reset alat” tidak benar-benar bertahan setelah halaman dimuat
    ulang. Reset menyimpan daftar kosong, tetapi kode inisialisasi selalu mengisi ulang
    data contoh jika daftar kosong. Ini bertentangan dengan janji “mulai dari nol”.
    assets/js/app.js:454 dan assets/js/app.js:494.

  - Sedang — label golongan tarif dapat salah setelah tarif diedit manual. Nilai tarif
    tersimpan terpisah dari tarifIdx, tetapi skenario dan cetakan menampilkan nama
    golongan dari indeks lama. Contoh: pengguna memilih R1 lalu mengubah tarif manual;
    laporan tetap menyebut R1. assets/js/app.js:113, assets/js/app.js:382, dan assets/
    js/app.js:422.

  - Sedang — data localStorage yang rusak atau tidak lengkap dapat membuat aplikasi
    gagal saat render. Kode hanya menangani JSON yang tidak valid, tetapi tidak
    memvalidasi bentuk data yang valid secara sintaks namun salah, misalnya items: null;
    pemanggilan .forEach() kemudian gagal. assets/js/app.js:91 dan assets/js/app.js:185.

  - Sedang — kegagalan akses/penyimpanan localStorage tidak ditangani ketika menyimpan.
    Pada mode privat tertentu, storage penuh, atau kebijakan browser yang membatasi
    storage, input pengguna dapat memunculkan error dan menghentikan alur interaksi.
    assets/js/app.js:98 dan assets/js/app.js:348.

  ## Risiko perhitungan dan informasi

  - Tinggi — tarif dan PPJ ditanam statis tanpa tanggal berlaku, sumber, atau mekanisme
    pembaruan. Karena aplikasi menghasilkan estimasi biaya, angka dapat menjadi
    kedaluwarsa dan hasil terlihat meyakinkan meski tidak lagi akurat. assets/js/
    app.js:1 dan assets/js/app.js:36.

  - Sedang — label “Termurah” membandingkan hanya tagihan pascabayar, bukan kolom token
    yang juga ditampilkan. Skenario dengan tagihan pascabayar paling rendah bisa bukan
    biaya token paling rendah jika biaya admin berbeda. assets/js/app.js:371 dan assets/
    js/app.js:383.

  - Sedang — perhitungan token memperlakukan admin dan materai sebagai pengurang dari
    “nominal token dibeli”, sementara istilah itu berpotensi dipahami sebagai nilai
    token, bukan total pembayaran. Formula memang ditampilkan, tetapi pelabelan dapat
    menyebabkan pengguna memasukkan angka yang salah. kalkulator-listrik-v3.html:183 dan
    assets/js/app.js:284.

  - Rendah — daftar PPJ kota hanya mencakup sebagian wilayah, sementara labelnya
    mengesankan pemilihan kota otomatis. Ada pilihan manual, tetapi tidak ada penanda
    cakupan atau sumber data. assets/js/app.js:36 dan kalkulator-listrik-v3.html:163.

  ## Dark-pattern / UX yang perlu diwaspadai

  - Tidak saya klasifikasikan sebagai dark pattern, karena data contoh diberi
    pemberitahuan eksplisit dan auto-save dijelaskan. kalkulator-listrik-v3.html:53 dan
    kalkulator-listrik-v3.html:64.

  - Namun, bug reset yang mengembalikan data contoh setelah reload dapat menjadi pola
    “sneaking” secara efek: pengguna sudah memilih mulai dari nol, tetapi contoh muncul
    kembali. Ini tampak sebagai bug, bukan indikasi desain manipulatif.

  - Penanda hijau “💚 Termurah” terlalu tegas untuk perbandingan yang basisnya tidak
    dijelaskan dekat label dan tidak memasukkan biaya token. Ini lebih tepat disebut
    klaim perbandingan yang berpotensi menyesatkan daripada dark pattern. assets/js/
    app.js:385.