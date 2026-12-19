# Hubungi

Direktori terbuka nomor call center, WhatsApp, email, dan pintasan IVR layanan pelanggan di Indonesia. Open-source, cepat, dan tanpa iklan.

## Stack

- **Framework:** Astro 7 (SSG) + React Islands (`SearchBar`)
- **Styling:** Tailwind CSS v4 dengan design tokens tunggal di `src/styles/tokens.css`
- **Pencarian:** MiniSearch (client-side fuzzy search)
- **Validasi Data:** JSON + Zod (`src/content.config.ts`)
- **Hosting:** Cloudflare Pages
- **Laporan nomor salah:** tombol di halaman layanan membuka GitHub Issue publik (perlu akun GitHub); situs tidak menyimpan laporan

## Menjalankan di Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:4321`.

## Perintah Tersedia

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan dev server lokal |
| `npm run build` | Validasi Zod + `astro check` + build statis ke `dist/` |
| `npm run preview` | Preview hasil build lokal |
| `npm run check:style` | Memastikan tidak ada kode hex mentah di `components/`, `pages/`, `layouts/`, `lib/` |
| `npm run check:logos` | Memastikan setiap berkas logo yang dirujuk data memang ada |
| `npm run check:stale` | Mendaftar data yang lebih dari 180 hari belum dicek ulang |
| `npm run audit:urls` | Memeriksa status HTTP seluruh `source_url` (WAF-aware) |

## Struktur Data

Seluruh data layanan disimpan per berkas di `data/services/<id>.json` dan divalidasi otomatis saat build oleh Zod. Lihat [CONTRIBUTING.md](./CONTRIBUTING.md) untuk panduan menambahkan atau memperbarui layanan.

## Lisensi

Kode sumber dirilis di bawah lisensi [MIT](./LICENSE).
