"use client";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import type { TKey } from "../../app/i18n";
import type { MosqueInfo } from "../useMosqueInfo";
import { h } from "./strings";
import { Bintang, Pembatas } from "./Ornament";

const PILLARS = [
  { arab: "عِبَادَة", t: "pillar1T", d: "pillar1D" },
  { arab: "عِلْم", t: "pillar2T", d: "pillar2D" },
  { arab: "أُخُوَّة", t: "pillar3T", d: "pillar3D" },
] as const;

export default function About({ about, mosque }: { about: any | null; mosque: MosqueInfo }) {
  const { lang } = useLang();
  const l = lang as "id" | "en" | "ko";
  const ab = (field: string, key: TKey) => (about?.[field]?.[l] as string) || t(lang, key);
  const year = mosque.founded.replace(/\D/g, "") || mosque.founded;

  return (
    <section id="about" className="relative overflow-hidden bg-kertas py-16 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <ScrollReveal direction="left" className="lg:col-span-7">
            <span className="section-eyebrow">{t(lang, "about_eyebrow")}</span>
            <h2 className="judul-bagian mb-7">
              {ab("judul1", "about_title1")}<br /><em>{ab("judul2", "about_title2")}</em>
            </h2>
            <p className="mb-5 max-w-2xl text-base leading-relaxed md:text-lg text-tinta-soft first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-zamrud">
              {ab("deskripsi1", "about_desc1")}
            </p>
            <p className="max-w-2xl leading-relaxed text-tinta-soft/90">{ab("deskripsi2", "about_desc2")}</p>
          </ScrollReveal>

          {/* Bingkai mihrab berisi kutipan */}
          <ScrollReveal className="flex justify-center lg:col-span-5">
            <div className="w-[min(82vw,340px)] bg-emas p-[4px] lengkung aspect-[4/5] drop-shadow-[0_24px_40px_rgba(6,42,32,0.3)]">
              <div className="lengkung relative flex h-full w-full flex-col items-center justify-end overflow-hidden px-9 pb-10 pt-24 text-center text-kertas"
                   style={{ background: "linear-gradient(160deg,#0f5a43,#062a20)" }}>
                <div className="pola-emas absolute inset-0 opacity-80" aria-hidden />
                <Bintang size={26} className="relative text-emas" />
                <p className="relative mt-4 font-display text-[1.7rem] italic leading-snug">“{ab("kutipan", "about_quote")}”</p>
                <Pembatas className="relative my-5 w-24" />
                <p className="relative text-[0.7rem] uppercase tracking-[0.28em] text-emas-light">{h(lang, "since")}</p>
                <p className="relative font-display text-3xl text-emas-light">{year}</p>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Tiga pilar */}
        <ScrollReveal className="mt-20 text-center">
          <span className="section-eyebrow justify-center">{h(lang, "pillarsEyebrow")}</span>
        </ScrollReveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <ScrollReveal key={p.t} delay={i * 0.08}>
              <div className="group relative h-full overflow-hidden rounded-[1.75rem] border border-emas/30 bg-pasir/60 p-6 text-center md:p-8 transition-all duration-300 hover:-translate-y-1 hover:border-emas hover:bg-white hover:shadow-lg">
                <div className="font-arab text-5xl leading-[1.5] text-zamrud transition-colors group-hover:text-emas" lang="ar">{p.arab}</div>
                <h3 className="mt-1 font-display text-xl md:text-2xl text-tinta">{h(lang, p.t)}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-tinta-soft">{h(lang, p.d)}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
