"use client";
import { useState, useEffect, useMemo } from "react";
import { Calendar, Megaphone, ArrowRight, Pin } from "lucide-react";
import CmsHint from "../../components/CmsHint";
import PageHero from "../../components/PageHero";
import { useLang } from "../../components/LangContext";
import { t } from "../i18n";
import { PENGUMUMAN_MASJID } from "../data";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import Sheet from "../../components/Sheet";
import ScrollReveal from "../../components/ScrollReveal";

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

const KATEGORI_STYLE: Record<string, { bg: string; text: string; label: { id: string; en: string; ko: string } }> = {
  kajian:   { bg: "#dcebe2", text: "#0a3f2f", label: { id: "Kajian",   en: "Study Circle", ko: "학습 모임" } },
  sosial:   { bg: "#f6dfe0", text: "#8a3a45", label: { id: "Sosial",   en: "Social",       ko: "사회" } },
  kegiatan: { bg: "#f0e2b9", text: "#7a5a12", label: { id: "Kegiatan", en: "Events",       ko: "행사" } },
  umum:     { bg: "#ece6d6", text: "#4a5b52", label: { id: "Umum",     en: "General",      ko: "일반" } },
};

const fmtDate = (d: string, lang: string) => {
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString(lang === "ko" ? "ko-KR" : lang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "long", year: "numeric" });
};

function Cover({ item, className = "" }: { item: AnnouncementWithImage; className?: string }) {
  return <img src={item.gambar} alt="" className={`w-full object-cover ${className}`} />;
}

function DetailModal({ item, lang, onClose }: { item: AnnouncementWithImage; lang: string; onClose: () => void }) {
  const style = KATEGORI_STYLE[item.kategori] ?? KATEGORI_STYLE.umum;
  const judul = item.judul[lang as keyof typeof item.judul];
  const isi = item.isi[lang as keyof typeof item.isi];
  const l = lang as "id" | "en" | "ko";
  return (
    <Sheet onClose={onClose} label={judul}>
      {item.gambar && <Cover item={item} className="aspect-[16/9]" />}
      <div className={`space-y-4 px-6 pb-8 sm:px-9 ${item.gambar ? "pt-6" : "pt-16"}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: style.bg, color: style.text }}>{style.label[l]}</span>
          {item.pinned && <span className="inline-flex items-center gap-1 rounded-full bg-emas-soft px-3 py-1 text-xs font-semibold text-emas"><Pin className="h-3 w-3" />{t(l, "pengumuman_pinned")}</span>}
          <span className="inline-flex items-center gap-1 text-xs text-tinta-soft"><Calendar className="h-3.5 w-3.5" />{fmtDate(item.tanggal, lang)}</span>
        </div>
        <h2 className="text-3xl leading-tight text-tinta">{judul}</h2>
        <div className="h-1 w-12 rounded-full bg-emas" />
        <div className="prose prose-sm max-w-none leading-relaxed text-tinta-soft [&_a]:text-zamrud [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_strong]:text-tinta">
          <ReactMarkdown remarkPlugins={[remarkBreaks]}>{isi}</ReactMarkdown>
        </div>
      </div>
    </Sheet>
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

  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-semibold transition-all ${on ? "border-zamrud bg-zamrud text-kertas shadow-md" : "border-emas/30 bg-white text-tinta-soft hover:border-emas hover:text-zamrud"}`;

  return (
    <div className="min-h-screen bg-kertas">
      {activeItem && <DetailModal item={activeItem} lang={lang} onClose={() => setActiveItem(null)} />}

      <PageHero
        icon={<Megaphone className="h-5 w-5" />}
        title1={t(lang, "pengumuman_page_title1")} title2={t(lang, "pengumuman_page_title2")} desc={t(lang, "pengumuman_page_desc")}
      />

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 md:py-16 lg:px-12">
        {categories.length > 1 && (
          <div className="mb-10 flex flex-wrap gap-2">
            <button onClick={() => setSelectedKat(null)} className={chip(!selectedKat)}>{t(lang, "pengumuman_filter_all")}</button>
            {categories.map(k => (
              <button key={k} onClick={() => setSelectedKat(k)} className={chip(selectedKat === k)}>
                {(KATEGORI_STYLE[k] ?? KATEGORI_STYLE.umum).label[lang as "id" | "en" | "ko"]}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="py-24 text-center text-tinta-soft">
            <div className="mx-auto mb-4 h-11 w-11 animate-spin rounded-full border-[3px] border-zamrud border-t-transparent" />
            <p className="text-sm">{t(lang, "pengumuman_loading")}</p>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="py-24 text-center text-tinta-soft"><Megaphone className="mx-auto mb-3 h-10 w-10 opacity-30" /><p>{t(lang, "pengumuman_empty")}</p></div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, i) => {
              const style = KATEGORI_STYLE[item.kategori] ?? KATEGORI_STYLE.umum;
              const judul = item.judul[lang as keyof typeof item.judul];
              const isi = item.isi[lang as keyof typeof item.isi];
              return (
                <ScrollReveal key={item.id} delay={(i % 3) * 0.07}>
                  <button type="button" onClick={() => setActiveItem(item)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-emas/25 bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-emas hover:shadow-xl">
                    {item.gambar ? (
                      <div className="relative overflow-hidden">
                        <Cover item={item} className="aspect-[16/10] transition-transform duration-500 group-hover:scale-105" />
                        {item.pinned && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-emas px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-zamrud-deep"><Pin className="h-3 w-3" />{t(lang, "pengumuman_pinned")}</span>}
                      </div>
                    ) : (
                      <div className="h-1.5 w-full" style={{ background: style.text, opacity: 0.55 }} />
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        {!item.gambar && item.pinned && <span className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-wider text-emas"><Pin className="h-3 w-3" />{t(lang, "pengumuman_pinned")}</span>}
                        <span className="rounded-full px-3 py-1 text-[0.7rem] font-bold" style={{ background: style.bg, color: style.text }}>{style.label[lang as "id" | "en" | "ko"]}</span>
                        <span className="text-xs text-tinta-soft">{fmtDate(item.tanggal, lang)}</span>
                      </div>
                      <h3 className="mb-2 line-clamp-2 text-2xl leading-snug text-tinta">{judul}</h3>
                      <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-tinta-soft">{isi.replace(/[#*_>`\[\]]/g, "")}</p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-zamrud transition-all group-hover:gap-2.5">{t(lang, "pengumuman_read_more")} <ArrowRight className="h-4 w-4" /></span>
                    </div>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        )}
        <CmsHint what={{ id: "Pengumuman", en: "Announcements", ko: "공지사항" }} />
      </div>
    </div>
  );
}
