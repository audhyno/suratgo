"use client";

import { useEffect } from "react";
import { Printer, X } from "lucide-react";
import { renderSuratHtml, type SuratData } from "@/lib/surat";

export function PrintFrame({ html, onClose }: { html: string | null; onClose: () => void }) {
  useEffect(() => {
    if (!html) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [html, onClose]);

  if (!html) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-sm no-print">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 text-white">
        <span className="text-xs font-semibold">Pratinjau cetak — pilih “Save as PDF” di dialog print</span>
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary" onClick={() => printFrame(html)}>
            <Printer size={14} /> Cetak
          </button>
          <button type="button" className="btn" onClick={onClose} aria-label="Tutup pratinjau">
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4">
        <iframe
          title="Pratinjau Surat"
          srcDoc={html}
          className="mx-auto h-full w-full max-w-[840px] rounded-xl border-0 bg-white"
          style={{ boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}
        />
      </div>
    </div>
  );
}

export function printFrame(html: string) {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);
  iframe.srcdoc = html;
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => iframe.remove(), 800);
    }
  };
}

export function buildPreviewHtml(d: SuratData): string {
  return renderSuratHtml(d);
}
