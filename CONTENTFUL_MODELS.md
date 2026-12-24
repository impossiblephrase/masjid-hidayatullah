# Panduan Content Model Contentful — Masjid Hidayatullah

Buat content model berikut di Contentful. Free tier maksimal **2 locale**: **en-US** (English, default) dan **id** (Indonesia).
Teks Korea diisi lewat field terpisah bernama `...Korea` (teks biasa, tidak wajib, isi dengan Hangul).
Jalankan `scripts/add-korean-fields.mjs` untuk menambahkan field Korea ke model yang sudah ada.

---

## 1. `mosqueInfo` — Info Masjid
> Single entry. Edit untuk mengubah nama, alamat, kontak.

| Field ID    | Nama          | Tipe         | Multilingual? |
|-------------|---------------|--------------|---------------|
| `name`      | Nama Masjid   | Short text   | ❌            |
| `location`  | Lokasi Singkat | Short text  | ❌            |
| `address`   | Alamat Lengkap | Short text  | ❌            |
| `phone`     | Telepon / WA  | Short text   | ❌            |
| `email`     | Email         | Short text   | ❌            |
| `founded`   | Tahun Berdiri | Short text   | ❌            |
| `facebook`  | URL Facebook  | Short text   | ❌            |
| `instagram` | URL Instagram | Short text   | ❌            |

---

## 2. `jadwalJumat` — Info Sholat Jumat
> Single entry. Update nama khatib setiap minggu.

| Field ID   | Nama        | Tipe       | Multilingual? |
|------------|-------------|------------|---------------|
| `khatib`   | Nama Khatib | Short text | ✅ (id/en) + `...Korea` |
| `catatan`  | Catatan     | Short text | ✅ (id/en) + `...Korea` |
| `aktif`    | Aktif       | Boolean    | ❌            |

---

## 3. `programMasjid` — Program & Kegiatan
> Multiple entries. Sudah ada API route.

| Field ID      | Nama        | Tipe       | Multilingual? |
|---------------|-------------|------------|---------------|
| `slug`        | Slug        | Short text | ❌            |
| `title`       | Judul       | Short text | ✅ (id/en)    |
| `description` | Deskripsi   | Long text  | ✅ (id/en)    |
| `icon`        | Icon        | Short text | ❌ (mosque/book/school/heart/youth/store) |
| `image`       | Gambar      | Media      | ❌            |
| `aktif`       | Aktif       | Boolean    | ❌            |
| `catatan`     | Catatan di popup (opsional) | Long text | ✅ (+ `catatanKorea`) |

(`catatan` & teks penutup halaman Program `berandaTeks.programPenutupJudul/Isi` ditambahkan oleh `scripts/add-program-fields.mjs`. Kosong = teks bawaan.)

---

## 4. `pengumumanMasjid` — Pengumuman Masjid
> Multiple entries. Sudah ada API route.

| Field ID   | Nama      | Tipe       | Multilingual? |
|------------|-----------|------------|---------------|
| `Judul`    | Judul     | Short text | ✅ (id/en)    |
| `Isi`      | Isi       | Long text  | ✅ (id/en)    |
| `Tanggal`  | Tanggal   | Date & time| ❌            |
| `Kategori` | Kategori  | Short text | ❌ (kajian/sosial/kegiatan/umum) |
| `Pinned`   | Pinned    | Boolean    | ❌            |
| `Aktif`    | Aktif     | Boolean    | ❌            |
| `Gambar`   | Gambar    | Media      | ❌            |

---

## 5. `koperasi_product` — Produk Koperasi
> Multiple entries. Sudah ada API route.

| Field ID    | Nama       | Tipe       | Multilingual? |
|-------------|------------|------------|---------------|
| `nama`      | Nama       | Short text | ✅ (id/en)    |
| `deskripsi` | Deskripsi  | Short text | ✅ (id/en)    |
| `harga`     | Harga (₩)  | Integer    | ❌            |
| `kategori`  | Kategori   | Short text | ❌ (makanan/minuman/sembako/pakaian/alat/layanan/lainnya) |
| `emoji`     | Emoji      | Short text | ❌            |
| `tersedia`  | Tersedia   | Boolean    | ❌            |
| `gambar`    | Gambar     | Media      | ❌            |

