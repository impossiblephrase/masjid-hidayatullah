"use client";
import { useState, useEffect } from "react";
import { BookOpen, Heart, Users, ShoppingBag, Zap, X, Clock, ArrowRight, Maximize2 } from "lucide-react";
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

// ── Lightbox Component ──────────────────────────────────────────────────────
function Lightbox({ imageUrl, title, onClose }: { imageUrl: string; title: string; onClose: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm cursor-zoom-out"
      onClick={onClose}
    >
      <button
        className="absolute top-6 right-6 w-12 h-12 rounded-full flex items-center justify-center text-white bg-white/10 hover:bg-white/20 transition-colors"
        onClick={onClose}
      >
        <X className="w-6 h-6" />
      </button>
      <img
        src={imageUrl}
        alt={title}
        className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl cursor-default"
        onClick={e => e.stopPropagation()}
      />
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white font-medium bg-black/50 px-6 py-2 rounded-full backdrop-blur-md">
        {title}
      </div>
    </div>
  );
}

// ── Halaman Utama ────────────────────────────────────────────────────────────
export default function ProgramsPage() {
  const { lang } = useLang();
  const [programs, setPrograms]       = useState<ProgramItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [lightboxImg, setLightboxImg] = useState<{ url: string; title: string } | null>(null);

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
      {/* Lightbox */}
      {lightboxImg && (
        <Lightbox
          imageUrl={lightboxImg.url}
          title={lightboxImg.title}
          onClose={() => setLightboxImg(null)}
        />
      )}

      <div className="min-h-screen bg-white">
        {/* Hero */}
        <div className="text-white py-32 px-6"
             style={{ background: "linear-gradient(135deg, #052e16 0%, #15803d 100%)" }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10">
                <BookOpen className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-green-300 text-xs font-semibold uppercase tracking-widest">
                Masjid Hidayatullah
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>
              {t(lang, "programs_title1")}{" "}
              <em className="not-italic" style={{ color: "#4ade80" }}>{t(lang, "programs_title2")}</em>
            </h1>
            <p className="text-green-100 text-lg max-w-2xl leading-relaxed">{t(lang, "programs_desc")}</p>
          </div>
        </div>

        {/* Content List */}
        <div className="max-w-7xl mx-auto px-6 py-24">
          {loading ? (
            <div className="text-center py-20 text-gray-400">
              <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p>Memuat program...</p>
            </div>
          ) : programs.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Zap className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Belum ada program tersedia.</p>
            </div>
          ) : (
            <div className="space-y-32">
              {programs.map((program, index) => {
                const title       = getLang(program.title, lang);
                const description = getLang(program.description, lang);
                const schedule    = program.schedule ? getLang(program.schedule, lang) : null;
                const isEven      = index % 2 === 1;

                return (
                  <div
                    key={program.id}
                    className={`flex flex-col ${isEven ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 lg:gap-20`}
                  >
                    {/* Bagian Gambar */}
                    <div className="w-full lg:w-1/2">
                      <div className="relative group cursor-zoom-in overflow-hidden rounded-2xl shadow-2xl aspect-[4/3] bg-gray-100">
                        {program.imageUrl ? (
                          <>
                            <img
                              src={program.imageUrl}
                              alt={title}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                              onClick={() => setLightboxImg({ url: program.imageUrl!, title })}
                            />
                            <div 
                              className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                              onClick={() => setLightboxImg({ url: program.imageUrl!, title })}
                            >
                              <div className="bg-white/20 backdrop-blur-md p-4 rounded-full">
                                <Maximize2 className="w-8 h-8 text-white" />
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
                            {PROGRAM_ICONS[program.icon] ?? PROGRAM_ICONS.mosque}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bagian Detail */}
                    <div className="w-full lg:w-1/2 space-y-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold uppercase tracking-wider">
                        {PROGRAM_ICONS_SM[program.icon] ?? PROGRAM_ICONS_SM.mosque}
                      </div>
                      
                      <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                        {title}
                      </h2>
                      
                      <div className="w-20 h-1.5 bg-green-600 rounded-full"></div>
                      
                      <p className="text-gray-600 text-lg leading-relaxed">
                        {description}
                      </p>

                      {schedule && (
                        <div className="flex items-start gap-4 p-5 rounded-2xl border-green-100"
                        style={{ background: "linear-gradient(135deg, #f0fdf4, #dcfce7)" }}>
                          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                            <Clock className="w-5 h-5 text-green-700" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-green-800 uppercase tracking-widest mb-1">Jadwal Kegiatan</p>
                            <p className="text-green-700 font-medium">{schedule}</p>
                          </div>
                        </div>
                      )}

                      <div className="pt-4">
                        {/* <a 
                          href="#contact" 
                          className="inline-flex items-center gap-2 text-green-700 font-bold hover:gap-4 transition-all"
                        >
                          Hubungi Kami <ArrowRight className="w-5 h-5" />
                        </a> */}
                      </div>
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