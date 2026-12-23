"use client";
import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { useLang } from "./LangContext";
import { h } from "./home/strings";

/**
 * Popup bersama: bottom sheet di HP, dialog di tengah pada layar lebar.
 * Menutup lewat Esc, klik latar, atau tombol X. Mengunci scroll halaman selama terbuka.
 */
export default function Sheet({
  onClose, children, label, wide = false,
}: { onClose: () => void; children: ReactNode; label: string; wide?: boolean }) {
  const { lang } = useLang();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={label}>
      <div className="sheet-fade absolute inset-0 bg-zamrud-deep/75 backdrop-blur-sm" onClick={onClose} />
      <div className={`sheet-in relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-kertas shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.5)] sm:rounded-[2rem] ${wide ? "sm:max-w-3xl" : "sm:max-w-xl"}`}>
        <button onClick={onClose} aria-label={h(lang, "close")}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-kertas/90 text-zamrud-dark shadow-md ring-1 ring-zamrud/10 transition hover:bg-white">
          <X className="h-5 w-5" />
        </button>
        <div className="overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