---

## 6. `pengumuman` — Pengumuman Koperasi
> Multiple entries. Sudah ada API route.

| Field ID  | Nama     | Tipe       | Multilingual? |
|-----------|----------|------------|---------------|
| `judul`   | Judul    | Short text | ✅ (id/en)    |
| `isi`     | Isi      | Long text  | ✅ (id/en)    |
| `tanggal` | Tanggal  | Date & time| ❌            |
| `tipe`    | Tipe     | Short text | ❌ (promo/info/penting) |
| `aktif`   | Aktif    | Boolean    | ❌            |

---

## 7. `gallery_item` — Galeri Foto
> Multiple entries. Sudah ada API route.

| Field ID   | Nama     | Tipe       | Multilingual? |
|------------|----------|------------|---------------|
| `title`    | Judul    | Short text | ✅ (id/en)    |
| `image`    | Foto     | Media      | ❌            |
| `category` | Kategori | Short text | ❌            |

---

## ⚠️ Catatan Penting

0. Field `...Korea` yang ditambahkan script: `judulKorea`, `isiKorea` (pengumuman masjid & koperasi), `namaKorea`, `deskripsiKorea` (produk), `titleKorea`, `descriptionKorea`, `scheduleKorea` (program), `khatibKorea`, `catatanKorea` (jadwal Jumat). Kosong = versi Korea memakai teks English.
1. **1 Free account = 1 Space** — buat akun Contentful terpisah untuk masjid
2. Env variables yang perlu di `.env.local`:
   ```
   CONTENTFUL_SPACE_ID=xxx
   CONTENTFUL_ACCESS_TOKEN=xxx
   ```
3. Semua API route memakai `locale=*` — Contentful cukup punya locale `en-US` dan `id` (free tier maks 2)
4. Data dummy di `app/data.ts` tetap aktif sebagai **fallback** saat Contentful kosong

---

## Model halaman & koperasi (dibuat oleh `scripts/create-koperasi-cms.mjs`)

- **Kartu Koperasi** (`kartuKoperasi`): kartu di section Koperasi beranda. Field `aktif` = tampil/sembunyi, `urutan`, `emoji`, `halaman` (buka Halaman Kustom) atau `tautanLuar`.
- **Bagian Halaman** (`bagianHalaman`): blok penyusun halaman. Jenis: `teks`, `kartu`, `gambar`, `ajakan`. Warna latar: terang / abu / hijau.
- **Halaman Kustom** (`halamanKustom`): halaman baru di `/p/<slug>`, disusun dari daftar Bagian Halaman (urutan = urutan tampil).
- **Info Koperasi** (`infoKoperasi`, satu entry): deskripsi, manfaat (satu per baris), jam operasional, teks ajakan bergabung.

Semua entry yang dirujuk (bagian, kartu, halaman) harus berstatus **Published** agar tampil di website.

## Beranda baru (desain "Zamrud & Emas")
Dibuat oleh `scripts/create-beranda-cms.mjs`:
- `berandaTeks` (1 entry): teks hero (eyebrow, judul 1 & 2, deskripsi, 2 tombol) + versi Korea (`...Korea`).
- `berandaTeks.ajakanMakmur` (+ `ajakanMakmurKorea`): kalimat ajakan di bawah ayat At-Taubah (kartu mihrab dekat bagian bawah beranda). Ditambahkan oleh `scripts/add-ajakan-field.mjs`. Kosong = teks bawaan.
- `ayatPilihan` (banyak, OPSIONAL): `arab`, `terjemah`, `sumber`, `aktif`, `urutan`. Situs sudah membawa 365 ayat & hadits bawaan (`data/ayat-harian.json`, daftar pemeriksaan di `docs/ayat-harian-review.md`). Entri di Contentful hanya ditambahkan setelah 365 itu. Satu tampil per hari, berganti otomatis.
- `rekeningDonasi` (banyak, TANPA data contoh): `bank`, `nomorRekening`, `atasNama`, `catatan`, `qris` (gambar), `aktif`, `urutan`.
  Jika ada entry aktif, bagian Infaq menampilkan kartu rekening + tombol salin; jika kosong, tampil ajakan biasa.
