export type JenisSurat = "lamaran" | "izin" | "keterangan" | "undangan" | "pengantar";

export interface SuratData {
  jenis: JenisSurat;
  kopInstansi: string;
  kopAlamat: string;
  nomor: string;
  tanggal: string;
  lampiran: string;
  perihal: string;
  tujuan: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string;
  pekerjaan: string;
  alamat: string;
  detail1: string;
  detail2: string;
  kota: string;
  namaTtd: string;
  jabatanTtd: string;
}

export const defaultData: SuratData = {
  jenis: "lamaran",
  kopInstansi: "",
  kopAlamat: "",
  nomor: "",
  tanggal: "",
  lampiran: "",
  perihal: "",
  tujuan: "",
  nama: "",
  tempatLahir: "",
  tanggalLahir: "",
  pekerjaan: "",
  alamat: "",
  detail1: "",
  detail2: "",
  kota: "",
  namaTtd: "",
  jabatanTtd: "",
};

export interface TemplateDef {
  id: JenisSurat;
  nama: string;
  desc: string;
  emoji: string;
  perihalDefault: string;
}

export const templates: TemplateDef[] = [
  { id: "lamaran", nama: "Surat Lamaran Kerja", desc: "Melamar posisi di perusahaan", emoji: "💼", perihalDefault: "Lamaran Pekerjaan" },
  { id: "izin", nama: "Surat Izin", desc: "Izin tidak masuk kerja / sekolah", emoji: "🕊️", perihalDefault: "Permohonan Izin" },
  { id: "keterangan", nama: "Surat Keterangan", desc: "Keterangan domisili, kerja, dll", emoji: "📄", perihalDefault: "Surat Keterangan" },
  { id: "undangan", nama: "Surat Undangan", desc: "Undangan acara resmi", emoji: "✉️", perihalDefault: "Undangan" },
  { id: "pengantar", nama: "Surat Pengantar", desc: "Pengantar dokumen / orang", emoji: "➡️", perihalDefault: "Surat Pengantar" },
];

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function tanggalIndo(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return iso;
  const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

const hariIndo = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return "";
  return ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][d.getDay()];
};

function paragrafIsi(d: SuratData): string[] {
  const nama = d.nama || "[Nama Anda]";
  const tl = [d.tempatLahir, d.tanggalLahir ? tanggalIndo(d.tanggalLahir) : ""].filter(Boolean).join(", ");
  switch (d.jenis) {
    case "lamaran": {
      const posisi = d.detail1 || "[Posisi yang dilamar]";
      const perusahaan = d.tujuan || "[Nama Perusahaan]";
      return [
        `Dengan hormat,`,

        `Berdasarkan informasi yang saya peroleh, saya bermaksud mengajukan lamaran pekerjaan untuk posisi <b>${esc(posisi)}</b> di <b>${esc(perusahaan)}</b>. Adapun data diri saya sebagai berikut:`,
        `<b>Nama</b> : ${esc(nama)}${tl ? `<br/><b>Tempat, tanggal lahir</b> : ${esc(tl)}` : ""}${d.pekerjaan ? `<br/><b>Pendidikan / pekerjaan</b> : ${esc(d.pekerjaan)}` : ""}${d.alamat ? `<br/><b>Alamat</b> : ${esc(d.alamat)}` : ""}`,

        `Sebagai bahan pertimbangan, bersama surat ini saya lampirkan daftar riwayat hidup, ijazah, dan dokumen pendukung lainnya.`,

        `Besarnya harapan saya untuk dapat diberikan kesempatan mengikuti tahap seleksi dan wawancara. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.`,
      ];
    }
    case "izin": {
      const penerima = d.tujuan || "[Penerima izin]";
      const alasan = d.detail1 || "[alasan]";
      const mulai = d.detail2 || "[tanggal mulai - selesai]";
      return [
        `Dengan hormat,`,

        `Saya yang bertanda tangan di bawah ini:${tl ? `<br/><b>Nama</b> : ${esc(nama)}<br/><b>Tempat, tanggal lahir</b> : ${esc(tl)}` : `<br/><b>Nama</b> : ${esc(nama)}`}${d.pekerjaan ? `<br/><b>Pekerjaan</b> : ${esc(d.pekerjaan)}` : ""}${d.alamat ? `<br/><b>Alamat</b> : ${esc(d.alamat)}` : ""}`,

        `Dengan ini mengajukan izin <b>${esc(alasan)}</b> kepada Bapak/Ibu ${esc(penerima)} pada <b>${esc(mulai)}</b>.`,

        `Demikian permohonan ini saya sampaikan. Atas perhatian dan izin yang diberikan, saya ucapkan terima kasih.`,
      ];
    }
    case "keterangan": {
      const yangDiketahui = d.tujuan || "[pihak yang membutuhkan]";
      const isiKeterangan = d.detail1 || "[isi keterangan]";
      return [
        `Yang bertanda tangan di bawah ini:${tl ? `<br/><b>Nama</b> : ${esc(nama)}<br/><b>Tempat, tanggal lahir</b> : ${esc(tl)}` : `<br/><b>Nama</b> : ${esc(nama)}`}${d.pekerjaan ? `<br/><b>Pekerjaan</b> : ${esc(d.pekerjaan)}` : ""}${d.alamat ? `<br/><b>Alamat</b> : ${esc(d.alamat)}` : ""}`,

        `Dengan ini menerangkan dengan sebenarnya bahwa <b>${esc(isiKeterangan)}</b>.`,

        `Surat keterangan ini dibuat untuk keperluan <b>${esc(yangDiketahui)}</b> dan dapat dipergunakan sebagaimana mestinya.`,

        `Demikian surat keterangan ini dibuat dengan sebenar-benarnya untuk dipergunakan oleh yang bersangkutan.`,
      ];
    }
    case "undangan": {
      const acara = d.detail1 || "[nama acara]";
      const waktuTempat = d.detail2 || "[hari, tanggal, waktu & tempat]";
      const penerima = d.tujuan || "[Bapak/Ibu/Saudara/i]";
      return [
        `Dengan hormat,`,

        `Dengan ini kami bermaksud mengundang Bapak/Ibu/Saudara/i ${esc(penerima)} untuk hadir dalam <b>${esc(acara)}</b> yang akan diselenggarakan pada:`,

        `<b>Hari / tanggal</b> : ${esc(waktuTempat)}${d.alamat ? `<br/><b>Tempat</b> : ${esc(d.alamat)}` : ""}`,

        `Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.`,

        `Atas perhatian dan kehadirannya, kami ucapkan terima kasih.`,
      ];
    }
    case "pengantar": {
      const yangDiantar = d.detail1 || "[nama / dokumen yang diperkenalkan]";
      const keperluan = d.detail2 || "[keperluan]";
      const penerima = d.tujuan || "[pihak tujuan]";
      return [
        `Dengan hormat,`,

        `Yang bertanda tangan di bawah ini menerangkan bahwa:<br/><b>Nama</b> : ${esc(nama)}${d.pekerjaan ? `<br/><b>Jabatan / instansi</b> : ${esc(d.pekerjaan)}` : ""}${d.alamat ? `<br/><b>Alamat</b> : ${esc(d.alamat)}` : ""}`,

        `Dengan surat pengantar ini kami memperkenalkan / meneruskan <b>${esc(yangDiantar)}</b> kepada Bapak/Ibu ${esc(penerima)} untuk keperluan <b>${esc(keperluan)}</b>.`,

        `Mohon kepada Bapak/Ibu untuk dapat membantu dan memberikan izin sebagaimana mestinya.`,

        `Demikian surat pengantar ini kami buat. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.`,
      ];
    }
  }
}

