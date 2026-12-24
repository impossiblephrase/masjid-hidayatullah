"use client";
import { useState, useEffect, useCallback } from "react";
import { Zap, Clock, ArrowRight, X } from "lucide-react";
import PageHero from "../../components/PageHero";
import { Bintang } from "../../components/home/Ornament";
import Sheet from "../../components/Sheet";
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

/** Panel gambar program: foto, atau bingkai lengkung zamrud berisi emoji. */
function Media({ p, title, onZoom, compact = false }: { p: ProgramItem; title: string; onZoom?: () => void; compact?: boolean }) {
  if (p.imageUrl) {
    return (
      <button type="button" onClick={onZoom} className="group relative block w-full cursor-zoom-in overflow-hidden">
        <img src={p.imageUrl} alt={title} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zamrud-deep/50 to-transparent" />
      </button>
    );
  }
  return (
    <div className={`relative flex w-full items-center justify-center overflow-hidden ${compact ? "h-28 sm:h-36" : "aspect-[16/10]"}`}
         style={{ background: "linear-gradient(145deg,#dcebe2,#f4efe1)" }}>
      <span className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-emas/15" aria-hidden />
      <span className={`relative drop-shadow-md ${compact ? "text-6xl" : "text-8xl"}`}>{EMOJI[p.icon] ?? "🕌"}</span>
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
  const [active, setActive] = useState<ProgramItem | null>(null);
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

  const close = useCallback(() => setActive(null), []);
  const featured = programs[0] ?? null;
  const rest = programs.slice(1);

  return (
    <div className="min-h-screen bg-kertas">
      {zoom && <Lightbox url={zoom.url} title={zoom.title} onClose={() => setZoom(null)} />}

      {active && (
        <Sheet onClose={close} label={pick(active.title, l)}>
          <Media compact p={active} title={pick(active.title, l)} onZoom={() => active.imageUrl && setZoom({ url: active.imageUrl, title: pick(active.title, l) })} />
          <div className="space-y-5 px-6 pb-8 pt-6 sm:px-9">
            <div>
              <h2 className="text-3xl leading-tight text-tinta">{pick(active.title, l)}</h2>
              <div className="mt-3 h-1 w-12 rounded-full bg-emas" />
            </div>
            <p className="leading-relaxed text-tinta-soft">{pick(active.description, l)}</p>
            {active.schedule && <ScheduleBox text={pick(active.schedule, l)} lang={l} />}
            <div className="border-t border-emas/25 pt-5">
              <p className="text-sm leading-relaxed text-tinta-soft">{(active.catatan && pick(active.catatan, l)) || h(lang, "progOpenInvite")}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                {active.icon === "mosque" && <a href="/#jadwal" className="btn-primary px-6 py-3 text-sm">{h(lang, "progSeeTimes")} <ArrowRight className="h-4 w-4" /></a>}
                <a href="/#contact" className="text-sm font-medium text-zamrud underline-offset-4 hover:underline">{h(lang, "progAsk")}</a>
              </div>
            </div>
          </div>
        </Sheet>
      )}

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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p, i) => (
              <ScrollReveal key={p.id} delay={(i % 3) * 0.07}>
                <button type="button" onClick={() => setActive(p)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-emas/25 bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-emas hover:shadow-xl">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={pick(p.title, l)} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  ) : null}
                  <div className="flex flex-1 flex-col p-6">
                    {!p.imageUrl && <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zamrud-soft text-2xl">{EMOJI[p.icon] ?? "🕌"}</span>}
                    <h3 className="mb-2 text-2xl leading-snug text-tinta">{pick(p.title, l)}</h3>
                    <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-tinta-soft">{pick(p.description, l)}</p>
                    {p.schedule && <p className="mt-4 flex items-center gap-2 border-t border-emas/20 pt-4 text-sm font-semibold text-emas"><Clock className="h-4 w-4 flex-shrink-0" />{pick(p.schedule, l)}</p>}
                  </div>
                </button>
              </ScrollReveal>
            ))}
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
