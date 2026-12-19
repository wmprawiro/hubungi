# Panduan Kontribusi

Terima kasih sudah ikut menjaga data **Hubungi** tetap akurat dan bermanfaat.

## Cara Menambah atau Memperbarui Layanan

1. Fork repositori ini dan buat branch baru.
2. Tambah atau ubah berkas JSON di `data/services/<id>.json` (gunakan huruf kecil dan tanda hubung untuk `id`, misal `bank-bca.json`).
3. Pastikan setiap entri memenuhi aturan validasi Zod di `src/content.config.ts`:
   - `source_url` **wajib** berupa tautan `https://` langsung ke laman kontak publik milik penyedia layanan.
   - `channels.whatsapp`: gunakan format internasional `62...` tanpa spasi atau tanda `+` (misal `"628111500998"`), atau `null` jika penyedia tidak melayani CS interaktif lewat WhatsApp.
   - `channels.phones`: boleh kosong (`[]`) jika penyedia memang tidak memiliki nomor telepon call center.
   - `last_verified` dan `ivr.last_verified`: wajib format tanggal `YYYY-MM-DD`.
   - `logo` (opsional): simpan aset lokal ringan di `public/logos/<id>.webp` (maksimal 128×128 px) atau `.svg` dengan path `/logos/<id>.webp`.
     Jika belum ada logo, kosongkan field `logo` agar tampil monogram. Jangan menulis path yang berkasnya belum ada.
4. Jalankan pengecekan sebelum membuka Pull Request:

```bash
npm run check:style
npm run check:logos
npm run build
```

## Aturan Gaya Kode & UI

- Jangan menulis kode warna hex mentah di `src/components/**`, `src/pages/**`, atau `src/layouts/**`. Gunakan semantic token yang didefinisikan di `src/styles/tokens.css`.
- Gunakan komponen primitif yang sudah ada di `src/components/ui/`.

## Keamanan Data

- Setiap perubahan pada `data/services/` wajib menyertakan tautan `source_url` yang dapat diverifikasi.
- Pull Request tanpa bukti sumber atau berisi nomor yang tidak dapat diverifikasi akan ditolak.
