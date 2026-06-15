"use client";
import { useState, useEffect } from "react";
import { BookOpen, Heart, Users, ShoppingBag, Zap, X, Clock, ArrowRight, ChevronLeft } from "lucide-react";
import { useLang } from "../../components/LangContext";
import { t } from "../i18n";
import { PROGRAMS } from "../data";

type LangObj = { id: string; en: string; ko: string };

type ProgramItem = {
  id: string;
  slug: string;
  title: LangObj;
  description: LangObj;
  icon: string;
  imageUrl: string | null;
  schedule: LangObj | null;
  aktif: boolean;
};

const PROGRAM_ICONS: Record<string, React.ReactNode> = {
  mosque: <span className="text-4xl">🕌</span>,
  book:   <BookOpen className="w-10 h-10 text-green-700" />,
  school: <span className="text-4xl">📖</span>,
  heart:  <Heart className="w-10 h-10 text-green-700" />,
  youth:  <Users className="w-10 h-10 text-green-700" />,
  store:  <ShoppingBag className="w-10 h-10 text-green-700" />,
  zap:    <Zap className="w-10 h-10 text-green-700" />,
};

const PROGRAM_ICONS_SM: Record<string, React.ReactNode> = {
  mosque: <span className="text-2xl">🕌</span>,
  book:   <BookOpen className="w-6 h-6 text-green-700" />,
  school: <span className="text-2xl">📖</span>,
  heart:  <Heart className="w-6 h-6 text-green-700" />,
  youth:  <Users className="w-6 h-6 text-green-700" />,
  store:  <ShoppingBag className="w-6 h-6 text-green-700" />,
  zap:    <Zap className="w-6 h-6 text-green-700" />,
};

function getLang<T extends LangObj>(obj: T, lang: string): string {
  return obj[lang as keyof T] as string || obj.en || obj.id || "";
}

