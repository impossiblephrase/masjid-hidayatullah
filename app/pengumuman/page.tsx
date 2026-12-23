"use client";
import { useState, useEffect, useMemo } from "react";
import { X, Calendar, Image as ImageIcon, Megaphone } from "lucide-react";
import { useLang } from "../../components/LangContext";
import { t } from "../i18n";
import { PENGUMUMAN_MASJID } from "../data";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import Image from "next/image";

type AnnouncementWithImage = {
  id: string;
  judul: { id: string; en: string; ko: string };
  isi: { id: string; en: string; ko: string };
  tanggal: string;
  kategori: "kajian" | "sosial" | "kegiatan" | "umum";
  pinned: boolean;
  aktif: boolean;
  gambar?: string;
};

const KATEGORI_STYLE: Record<string, { bg: string; text: string; icon: string; label: { id: string; en: string; ko: string } }> = {
  kajian:   { bg: "#dbeafe", text: "#1e40af", icon: "📖", label: { id: "Kajian",   en: "Study Circle", ko: "학습 모임" } },
  sosial:   { bg: "#fce7f3", text: "#9d174d", icon: "", label: { id: "Sosial",   en: "Social",       ko: "사회"     } },
  kegiatan: { bg: "#fef9c3", text: "#a16207", icon: "📅", label: { id: "Kegiatan", en: "Events",       ko: "행사"     } },
  umum:     { bg: "#f3f4f6", text: "#374151", icon: "📢", label: { id: "Umum",     en: "General",      ko: "일반"     } },
};

