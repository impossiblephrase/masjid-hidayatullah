"use client";
import { useState, useEffect } from "react";
import { Zap, Clock, ArrowRight, X } from "lucide-react";
import PageHero from "../../components/PageHero";
import { Bintang } from "../../components/home/Ornament";
import ScrollReveal from "../../components/ScrollReveal";
import { useLang } from "../../components/LangContext";
import { h } from "../../components/home/strings";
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
  catatan?: LangObj | null;
  aktif: boolean;
};

const EMOJI: Record<string, string> = {
  mosque: "🕌", book: "📖", school: "📚", heart: "🤲", youth: "👥", store: "🛍️", zap: "⚡",
};

const pick = (o: LangObj | null, lang: string) =>
  o ? ((o[lang as keyof LangObj] as string) || o.en || o.id || "") : "";

function Lightbox({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div onClick={onClose} className="sheet-fade fixed inset-0 z-[80] flex cursor-zoom-out items-center justify-center bg-black/90 p-4">
      <button onClick={onClose} aria-label="Close" className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white">
        <X className="h-5 w-5" />
      </button>
      <img src={url} alt={title} onClick={(e) => e.stopPropagation()} className="max-h-[88vh] max-w-[92vw] cursor-default rounded-2xl object-contain" />
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-5 py-2 text-sm font-medium text-white backdrop-blur">{title}</div>
    </div>
  );
}

function ScheduleBox({ text, lang }: { text: string; lang: "id" | "en" | "ko" }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-emas/30 bg-emas-soft/40 px-4 py-3.5">
      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-emas/20 text-emas"><Clock className="h-4 w-4" /></span>
      <div>
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-emas">{h(lang, "progSchedule")}</p>
        <p className="mt-0.5 font-semibold text-tinta">{text}</p>
      </div>
    </div>
  );
}

const STATIC_PROGRAMS: ProgramItem[] = PROGRAMS.map((p) => ({
  id: p.slug, slug: p.slug,
  title: p.title as LangObj,
  description: (p as any).description as LangObj,
  icon: p.icon ?? "mosque",
  imageUrl: null, schedule: null, aktif: true,
}));

export default function ProgramsPage() {
  const { lang } = useLang();
  const l = lang as "id" | "en" | "ko";
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [penutup, setPenutup] = useState<any>(null);
  const [zoom, setZoom] = useState<{ url: string; title: string } | null>(null);

  // Program dari Contentful didahulukan; bila kurang dari 3, dilengkapi data bawaan.
  useEffect(() => {
    fetch("/api/contentful/programs")
      .then((r) => r.json())
      .then((data: ProgramItem[]) => {
        if (data?.length >= 3) setPrograms(data);
        else if (data?.length > 0) {
          const have = new Set(data.map((p) => p.slug));
          setPrograms([...data, ...STATIC_PROGRAMS.filter((p) => !have.has(p.slug))]);
        } else setPrograms(STATIC_PROGRAMS);
      })
      .catch(() => setPrograms(STATIC_PROGRAMS))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetch("/api/contentful/beranda").then((r) => r.json()).then((d) => d && setPenutup(d)).catch(() => {}); }, []);

  const featured = programs[0] ?? null;
  const rest = programs.slice(1);

  return (
    <div className="min-h-screen bg-kertas">
      {zoom && <Lightbox url={zoom.url} title={zoom.title} onClose={() => setZoom(null)} />}

      <PageHero icon={<Zap className="h-5 w-5" />} title1={t(lang, "programs_title1")} title2={t(lang, "programs_title2")} desc={t(lang, "programs_desc")} />

      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 md:py-20 lg:px-12">
        {loading ? (
          <div className="py-24 text-center text-tinta-soft">
            <div className="mx-auto mb-4 h-11 w-11 animate-spin rounded-full border-[3px] border-zamrud border-t-transparent" />
            <p className="text-sm">{h(lang, "progLoading")}</p>
          </div>
        ) : programs.length === 0 ? (
          <div className="py-24 text-center text-tinta-soft"><Zap className="mx-auto mb-3 h-10 w-10 opacity-30" /><p>{h(lang, "progEmpty")}</p></div>
        ) : (
          <div className="space-y-16 md:space-y-24">
            {programs.map((p, i) => {
              const title = pick(p.title, l);
              const flip = i % 2 === 1;
              return (
                <ScrollReveal key={p.id}>
                  <article id={p.slug} className="grid scroll-mt-28 items-center gap-7 md:grid-cols-2 md:gap-14">
                    <div className={flip ? "md:order-2" : ""}>
                      {p.imageUrl ? (
                        <button type="button" onClick={() => setZoom({ url: p.imageUrl!, title })} className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[2rem] border border-emas/30 shadow-[0_20px_50px_-30px_rgba(15,90,67,0.45)]">
                          <img src={p.imageUrl} alt={title} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                        </button>
                      ) : (
                        <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[2rem] border border-emas/30" style={{ background: "linear-gradient(145deg,#dcebe2,#f4efe1)" }}>
                          <span className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-emas/15" aria-hidden />
                          <span className="relative text-7xl drop-shadow-md md:text-8xl">{EMOJI[p.icon] ?? "🕌"}</span>
                        </div>
                      )}
                    </div>
                    <div className={flip ? "md:order-1" : ""}>
                      <h2 className="text-3xl leading-tight text-tinta md:text-4xl">{title}</h2>
                      <div className="mt-3 h-1 w-12 rounded-full bg-emas" />
                      <p className="mt-5 leading-relaxed text-tinta-soft">{pick(p.description, l)}</p>
                      {p.schedule && <div className="mt-5"><ScheduleBox text={pick(p.schedule, l)} lang={l} /></div>}
                      <p className="mt-5 text-sm leading-relaxed text-tinta-soft">{(p.catatan && pick(p.catatan, l)) || h(lang, "progOpenInvite")}</p>
                      {p.icon === "mosque" && <a href="/#jadwal" className="btn-primary mt-5 px-6 py-3 text-sm">{h(lang, "progSeeTimes")} <ArrowRight className="h-4 w-4" /></a>}
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Penutup */}
      <div className="px-6 pb-16 md:pb-24">
        <div className="mx-auto max-w-xl text-center">
          <Bintang size={20} className="mx-auto mb-4 text-emas" />
          <h2 className="text-2xl md:text-3xl">{penutup?.programPenutupJudul?.[l] || h(lang, "progJoinTitle")}</h2>
          <p className="mt-3 leading-relaxed text-tinta-soft">{penutup?.programPenutupIsi?.[l] || h(lang, "progJoinDesc")}</p>
        </div>
      </div>
    </div>
  );
}
