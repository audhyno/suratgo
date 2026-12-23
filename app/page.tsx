"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Printer, RotateCcw, Save, Sparkles } from "lucide-react";
import { defaultData, renderSuratHtml, templates, type SuratData } from "@/lib/surat";
import { ThemeToggle } from "@/components/theme-toggle";
import { PrintFrame, buildPreviewHtml } from "@/components/print-frame";

const STORE_KEY = "suratgo-v1";
const A4_W = 794;
const A4_H = 1123;

function parseData(raw: string): SuratData | null {
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object") return null;
    return { ...defaultData, ...v } as SuratData;
  } catch {
    return null;
  }
}

export default function Home() {
  const [data, setData] = useState<SuratData>(() => defaultData);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"form" | "preview">("form");
  const [showPrint, setShowPrint] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        const parsed = parseData(saved);
        if (parsed) setData(parsed);
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {
      /* quota */
    }
  }, [data, ready]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth - 8;
      setScale(Math.max(0.2, Math.min(1, w / A4_W)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const set = <K extends keyof SuratData>(key: K, value: SuratData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const pickTemplate = (id: SuratData["jenis"]) => {
    const t = templates.find((x) => x.id === id)!;
    setData((d) => ({
      ...d,
      jenis: id,
      perihal: d.perihal && d.perihal !== "Lamaran Pekerjaan" && d.perihal !== "Permohonan Izin" && d.perihal !== "Surat Keterangan" && d.perihal !== "Undangan" && d.perihal !== "Surat Pengantar" ? d.perihal : t.perihalDefault,
    }));
    notify(`Template: ${t.nama}`);
  };

  const loadSample = () => {
    setData((d) => ({
      ...d,
      kopInstansi: "PT Berkah Jaya",
      kopAlamat: "Jl. Merdeka No. 10, Jakarta Selatan – Telp. (021) 555-0100",
      nomor: "007/SJ/IX/2026",
      tanggal: new Date().toISOString().slice(0, 10),
      lampiran: "1 (satu) berkas",
      perihal: templates.find((t) => t.id === d.jenis)?.perihalDefault ?? "",
      tujuan: "HRD PT Berkah Jaya",
      nama: "Andi Pratama",
      tempatLahir: "Bandung",
      tanggalLahir: "1998-05-14",
      pekerjaan: "S1 Teknik Informatika",
      alamat: "Jl. Kenanga No. 5, Jakarta Selatan",
      detail1: d.jenis === "lamaran" ? "Staff Administrasi" : d.detail1,
      kota: "Jakarta",
      namaTtd: "Andi Pratama",
      jabatanTtd: "Hormat kami,",
    }));
    notify("Contoh dimuat");
  };

  const reset = () => {
    if (window.confirm("Reset semua isian surat?")) {
      setData(defaultData);
      notify("Direset");
    }
  };

  const exportHtml = () => {
    const blob = new Blob([renderSuratHtml(data)], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `surat-${data.jenis}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const previewHtml = useMemo(() => renderSuratHtml(data), [data]);

  const Field = ({
    label,
    field,
    multiline,
    type,
    placeholder,
    full,
  }: {
    label: string;
    field: keyof SuratData;
    multiline?: boolean;
    type?: string;
    placeholder?: string;
    full?: boolean;
  }) => (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="label">{label}</span>
      {multiline ? (
        <textarea
          className="textarea"
          value={data[field] as string}
          onChange={(e) => set(field, e.target.value.slice(0, 800) as never)}
          placeholder={placeholder}
        />
      ) : (
        <input
          className="input"
          type={type ?? "text"}
          value={data[field] as string}
          onChange={(e) => set(field, e.target.value.slice(0, 300) as never)}
          placeholder={placeholder}
        />
      )}
    </label>
  );

  const preview = (
    <div className="card p-3 sm:p-4" ref={containerRef}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="chip">A4 210×297 mm</span>
        <span className="text-[11px]" style={{ color: "var(--faint)" }}>
          {Math.round(scale * 100)}%
        </span>
      </div>
      <div className="overflow-hidden rounded-lg bg-white" style={{ height: A4_H * scale }}>
        <iframe
          title="Pratinjau surat"
          srcDoc={previewHtml}
          className="origin-top-left border-0"
          style={{ width: A4_W, height: A4_H, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh">
      <header
        className="no-print sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 78%, transparent)" }}
      >
        <div className="mx-auto flex max-w-[1200px] items-center gap-2 px-3 py-2.5 sm:px-6">
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[#04121c]"
            style={{ background: "linear-gradient(135deg,#38bdf8,#0284c7)" }}
            aria-hidden="true"
          >
            <FileText size={18} />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-tight">SuratGo</div>
            <div className="truncate text-[10px]" style={{ color: "var(--muted)" }}>
              generator surat resmi Indonesia · tersimpan di browser
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" className="btn hidden sm:inline-flex" onClick={loadSample}>
              <Sparkles size={14} /> Contoh
            </button>
            <button type="button" className="btn hidden sm:inline-flex" onClick={reset}>
              <RotateCcw size={14} /> Reset
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-3 pb-10 pt-4 sm:px-6">
        {/* Picker template */}
        <section className="no-print mb-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold">Pilih jenis surat</h2>
            <span className="chip">{templates.length} template</span>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {templates.map((t) => {
              const on = data.jenis === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => pickTemplate(t.id)}
                  aria-pressed={on}
                  className="min-w-[150px] shrink-0 rounded-xl border p-3 text-left transition lg:min-w-0"
                  style={
                    on
                      ? { borderColor: "var(--accent)", background: "color-mix(in srgb, var(--accent) 14%, transparent)" }
                      : { background: "var(--surface-2)" }
                  }
                >
                  <div className="text-lg leading-none" aria-hidden="true">
                    {t.emoji}
                  </div>
                  <div className="mt-1.5 text-xs font-bold leading-tight">{t.nama}</div>
                  <div className="mt-0.5 text-[10px] leading-snug" style={{ color: "var(--muted)" }}>
                    {t.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Mobile tabs */}
        <div className="no-print sticky top-[57px] z-30 mb-3 flex gap-1 rounded-xl border p-1 lg:hidden" style={{ background: "var(--bg-2)", borderColor: "var(--border)" }}>
          {(["form", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className="tap flex-1 rounded-lg px-3 py-2 text-xs font-bold transition"
              style={tab === t ? { background: "var(--surface-2)", color: "var(--text)" } : { color: "var(--muted)" }}
            >
              {t === "form" ? "Form" : "Pratinjau"}
            </button>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Form */}
          <div className={`min-w-0 space-y-4 ${tab === "form" ? "" : "hidden"} xl:block`}>
            <section className="card no-print p-4">
              <h2 className="mb-3 text-sm font-extrabold">1. Kop & nomor</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nama instansi" field="kopInstansi" placeholder="PT Berkah Jaya / Kelurahan Sukamaju" />
                <Field label="Alamat / kontak" field="kopAlamat" placeholder="Jl. Merdeka No. 10 …" />
                <Field label="Nomor surat" field="nomor" placeholder="007/SJ/IX/2026" />
                <Field label="Tanggal" field="tanggal" type="date" />
                <Field label="Lampiran" field="lampiran" placeholder="1 berkas (opsional)" />
                <Field label="Kepada / tujuan" field="tujuan" placeholder="Yth. HRD PT Berkah Jaya" />
                <Field label="Perihal" field="perihal" placeholder="Lamaran Pekerjaan" full />
              </div>
            </section>

            <section className="card no-print p-4">
              <h2 className="mb-3 text-sm font-extrabold">2. Data diri</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nama lengkap" field="nama" placeholder="Andi Pratama" />
                <Field label="Tempat lahir" field="tempatLahir" placeholder="Bandung" />
                <Field label="Tanggal lahir" field="tanggalLahir" type="date" />
                <Field label="Pendidikan / pekerjaan" field="pekerjaan" placeholder="S1 Teknik Informatika" />
                <Field label="Alamat" field="alamat" placeholder="Jl. Kenanga No. 5 …" full />
              </div>
            </section>

            <section className="card no-print p-4">
              <h2 className="mb-3 text-sm font-extrabold">3. Isi khusus</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label={data.jenis === "lamaran" ? "Posisi yang dilamar" : data.jenis === "izin" ? "Alasan izin" : data.jenis === "keterangan" ? "Isi keterangan" : data.jenis === "undangan" ? "Nama acara" : "Yang diperkenalkan"}
                  field="detail1"
                  placeholder={data.jenis === "lamaran" ? "Staff Administrasi" : data.jenis === "izin" ? "Sakit / urusan keluarga" : data.jenis === "keterangan" ? "Berstatus aktif bekerja" : data.jenis === "undangan" ? "Rapat koordinasi" : "Nama orang / dokumen"}
                  full
                />
                <Field
                  label={data.jenis === "izin" ? "Periode izin" : data.jenis === "undangan" ? "Hari / waktu & tempat" : data.jenis === "pengantar" ? "Keperluan" : "Tujuan penggunaan (opsional)"}
                  field="detail2"
                  placeholder={data.jenis === "izin" ? "Senin–Rabu, 20–22 Des 2026" : data.jenis === "undangan" ? "Kamis, 24 Des 2026 pukul 09.00" : data.jenis === "pengantar" ? "Mengurus keperluan" : "Melampirkan berkas"}
                  full
                />
              </div>
            </section>

            <section className="card no-print p-4">
              <h2 className="mb-3 text-sm font-extrabold">4. Tanda tangan</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Kota" field="kota" placeholder="Jakarta" />
                <Field label="Jabatan" field="jabatanTtd" placeholder="Hormat kami," />
                <Field label="Nama penandatangan" field="namaTtd" placeholder="Andi Pratama" full />
              </div>
            </section>

            <section className="card no-print p-4">
              <h2 className="mb-3 text-sm font-extrabold">Simpan & unduh</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" className="btn btn-primary w-full" onClick={() => setShowPrint(true)}>
                  <Printer size={15} /> Cetak / PDF
                </button>
                <button
                  type="button"
                  className="btn w-full"
                  onClick={() => {
                    try {
                      localStorage.setItem(STORE_KEY, JSON.stringify(data));
                    } catch {
                      /* quota */
                    }
                    notify("Draft tersimpan");
                  }}
                >
                  <Save size={15} /> Simpan draft
                </button>
                <button type="button" className="btn w-full sm:col-span-2" onClick={exportHtml}>
                  Unduh HTML surat
                </button>
              </div>
              <p className="mt-2 text-[11px]" style={{ color: "var(--faint)" }}>
                Draft tersimpan otomatis. Export PDF: tombol Cetak → pilih “Save as PDF”.
              </p>
            </section>
          </div>

          {/* Pratinjau */}
          <div className={`min-w-0 ${tab === "preview" ? "" : "hidden"} xl:block`}>
            <div className="xl:sticky xl:top-[70px]">{preview}</div>
          </div>
        </div>
      </main>

      <footer className="no-print mx-auto max-w-[1200px] px-3 pb-8 text-center text-xs sm:px-6" style={{ color: "var(--muted)" }}>
        Dibuat oleh{" "}
        <a href="https://audhyno.vercel.app" className="underline underline-offset-2" target="_blank" rel="noopener">
          Dude Audhyno Danarto
        </a>
      </footer>

      <PrintFrame html={showPrint ? buildPreviewHtml(data) : null} onClose={() => setShowPrint(false)} />

      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-2xl"
          style={{ borderColor: "var(--border-2)", background: "var(--bg-2)", color: "var(--text)" }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