// ── Modal detail pengumuman ───────────────────────────────────
function DetailModal({
  item,
  lang,
  onClose,
}: {
  item: AnnouncementWithImage;
  lang: string;
  onClose: () => void;
}) {
  const style   = KATEGORI_STYLE[item.kategori] ?? KATEGORI_STYLE.umum;
  const judul   = item.judul[lang as keyof typeof item.judul];
  const isi     = item.isi[lang as keyof typeof item.isi];
  const katLabel = style.label[lang as keyof typeof style.label];
  const [lightbox, setLightbox] = useState(false);

  // Tutup modal ketika tekan Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Kunci scroll body saat modal terbuka
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      {/* Modal panel — klik di dalam tidak tutup */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Tombol tutup melayang */}
        <button
          onClick={onClose}
          className="fixed top-6 right-6 z-[60] w-10 h-10 rounded-full flex items-center justify-center transition-all bg-white/20 hover:bg-white/40 text-white backdrop-blur-md border border-white/20 md:flex hidden"
          aria-label="Tutup"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header Mobile (Tutup) */}
        <div className="md:hidden flex justify-end p-4 absolute top-0 right-0 z-10">
           <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-black/10 backdrop-blur-sm"
          >
            <X className="w-5 h-5 text-gray-800" />
          </button>
        </div>

        {/* Area Gambar - Menampilkan Gambar Secara Penuh mengikuti lebar */}
        {item.gambar ? (
          <div className="w-full">
           <img
              src={item.gambar}
              alt={judul}
              className="w-full h-auto block rounded-t-2xl cursor-zoom-in"
              onClick={() => setLightbox(true)}
            />
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center rounded-t-2xl"
               style={{ background: "linear-gradient(135deg, #f0fdf4, #dcfce7)" }}>
            <span className="text-5xl">{style.icon}</span>
          </div>
        )}

        {/* Konten Detail di Bawah Gambar */}
        <div className="p-6 sm:p-10 bg-white">
          {/* Badge kategori + tanggal */}
          <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
            <div className="flex gap-2 items-center">
              <span
                className="text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm"
                style={{ background: style.bg, color: style.text }}
              >
                {style.icon} {katLabel}
              </span>
              {item.pinned && (
                <span className="text-xs font-bold px-3 py-1.5 rounded-full shadow-sm"
                      style={{ background: "#fef9c3", color: "#a16207" }}>
                  📌 {t(lang as any, "pengumuman_pinned")}
                </span>
              )}
            </div>
            <span className="text-sm text-gray-400 font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {new Date(item.tanggal).toLocaleDateString(
                lang === "id" ? "id-ID" : lang === "ko" ? "ko-KR" : "en-US",
                { year: "numeric", month: "long", day: "numeric" }
              )}
            </span>
          </div>

          {/* Judul */}
          <h2 className="text-lg md:text-xl font-bold text-gray-900 leading-tight mb-6"
              style={{ fontFamily: "var(--font-display)" }}>
            {judul}
          </h2>

          {/* Garis Pemisah Halus */}
          <div className="w-16 h-1 bg-green-600 rounded-full mb-2"></div>

          {/* Isi — render newline sebagai paragraf */}
          <div className="text-gray-700 leading-relaxed text-base prose prose-sm max-w-none prose-headings:text-gray-900 prose-a:text-green-700">
          <ReactMarkdown
            remarkPlugins={[remarkBreaks]}
            components={{
              img: ({ src, alt }) => (
                <img
                  src={src}
                  alt={alt ?? ""}
                  className="w-full rounded-xl my-4 object-cover"
                />
              ),
            }}
          >
            {isi}
          </ReactMarkdown>
          </div>

          {/* Tombol Kembali (Bawah) */}
          <button
            onClick={onClose}
            className="mt-12 w-full py-4 rounded-2xl text-white font-bold text-base transition-all hover:brightness-110 shadow-lg shadow-green-900/10"
            style={{ background: "linear-gradient(135deg, #15803d, #16a34a)" }}
          >
            {({ id: "Tutup Pengumuman", en: "Close Announcement", ko: "닫기" } as Record<string,string>)[lang] ?? "Tutup"}
          </button>
        </div>
      </div>
      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.92)" }}
          onClick={() => setLightbox(false)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center text-white"
            style={{ background: "rgba(255,255,255,0.15)" }}
            onClick={() => setLightbox(false)}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={item.gambar!}
            alt={judul}
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

// ── Page utama ────────────────────────────────────────────────
export default function PengumumanPage() {
  const { lang } = useLang();
  const [pengumuman, setPengumuman]     = useState<AnnouncementWithImage[]>([]);
  const [loading, setLoading]           = useState(true);
  const [selectedKat, setSelectedKat]   = useState<string | null>(null);
  const [activeItem, setActiveItem]     = useState<AnnouncementWithImage | null>(null);

  useEffect(() => {
    const fetchPengumuman = async () => {
      try {
        const res = await fetch("/api/contentful/pengumuman");
        if (res.ok) {
          const data = await res.json();
          const normalize = (list: AnnouncementWithImage[]) =>
            list.map(p => {
              const k = String(p.kategori ?? "").trim().toLowerCase();
              return { ...p, kategori: (k in KATEGORI_STYLE ? k : "umum") as AnnouncementWithImage["kategori"] };
            });
          setPengumuman(normalize(data.length > 0 ? data : PENGUMUMAN_MASJID as AnnouncementWithImage[]));
        } else {
          setPengumuman(PENGUMUMAN_MASJID as AnnouncementWithImage[]);
        }
      } catch {
        setPengumuman(PENGUMUMAN_MASJID as AnnouncementWithImage[]);
      } finally {
        setLoading(false);
      }
    };
    fetchPengumuman();
  }, []);

  const filtered = useMemo(() => {
    return pengumuman
      .filter(p => p.aktif)
      .filter(p => !selectedKat || p.kategori === selectedKat)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return b.pinned ? 1 : -1;
        return new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime();
      });
  }, [pengumuman, selectedKat]);

  const categories = useMemo(() => {
    const cats = new Set(pengumuman.filter(p => p.aktif).map(p => p.kategori));
    return Array.from(cats);
  }, [pengumuman]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Modal */}
      {activeItem && (
        <DetailModal
          item={activeItem}
          lang={lang}
          onClose={() => setActiveItem(null)}
        />
      )}

      {/* Hero */}
      <div className="text-white py-36 px-6"
           style={{ background: "linear-gradient(135deg, #052e16 0%, #15803d 100%)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                     style={{ background: "rgba(255,255,255,0.15)" }}>
                  <Megaphone className="w-5 h-5 text-white" />
                </div>
                <span className="text-green-300 text-xs font-semibold uppercase tracking-widest">
                  Masjid Hidayatullah
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
                {t(lang, "pengumuman_page_title1")}{" "}
                <em className="not-italic" style={{ color: "#4ade80" }}>
                  {t(lang, "pengumuman_page_title2")}
                </em>
              </h1>
              <p className="text-green-200 text-sm max-w-md">{t(lang, "pengumuman_page_desc")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Filter kategori */}
        {categories.length > 0 && (
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedKat(null)}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                style={{
                  background: !selectedKat ? "#15803d" : "white",
                  color:      !selectedKat ? "white" : "#374151",
                  border:     !selectedKat ? "1px solid #15803d" : "1px solid #e5e7eb",
                  boxShadow:  !selectedKat ? "0 2px 8px rgba(21,128,61,0.3)" : undefined,
                }}
              >
                {t(lang, "pengumuman_filter_all")}
              </button>
              {categories.map(kat => {
                const s = KATEGORI_STYLE[kat] ?? KATEGORI_STYLE.umum;
                return (
                  <button
                    key={kat}
                    onClick={() => setSelectedKat(kat)}
                    className="px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1.5"
                    style={{
                      background: selectedKat === kat ? s.bg    : "white",
                      color:      selectedKat === kat ? s.text  : "#374151",
                      border:     selectedKat === kat ? `1px solid ${s.text}` : "1px solid #e5e7eb",
                      boxShadow:  selectedKat === kat ? `0 2px 8px ${s.bg}` : undefined,
                    }}
                  >
                    <span>{s.icon}</span>
                    {s.label[lang as keyof typeof s.label]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 text-gray-400">
            <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-30 animate-pulse" />
            <p>{t(lang, "pengumuman_loading")}</p>
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{t(lang, "pengumuman_empty")}</p>
          </div>
        )}

        {/* Grid kartu */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map(item => {
              const s      = KATEGORI_STYLE[item.kategori] ?? KATEGORI_STYLE.umum;
              const judul  = item.judul[lang as keyof typeof item.judul];
              const isi    = item.isi[lang as keyof typeof item.isi];
              const katLabel = s.label[lang as keyof typeof s.label];

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveItem(item)}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col cursor-pointer"
                >
                  {/* Gambar */}
                  {item.gambar ? (
                    <div 
                      className="h-48 overflow-hidden bg-gray-100 relative cursor-pointer"
                      onClick={() => setActiveItem(item)}
                    >
                      <img
                        src={item.gambar}
                        alt={judul}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                      {item.pinned && (
                        <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold"
                             style={{ background: "#fef9c3", color: "#a16207" }}>
                          ⭐ {t(lang, "pengumuman_pinned")}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-50">
                      <div className="text-center">
                        <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">{t(lang, "pengumuman_no_image")}</p>
                      </div>
                    </div>
                  )}

                  {/* Konten kartu */}
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                      <span className="text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1"
                            style={{ background: s.bg, color: s.text }}>
                        <span>{s.icon}</span> {katLabel}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.tanggal).toLocaleDateString(
                          lang === "id" ? "id-ID" : lang === "ko" ? "ko-KR" : "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </span>
                    </div>

                    <h3 className="font-bold text-lg text-gray-900 mb-2 leading-snug line-clamp-2">
                      {judul}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-4 line-clamp-3">
                      {isi}
                    </p>

                    {/* Tombol selengkapnya → buka modal */}
                    <button
                      onClick={() => setActiveItem(item)}
                      className="inline-flex items-center gap-1 font-semibold text-sm transition-colors self-start"
                      style={{ color: "#15803d" }}
                    >
                      {t(lang, "pengumuman_read_more")} →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Contentful note */}
        <div className="mt-16 p-6 rounded-xl border border-dashed border-green-200 bg-green-50 text-center">
          <p className="text-green-700 text-sm">
            💡 {t(lang, "pengumuman_contentful_note")}{" "}
            <a href="https://contentful.com" target="_blank" rel="noopener noreferrer"
               className="font-semibold underline hover:text-green-900">
              Contentful CMS
            </a>.{" "}
            {t(lang, "pengumuman_contentful_guide")}{" "}
            <code className="bg-green-100 px-1 rounded text-xs">lib/contentful.ts</code>.
          </p>
        </div>
      </div>
    </div>
  );
}