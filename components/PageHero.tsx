"use client";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { useLang } from "./LangContext";
import { Bintang } from "./home/Ornament";

const HOME = { id: "Beranda", en: "Home", ko: "홈" } as const;

/** Hero bersama untuk halaman dalam: zamrud + pola bintang, jejak halaman, judul serif, ornamen emas. */
export default function PageHero({
  title1, title2, desc, icon, actions, image,
}: { title1: string; title2?: string; desc?: string; icon?: ReactNode; actions?: ReactNode; image?: string | null }) {
  const { lang } = useLang();
  const crumb = [title1, title2].filter(Boolean).join(" ");

  return (
    <header data-hero className="gelap relative isolate overflow-hidden text-kertas"
      style={{ background: image
        ? `linear-gradient(rgba(6,42,32,0.82), rgba(6,42,32,0.9)), url('${image}') center/cover`
        : "radial-gradient(120% 140% at 85% 0%, #12694e 0%, #0a3f2f 45%, #062a20 85%)" }}>
      <div className="pola-emas absolute inset-0 -z-10" aria-hidden />
      <svg className="putar-pelan pointer-events-none absolute -right-36 top-[58%] -z-10 w-[560px] max-w-none -translate-y-1/2 opacity-[0.22]"
           viewBox="0 0 100 100" fill="none" stroke="#e6cf8a" strokeWidth="0.3" aria-hidden>
        <rect x="18" y="18" width="64" height="64" /><rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" />
        <rect x="28" y="28" width="44" height="44" /><rect x="28" y="28" width="44" height="44" transform="rotate(45 50 50)" />
        <circle cx="50" cy="50" r="12" />
      </svg>

      <div className="mx-auto max-w-7xl px-6 pb-14 pt-24 md:pb-20 md:pt-28 lg:px-12">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-kertas/60">
          <a href="/" className="transition hover:text-emas-light">{HOME[lang as "id" | "en" | "ko"]}</a>
          <ChevronRight className="h-3 w-3 text-emas" />
          <span className="text-emas-light">{crumb}</span>
        </nav>

        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3 text-emas">
              {icon ?? <Bintang size={18} />}
              <span className="h-px w-12 bg-emas/60" aria-hidden />
            </div>
            <h1 className="text-[clamp(2rem,6vw,4.4rem)] leading-[1.02]">
              {title1}{title2 && <> <span className="emas-teks italic">{title2}</span></>}
            </h1>
            {desc && <p className="mt-5 max-w-xl text-base leading-relaxed md:text-lg text-kertas/75">{desc}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-3 text-sm">{actions}</div>}
        </div>
      </div>
      <div className="h-1.5 bg-gradient-to-r from-transparent via-emas to-transparent" aria-hidden />
    </header>
  );
}
