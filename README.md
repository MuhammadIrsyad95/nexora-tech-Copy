# NEXORA TECH — Premium Laptop Store

> **Technology Meets Value.**
> Landing page katalog laptop bekas pilihan dengan pemesanan melalui WhatsApp.

## Daftar Isi

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [Project Structure](#4-project-structure)
5. [Product Information](#5-product-information)
6. [Installation & Running](#6-installation--running)
7. [Deployment ke GitHub Pages](#7-deployment-ke-github-pages)
8. [Configuration](#8-configuration)
9. [Disclaimer](#9-disclaimer)

---

## 1. Project Overview

**NEXORA TECH** adalah website katalog untuk toko laptop bekas pilihan. Tujuan website ini adalah menampilkan koleksi laptop beserta spesifikasi, foto, harga, dan bonus pembelian, lalu mengarahkan calon pembeli untuk bertanya langsung melalui **WhatsApp**.

Karakteristik project:

- Website **statis** (satu halaman), seluruh konten berbahasa Indonesia.
- **Tanpa backend, tanpa database, dan tanpa pembayaran online.** Transaksi dan konfirmasi dilakukan lewat WhatsApp.
- Seluruh data produk disimpan di satu array JavaScript sehingga mudah diperbarui.
- Dapat langsung di-deploy ke GitHub Pages tanpa proses build.

---

## 2. Features

### Katalog dan pencarian
- **Katalog produk** dalam grid kartu yang konsisten. Kartu dibuat dari data di array `PRODUCTS`.
- **Pencarian** laptop berdasarkan nama.
- **Filter merek**: Semua, Lenovo, Dell.
- **Pengurutan harga**: Bawaan, Harga Terendah ke Tertinggi, Harga Tertinggi ke Terendah (berdasarkan harga promo).
- **Tampilan hasil kosong** dengan tombol *Atur Ulang Filter* dan *Tanya via WhatsApp*.

### Harga dan promo
- Harga normal ditampilkan **dicoret**, harga promo ditampilkan lebih menonjol.
- **Nominal hemat dihitung otomatis** dari `originalPrice - promoPrice`, tidak ditulis manual.
- Badge persentase promo pada foto kartu dan pernyataan harga simulasi yang terlihat jelas.

### Galeri foto dan image viewer
- Setiap produk memiliki **galeri 3 foto** dengan tombol kiri/kanan, thumbnail, indikator `1/3`, dan transisi halus.
- **Fullscreen image viewer**: klik foto pada kartu untuk membukanya. Fitur di dalamnya: foto besar, tiga thumbnail, indikator foto, tombol kiri/kanan, klik foto untuk **zoom**, panah keyboard, **swipe** pada perangkat sentuh, dan **Escape** untuk menutup.
- Viewer juga dapat dibuka dari foto di dalam modal detail, dan tampil di atas modal tersebut.
- **Fallback gambar**: jika URL foto gagal dimuat, gambar diganti `assets/images/placeholder.svg`.

### Detail produk
- **Modal detail produk**: galeri di sisi kiri dan informasi di sisi kanan pada desktop. Pada mobile gambar berada di atas dan tombol WhatsApp menempel di bagian bawah.
- Isi modal: identitas produk, harga (normal, promo, hemat), tabel spesifikasi, kondisi produk, bonus pembelian, dan informasi garansi.
- Spesifikasi yang belum dikonfirmasi ditulis **"Konfirmasi kepada penjual"**, tidak diisi dengan data karangan.
- Modal memakai elemen `<dialog>` native, dapat ditutup dengan Escape, tombol close, atau klik di luar modal.

### WhatsApp
- Tombol WhatsApp di navbar, hero, kartu produk, modal detail, bagian kontak, footer, dan tombol mengambang.
- Pesan untuk tiap produk **dibuat otomatis** dari nama produk dan harga promo simulasi. Semua tautan menggunakan format `https://wa.me/<nomor>?text=...` dan dibuka di tab baru.

### Konten lain
- **Bonus pembelian**: Tas Punggung, Mouse Wireless, dan Charger Original.
- **FAQ** berbentuk akordeon dengan 5 pertanyaan.
- Bagian keunggulan, "Mengapa Memilih Kami", dan footer.

### Tampilan dan pengalaman pengguna
- **Light Mode dan Dark Mode**: default Light Mode, tombol matahari/bulan di navbar, pilihan tersimpan di `localStorage` sehingga tema terakhir dipakai saat website dibuka kembali.
- Desain *glassmorphism* dengan palet obsidian, graphite, platinum, dan aksen biru `#4B91D1`.
- Responsif untuk desktop, tablet, dan mobile; menu hamburger pada layar kecil.
- Navbar sticky, penanda menu aktif, *smooth scroll*, tombol kembali ke atas, dan animasi muncul saat scroll (dinonaktifkan jika pengguna memilih `prefers-reduced-motion`).
- Aksesibilitas: tautan *skip to content*, label ARIA berbahasa Indonesia, dan dukungan navigasi keyboard.
- SEO dasar: `<title>`, meta description, dan metadata Open Graph.

---

## 3. Tech Stack

| Teknologi | Penggunaan |
|---|---|
| HTML5 | Struktur halaman semantik |
| CSS3 | Custom properties untuk tema, `backdrop-filter` untuk efek kaca, Grid dan Flexbox |
| JavaScript (vanilla) | Render katalog, filter, galeri, modal, viewer, tema, WhatsApp |
| [Lucide](https://lucide.dev) | Ikon, dimuat dari CDN (`unpkg.com`) |
| Google Fonts | Font *Plus Jakarta Sans* |
| Unsplash | URL foto sementara untuk hero dan produk |

Tidak menggunakan framework, library JavaScript lain, proses build, `package.json`, backend, ataupun database.

> Ikon, font, dan foto dimuat dari internet, sehingga website membutuhkan koneksi internet agar tampil lengkap.

---

## 4. Project Structure

```
.
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── script.js
└── assets/
    └── images/
        ├── favicon.svg
        └── placeholder.svg
```

| File | Fungsi |
|---|---|
| `index.html` | Kerangka halaman: navbar, hero, keunggulan, katalog, bonus, "Mengapa Memilih Kami", FAQ, kontak, footer, modal detail, dan image viewer. Berisi juga metadata SEO/Open Graph dan skrip kecil yang menerapkan tema tersimpan sebelum halaman tampil. |
| `css/style.css` | Seluruh gaya. Warna Light/Dark berada di blok `:root` (terang) dan `[data-theme="dark"]` (gelap) di awal file, lalu komponen, section, modal, viewer, dan *media query* responsif. |
| `js/script.js` | Konfigurasi WhatsApp, data `PRODUCTS` dan `BONUSES`, serta seluruh logika antarmuka. |
| `assets/images/favicon.svg` | Ikon tab browser. |
| `assets/images/placeholder.svg` | Gambar pengganti jika foto gagal dimuat. |

Struktur `js/script.js`: **1.** Konfigurasi, **2.** Data, **3.** Helper, **4.** Render (kartu, galeri, bonus), **5.** UI (galeri, viewer, filter, modal, tema, FAQ, navigasi, animasi scroll).

---

## 5. Product Information

Data berikut diambil dari array `PRODUCTS` di `js/script.js`.

| Produk | Merek | Prosesor | RAM | Penyimpanan | Harga Normal* | Harga Promo* | Hemat* |
|---|---|---|---|---|---|---|---|
| Lenovo ThinkPad X390 | Lenovo | Intel Core i5 Gen 8 | 8GB | SSD 256GB | Rp3.800.000 | Rp3.250.000 | Rp550.000 |
| Dell Latitude 5310 | Dell | Intel Core i5 Gen 10 | 8GB | SSD 256GB | Rp4.850.000 | Rp4.250.000 | Rp600.000 |
| Lenovo ThinkPad T14s | Lenovo | Intel Core i5 Gen 11 | 8GB | SSD 256GB | Rp5.950.000 | Rp5.250.000 | Rp700.000 |

\* **Harga simulasi** untuk demonstrasi, bukan harga jual yang sebenarnya.

- **Ketersediaan**: semua produk menampilkan *"Konfirmasi Ketersediaan"*. Stok tidak dinyatakan.
- **Bonus** pada setiap produk: tas punggung, mouse wireless, dan charger original.
- **Foto**: setiap produk memiliki 3 foto sementara dari Unsplash.
- **Spesifikasi lain** (ukuran dan resolusi layar, kondisi baterai, sistem operasi, dimensi fisik) belum tersedia dan ditampilkan sebagai *"Konfirmasi kepada penjual"*.
- **Garansi**: ditampilkan sebagai *"Informasi garansi dapat dikonfirmasi kepada penjual"*.

---

## 6. Installation & Running

Tidak ada dependensi yang perlu diinstal.

**Cara 1 — buka langsung**

Buka file `index.html` di browser (klik dua kali, atau seret ke jendela browser).

**Cara 2 — server lokal** (disarankan, mendekati kondisi saat di-deploy)

Jalankan dari folder project, lalu buka `http://localhost:8000`:

```bash
# Jika Python terpasang
python -m http.server 8000
```

```bash
# Alternatif jika Node.js terpasang
npx serve .
```

Alternatif lain: ekstensi **Live Server** di VS Code.

> Pastikan komputer terhubung ke internet agar ikon Lucide, font, dan foto produk dapat dimuat.

---

## 7. Deployment ke GitHub Pages

Project ini tidak memerlukan proses build. File `index.html` berada di root dan semua path aset bersifat **relatif** (`css/style.css`, `js/script.js`, `assets/images/...`), sehingga aman ketika dipublikasikan di subpath repository (`https://<username>.github.io/<nama-repo>/`).

1. **Buat repository baru** di GitHub, misalnya `nexora-tech`.
2. **Push isi folder project** (pastikan `index.html` berada di root repository):

   ```bash
   git init
   git add .
   git commit -m "Initial commit: NEXORA TECH landing page"
   git branch -M main
   git remote add origin https://github.com/<username>/nexora-tech.git
   git push -u origin main
   ```

3. Di GitHub, buka **Settings → Pages**.
4. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
5. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
6. Tunggu beberapa menit. Website akan tersedia di:

   ```
   https://<username>.github.io/nexora-tech/
   ```

Untuk memperbarui website, cukup `git add`, `git commit`, dan `git push` ke branch `main`.

---

## 8. Configuration

Hampir semua pengaturan ada di bagian atas `js/script.js`.

### Nomor dan pesan WhatsApp

Ubah objek `WHATSAPP`:

```js
const WHATSAPP = {
  number: "6282113718377",   // format internasional tanpa +, spasi, atau tanda hubung
  brand: "NEXORA TECH",
  generalMessage: "Halo NEXORA TECH, saya ingin bertanya tentang koleksi laptop yang tersedia.",
  productMessage: (p) => { /* pesan per produk, memuat nama produk dan harga promo simulasi */ },
};
```

Seluruh tombol WhatsApp membaca nomor dari objek ini.

### Produk, harga, dan foto

Ubah atau tambahkan objek di array `PRODUCTS`:

```js
{
  id: "thinkpad-x390",              // unik, tanpa spasi
  brand: "Lenovo",                  // dipakai oleh filter merek
  name: "Lenovo ThinkPad X390",
  processor: "Intel Core i5 Gen 8",
  ram: "8GB",
  storage: "SSD 256GB",
  originalPrice: 3800000,           // angka (Rupiah), harga normal (dicoret)
  promoPrice: 3250000,              // angka (Rupiah), harga yang ditampilkan
  stockStatus: "Konfirmasi Ketersediaan",
  images: [ "...", "...", "..." ],  // 3 foto
  bonus: ["Tas punggung", "Mouse wireless", "Charger original"],
}
```

| Yang ingin diubah | Cara |
|---|---|
| **Harga** | Ubah `originalPrice` dan `promoPrice`. Nominal hemat dan persentase promo dihitung otomatis. |
| **Tanpa promo** | Hapus `originalPrice` atau samakan dengan `promoPrice`. Harga normal dan nominal hemat tidak ditampilkan. |
| **Harga belum ditentukan** | Isi `promoPrice: null`. Kartu menampilkan "Hubungi untuk Harga" dan produk berada di urutan akhir saat diurutkan. |
| **Status stok** | Ubah `stockStatus`, misalnya `"Tersedia"`. |
| **Foto produk** | Letakkan file di `assets/images/` lalu isi `images` dengan path relatif, misalnya `"assets/images/x390-1.jpg"`. Gunakan 3 foto per produk. Jangan memakai awalan `/` agar tetap berjalan di GitHub Pages. |
| **Merek baru** | Selain Lenovo dan Dell, tambahkan juga tombol filter pada bagian `.chips` di `index.html` (atribut `data-brand` harus sama dengan `brand`). |
| **Bonus** | Ubah array `BONUSES` (judul, ikon Lucide, deskripsi). Nama pada `bonus` di produk harus sama dengan `name` di `BONUSES` agar ikonnya sesuai. |
| **Teks disclaimer harga** | Ubah konstanta `DISCLAIMER`. Teks yang sama dipakai di bagian katalog dan modal detail. |

### Konten dan tampilan lainnya

| Yang ingin diubah | Lokasi |
|---|---|
| Judul halaman, meta description, Open Graph | `<head>` di `index.html` |
| Foto hero dan gambar Open Graph | URL Unsplash di `index.html` (elemen `<img>` di hero dan meta `og:image`) |
| Teks hero, FAQ, keunggulan, footer | `index.html` |
| Warna Light/Dark Mode | Blok `:root` dan `[data-theme="dark"]` di awal `css/style.css` |
| Kunci penyimpanan tema | Konstanta `THEME_KEY` di `js/script.js` (nilai bawaan `nexora-theme`) dan skrip kecil di `<head>` `index.html` |

---

## 9. Disclaimer

- **Harga dan promo** pada website ini merupakan **simulasi untuk demonstrasi**. Silakan hubungi penjual untuk informasi harga sebenarnya. Promo tidak dapat dianggap sebagai penawaran resmi.
- **Foto produk** adalah gambar ilustrasi dari Unsplash, **bukan foto unit yang sebenarnya dijual**.
- **Ketersediaan stok tidak dikonfirmasi** oleh website. Semua produk bertuliskan "Konfirmasi Ketersediaan".
- Spesifikasi di luar prosesor, RAM, dan penyimpanan, kondisi unit, serta ketentuan garansi **belum ditetapkan** dan harus dikonfirmasi langsung kepada penjual melalui WhatsApp.
- Website ini tidak memproses pembayaran online.
