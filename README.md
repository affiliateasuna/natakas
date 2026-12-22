# NataKas

Aplikasi pencatatan uang gratis untuk semua orang — catat pemasukan, pengeluaran,
dan transfer antar dompet, lalu lihat laporan arus kasmu. Dibuat sebagai website
statis tanpa build step, jadi bisa langsung dipasang di GitHub Pages.

## Fitur

- **Beranda** — total saldo (bisa disembunyikan), kartu dompet, aksi cepat
  Pemasukan/Pengeluaran/Transfer, ringkasan bulan ini, transaksi terbaru.
- **Catat** — pengeluaran, pemasukan, dan transfer; chip nominal cepat
  (+5rb s.d. +100rb), kategori siap pakai yang bisa dikelola (nama, warna, ikon),
  judul/catatan, waktu yang bisa diubah. Transaksi bisa diedit dan dihapus,
  saldo terkoreksi otomatis.
- **Riwayat** — filter jenis dan dompet, terkelompok per tanggal.
- **Dompet** — Cash, Bank (BCA, BRI, BNI, Mandiri, BSI, CIMB Niaga, Permata,
  Danamon, Jenius, SeaBank, blu), dan E-wallet (DANA, OVO, GoPay, ShopeePay,
  LinkAja), lengkap dengan saldo awal dan warna.
- **Laporan** — periode bulan ini, 30 hari, tahun ini, atau custom; rincian per
  kategori dengan bar proporsi; ekspor **CSV** dan **PDF** (lewat jendela cetak,
  pilih "Simpan sebagai PDF").
- **Kotak masuk** — pesan dan pengumuman dari sistem.
- **Profil** — ubah nama, sembunyikan nominal, pengingat notifikasi, ulangi
  tutorial, serta ekspor/impor cadangan data JSON.
- **Tutorial interaktif** — panduan beranimasi untuk pengguna baru dengan
  spotlight dan animasi tangan yang memandu action nyata sampai transaksi
  pertama tersimpan. Bisa dilewati kapan pun dan diulang dari menu Profil.
- Tampilan neo-brutalist yang responsif: sidebar di desktop, navigasi bawah
  di HP. Format rupiah dan tanggal Indonesia (Asia/Jakarta).

## Cara menjalankan lokal

Tidak perlu install apa pun. Clone repo ini lalu buka `index.html` di browser,
atau jalankan server statis sederhana:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Cara deploy ke GitHub Pages

1. Push folder ini ke repository GitHub kamu.
2. Buka **Settings → Pages** di repository tersebut.
3. Pada **Build and deployment**, pilih **Deploy from a branch**, branch `main`,
   folder `/ (root)`, lalu simpan.
4. Tunggu sebentar, websitemu tayang di `https://<username>.github.io/<repo>/`.

## Catatan data

Versi publik ini menyimpan data **di localStorage browser masing-masing
pengguna**, jadi setiap orang yang membuka website langsung bisa memakai
dengan datanya sendiri, tanpa daftar dan tanpa server. Konsekuensinya:

- Data tidak otomatis tersinkron antar perangkat/browser.
- Menghapus data browser akan menghapus catatan — gunakan **Ekspor JSON** di
  menu Profil untuk cadangan, dan **Impor JSON** untuk memindahkannya.
- Sinkronisasi cloud multi-perangkat (misalnya login Google + database seperti
  Supabase) membutuhkan backend dan belum termasuk di versi ini.

## Struktur file

```
index.html   — kerangka halaman
styles.css   — seluruh tampilan
app.js       — logika aplikasi (state, halaman, tutorial)
README.md    — dokumen ini
```

## Lisensi

Bebas dipakai, diubah, dan dibagikan. Selamat mencatat!

## Penyempurnaan 22 Desember 2026

- Nominal otomatis berformat ribuan (15.000), ingat dompet/kategori terakhir,
  peringatan saldo tidak cukup, hapus transaksi bisa diurungkan.
- Kalkulator di dalam aplikasi (tombol kalkulator di atas dan di kolom nominal);
  hasilnya bisa langsung dipakai sebagai nominal transaksi.
- Riwayat bisa dicari, total pemasukan/pengeluaran per hari.
- Laporan: grafik 6 bulan, persen per kategori, anggaran bulanan per kategori
  dengan peringatan 80% dan lewat anggaran.
- Target tabungan di menu Dompet, transaksi berulang mingguan/bulanan,
  mode gelap, kunci PIN, pengingat cadangan, nama file ekspor bertanggal.
- Data lama tetap terbaca (migrasi otomatis), file impor divalidasi dan
  dibersihkan sebelum disimpan.

## Comic-kartun, hutang, foto struk, pengingat (22 Desember 2026)

- Semua emoji antarmuka diganti ikon SVG gaya pustaka ikon daring yang ditanam
  di aplikasi, jadi tetap tampil tanpa internet. Tema kombinasi comic dan
  kartun: warna cerah, garis tegas, bayangan offset, halftone, dan gelembung
  bicara, termasuk mode gelap.
- Transfer/top up punya opsi biaya admin. Biaya admin tercatat terpisah,
  mengurangi dompet asal, dan muncul sebagai baris Biaya admin di laporan,
  CSV, dan PDF.
- Menu Hutang mencatat hutang dan piutang, jatuh tempo, cicilan berkali-kali,
  riwayat pembayaran, sisa, dan status lunas otomatis. Pembayaran terhubung
  ke dompet dan transaksi agar saldo benar tanpa dobel catat.
- Satu transaksi bisa melampirkan sampai 8 foto struk dari kamera atau galeri
  untuk struk panjang. Foto dikompresi dan tersimpan lokal di perangkat,
  tidak diunggah ke server, dan ikut ekspor/impor JSON. Foto membuat cadangan
  dan penyimpanan browser lebih besar, jadi ekspor cadangan secara berkala.
- Pengingat harian pukul 20.00 WIB, bisa diubah di Profil. Di web,
  notifikasi bergantung izin browser dan aplikasi yang terbuka/terpasang;
  pengingat di dalam aplikasi muncul di Beranda bila hari itu belum mencatat.

## Kredit barang, halaman hutang sendiri, navigasi simetris (22 Desember 2026)

- Beli barang nyicil, misalnya HP online, dicatat sebagai Kredit barang:
  nama barang, toko/platform, harga total, uang muka, jumlah cicilan,
  nominal per cicilan, tanggal mulai, dan jatuh tempo tiap bulan. Sisa
  cicilan adalah hutang kredit, terpisah dari hutang biasa dan tidak masuk
  pemasukan/pengeluaran. Uang muka dan tiap cicilan bisa dipilih mengurangi
  dompet atau hanya mencatat progres.
- Halaman Hutang berdiri sendiri berisi ringkasan dan daftar Kredit barang,
  Hutang, dan Piutang. Beranda hanya ringkasan kecil yang menaut ke sana.
- Navigasi bawah HP lima menu simetris: Beranda, Riwayat, tombol plus Catat
  persis di tengah, Hutang, Laporan. Dompet ada di menu layanan Beranda dan
  Profil lewat avatar.