// ── Modal Detail Program ─────────────────────────────────────────────────────
function ProgramModal({ program, lang, onClose }: {
  program: ProgramItem;
  lang: string;
  onClose: () => void;
}) {
  // Tutup dengan ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const title       = getLang(program.title, lang);
  const description = getLang(program.description, lang);
  const schedule    = program.schedule ? getLang(program.schedule, lang) : null;
  const icon        = PROGRAM_ICONS[program.icon] ?? PROGRAM_ICONS.mosque;
  const [lightbox, setLightbox] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header gambar / gradient */}
        {program.imageUrl ? (
          <div className="relative h-80 overflow-hidden rounded-t-2xl bg-black">
            <img
              src={program.imageUrl}
              alt={title}
              className="relative z-10 w-full h-full object-contain cursor-zoom-in"
              onClick={() => setLightbox(true)}
          />
          <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5), transparent)" }} />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-white transition-colors"
              style={{ background: "rgba(0,0,0,0.4)" }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="relative h-40 rounded-t-2xl flex items-center justify-center"
               style={{ background: "linear-gradient(135deg, #052e16, #15803d)" }}>
            {icon}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-white transition-colors"
              style={{ background: "rgba(0,0,0,0.3)" }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Konten */}
        <div className="p-6">
          {/* Icon kecil + title */}
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                 style={{ background: "#f0fdf4" }}>
              {PROGRAM_ICONS_SM[program.icon] ?? PROGRAM_ICONS_SM.mosque}
            </div>
            <h2 className="text-xl font-bold text-gray-900 leading-snug" style={{ fontFamily: "var(--font-display)" }}>
              {title}
            </h2>
          </div>

          {/* Deskripsi */}
          <p className="text-gray-600 leading-relaxed mb-5 text-sm">
            {description}
          </p>

          {/* Jadwal */}
          {schedule && (
            <div className="flex items-start gap-3 p-4 rounded-xl mb-0"
                 style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
              <Clock className="w-4 h-4 text-green-700 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">
                  Jadwal
                </p>
                <p className="text-sm text-green-900">{schedule}</p>
              </div>
            </div>
          )}

          {/* CTA */}
          {/* <a
            href="#contact"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-white font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #15803d, #16a34a)" }}
          >
            Hubungi Kami <ArrowRight className="w-4 h-4" />
          </a> */}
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
            src={program.imageUrl!}
            alt={title}
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

// ── Halaman Utama ────────────────────────────────────────────────────────────
export default function ProgramsPage() {
  const { lang } = useLang();
  const [programs, setPrograms]       = useState<ProgramItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [selected, setSelected]       = useState<ProgramItem | null>(null);

  useEffect(() => {
    fetch("/api/contentful/programs")
      .then(r => r.json())
      .then((data: ProgramItem[]) => {
        if (data?.length > 0) {
          setPrograms(data);
        } else {
          // Fallback ke data statis
          setPrograms(PROGRAMS.map(p => ({
            id:          p.slug,
            slug:        p.slug,
            title:       p.title as LangObj,
            description: (p as any).desc as LangObj,
            icon:        p.icon ?? "mosque",
            imageUrl:    null,
            schedule:    null,
            aktif:       true,
          })));
        }
      })
      .catch(() => {
        setPrograms(PROGRAMS.map(p => ({
          id:          p.slug,
          slug:        p.slug,
          title:       p.title as LangObj,
          description: (p as any).desc as LangObj,
          icon:        p.icon ?? "mosque",
          imageUrl:    null,
          schedule:    null,
          aktif:       true,
        })));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Modal detail */}
      {selected && (
        <ProgramModal
          program={selected}
          lang={lang}
          onClose={() => setSelected(null)}
        />
      )}

      <div className="min-h-screen bg-gray-50">
        {/* Hero */}
        <div className="text-white py-36 px-6"
             style={{ background: "linear-gradient(135deg, #052e16 0%, #15803d 100%)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                   style={{ background: "rgba(255,255,255,0.15)" }}>
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-green-300 text-xs font-semibold uppercase tracking-widest">
                Masjid Hidayatullah
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
              {t(lang, "programs_title1")}{" "}
              <em className="not-italic" style={{ color: "#4ade80" }}>{t(lang, "programs_title2")}</em>
            </h1>
            <p className="text-green-200 text-sm max-w-md">{t(lang, "programs_desc")}</p>
          </div>
        </div>

        {/* Grid */}
        <div className="max-w-7xl mx-auto px-6 py-16">
          {loading && (
            <div className="text-center py-20 text-gray-400">
              <Zap className="w-12 h-12 mx-auto mb-3 opacity-30 animate-pulse" />
              <p>Memuat program...</p>
            </div>
          )}

          {!loading && programs.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <Zap className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Belum ada program tersedia.</p>
            </div>
          )}

          {!loading && programs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {programs.map(program => {
                const title       = getLang(program.title, lang);
                const description = getLang(program.description, lang);
                const icon        = PROGRAM_ICONS[program.icon] ?? PROGRAM_ICONS.mosque;

                return (
                  <div
                    key={program.id}
                    className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col cursor-pointer"
                    onClick={() => setSelected(program)}
                  >
                    {/* Gambar atau placeholder */}
                    {program.imageUrl ? (
                      <div className="h-48 overflow-hidden bg-gray-100">
                        <img
                          src={program.imageUrl}
                          alt={title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="h-48 flex items-center justify-center"
                           style={{ background: "linear-gradient(135deg, #f0fdf4, #dcfce7)" }}>
                        {icon}
                      </div>
                    )}

                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-2 leading-snug">
                        {title}
                      </h3>
                      <p className="text-gray-500 text-sm leading-relaxed flex-1 mb-4 line-clamp-3">
                        {description}
                      </p>
                      <button
                        className="inline-flex items-center gap-1 text-green-600 hover:text-green-700 font-semibold text-sm transition-colors w-fit"
                        onClick={e => { e.stopPropagation(); setSelected(program); }}
                      >
                        Pelajari lebih lanjut <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}