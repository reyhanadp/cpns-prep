# Latihan SKD CPNS

Web latihan soal SKD CPNS (TWK, TIU, TKP) dengan pembahasan dan simulasi 110 soal / 100 menit. Statis, tanpa backend; progres tersimpan di `localStorage` browser.

## Format
- TWK 30 soal (passing grade 65), TIU 35 soal (80), TKP 45 soal (166). Benar = 5 poin (TWK/TIU), TKP 1–5 poin per opsi.
- Cek angka resmi terbaru di pengumuman BKN/KemenPANRB.
- Soal adalah buatan sendiri untuk latihan, bukan soal asli ujian.

## Jalankan
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # validasi bank soal + scoring
npm run build      # output ke dist/
```

## Menambah soal
Tambah file `src/data/{twk,tiu,tkp}/nama.ts` yang mengekspor default `Soal[]` (pakai `buatPG` / `buatTKPUrut` dari `src/data/types.ts`). File otomatis terdaftar. `npm test` memeriksa format.
Soal numerik/figural TIU dihasilkan oleh `node scripts/gen-numerik.mjs` (output `src/data/tiu/gen-*.ts`).

## Deploy ke Vercel
Push ke GitHub, import repo di Vercel. Preset Vite, build `npm run build`, output `dist`. `vercel.json` sudah ada.

## Data formasi
Halaman **Formasi** memakai snapshot data publik SSCASN BKN di `public/formasi.json`. Perbarui dengan `node scripts/fetch-formasi.mjs` (mengunduh dari API publik lalu memadatkan). Selalu cek ulang persyaratan di sscasn.bkn.go.id.