export function renderSuratHtml(d: SuratData): string {
  const tgl = d.tanggal ? tanggalIndo(d.tanggal) : "";
  const paragraf = paragrafIsi(d);
  const kop = d.kopInstansi || d.kopAlamat;

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8"/>
<style>
  @page { size: A4; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.6; color: #111; width: 794px; min-height: 1123px; padding: 56px 64px; background: #fff; }
  .kop { text-align: center; border-bottom: 3px double #111; padding-bottom: 10px; margin-bottom: 22px; }
  .kop h1 { font-size: 17pt; letter-spacing: 1.5px; text-transform: uppercase; }
  .kop p { font-size: 10.5pt; margin-top: 2px; }
  .no-kop { text-align: center; font-size: 11pt; letter-spacing: 1px; margin-bottom: 22px; }
  .baris { display: flex; margin-bottom: 4px; font-size: 12pt; }
  .baris .k { width: 110px; flex-shrink: 0; }
  .baris .v { flex: 1; }
  .space { height: 14px; }
  p { text-align: justify; margin-bottom: 12px; }
  .data p { margin-bottom: 3px; }
  .ttd { margin-top: 34px; width: 260px; margin-left: auto; text-align: center; }
  .ttd .jbt { margin-bottom: 64px; }
  .ttd .nm { font-weight: bold; text-decoration: underline; }
  .ttd .kota { text-align: right; margin-bottom: 4px; }
</style>
</head>
<body>
  ${kop ? `<div class="kop"><h1>${esc(d.kopInstansi || "INSTANSI")}</h1>${d.kopAlamat ? `<p>${esc(d.kopAlamat)}</p>` : ""}</div>` : ""}
  ${d.nomor || tgl ? `<div class="no-kop">${d.nomor ? `Nomor: ${esc(d.nomor)}` : ""}${d.nomor && tgl ? " &nbsp;&nbsp;|&nbsp;&nbsp; " : ""}${tgl ? `Tanggal: ${tgl}` : ""}</div>` : ""}
  ${d.lampiran || d.perihal ? `<div class="baris"><span class="k">${d.lampiran ? "Lampiran" : ""}</span><span class="v">${esc(d.lampiran)}</span></div><div class="baris"><span class="k">Perihal</span><span class="v"><b>${esc(d.perihal)}</b></span></div>` : ""}
  ${d.tujuan && d.jenis !== "undangan" ? `<div class="space"></div><div class="baris"><span class="k">Kepada</span><span class="v"><b>Yth. ${esc(d.tujuan)}</b></span></div>` : ""}
  ${d.jenis === "undangan" ? `<div class="space"></div>` : ""}
  <div class="space"></div>
  ${paragraf.map((p) => `<p>${p}</p>`).join("\n  ")}
  <div class="ttd">
    ${d.kota || tgl ? `<div class="kota">${esc(d.kota)}${d.kota && tgl ? ", " : ""}${tgl}</div>` : ""}
    <div class="jbt">${esc(d.jabatanTtd || "Hormat kami,")}</div>
    <div class="nm">${esc(d.namaTtd || "[Nama]")}</div>
  </div>
</body>
</html>`;
}
