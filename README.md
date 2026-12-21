# SuratGo

Generator surat resmi Indonesia. Isi form, lihat pratinjau A4 langsung, cetak ke PDF. Semua di browser, tanpa akun, tanpa server.

**Live**: https://suratgo-delta.vercel.app

## Fitur

- **5 template surat**: lamaran kerja, izin, keterangan, undangan, pengantar
- **Kop instansi** + nomor surat + tanggal otomatis format Indonesia (`21 Desember 2026`)
- **Data diri**: nama, tempat/tanggal lahir, pekerjaan, alamat
- **Isi khusus per jenis surat**: posisi dilamar, alasan izin, isi keterangan, nama acara, dll
- **Tanda tangan**: kota, jabatan, nama penandatangan
- **Pratinjau A4 live** (794×1123, auto-fit zoom)
- **PDF via print dialog** (pilih "Save as PDF")
- **Export HTML** surat
- **Draft auto-save** ke localStorage
- **Dark / light mode**

## Cara pakai

1. Pilih jenis surat
2. Isi form (data tersimpan otomatis)
3. Klik **Cetak / PDF** → pilih "Save as PDF" di dialog print

## Teknologi

Next.js 16 · React 19 · Tailwind CSS 4 · TypeScript · lucide-react. Client-side penuh, tidak ada data yang dikirim ke server.

## Jalankan lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Deploy

```bash
npx vercel deploy --prod --yes
```

## Struktur

```
app/page.tsx            UI utama (form + pratinjau + tab mobile)
lib/surat.ts            Template data + renderSuratHtml (A4)
components/print-frame.tsx   Overlay cetak + iframe print
components/theme-toggle.tsx  Toggle dark/light
```
