"use client";
import { useState } from "react";
import { ArrowRight, Copy, Check } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import { h } from "./strings";
import { Bintang } from "./Ornament";
import type { Rekening } from "./useHomeData";

function Copyable({ text }: { text: string }) {
  const { lang } = useLang();
  const [ok, setOk] = useState(false);
  return (
    <button type="button" onClick={() => { navigator.clipboard?.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800); }}
      className="inline-flex items-center gap-1.5 rounded-full border border-emas/50 px-3 py-1.5 text-xs font-semibold text-emas-light transition hover:bg-emas hover:text-zamrud-deep">
      {ok ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {ok ? h(lang, "copied") : h(lang, "copy")}
    </button>
  );
}

/** Ajakan berbagi. Kartu rekening tampil jika ada di Contentful; jika tidak, hanya pita ajakan. */
export default function Giving({ rekening }: { rekening: Rekening[] }) {
  const { lang } = useLang();
  const l = lang as "id" | "en" | "ko";
  const has = rekening.length > 0;

  return (
    <section id="infaq" className="gelap relative overflow-hidden py-16 text-kertas md:py-32"
      style={{ background: "linear-gradient(135deg,#062a20 0%,#0a3f2f 100%)" }}>
      <div className="pola-emas absolute inset-0" aria-hidden />
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emas to-emas-light" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-6 text-center lg:px-12">
        <ScrollReveal>
          <Bintang size={26} className="mx-auto mb-5 text-emas" />
          <span className="section-eyebrow justify-center">{has ? h(lang, "givingEyebrow") : t(lang, "cta_eyebrow")}</span>
          <h2 className="judul-bagian">
            {has ? h(lang, "givingTitle1") : t(lang, "cta_title1")} <em>{has ? h(lang, "givingTitle2") : t(lang, "cta_title2")}</em>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed md:text-lg text-kertas/75">{has ? h(lang, "givingDesc") : t(lang, "cta_desc")}</p>
          {!has && (
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a href="#contact" className="btn-gold px-7 py-3 text-[0.95rem] md:px-8 md:py-4 md:text-base">{t(lang, "cta_btn1")} <ArrowRight className="h-4 w-4" /></a>
            </div>
          )}
        </ScrollReveal>

        {has && (
          <div className="mt-9 md:mt-12 grid gap-5 text-left md:grid-cols-2">
            {rekening.map((r, i) => (
              <ScrollReveal key={r.id} delay={i * 0.08}>
                <div className="h-full rounded-3xl border border-emas/30 bg-kertas/[0.06] p-5 backdrop-blur md:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-[0.2em] text-emas-light">{r.bank}</div>
                      <div className="mt-3 font-mono text-2xl tracking-wide md:text-3xl">{r.nomor}</div>
                      <div className="mt-2 text-sm text-kertas/70">{h(lang, "holder")}: <span className="text-kertas">{r.atasNama}</span></div>
                    </div>
                    {r.qris && (
                      <div className="flex-shrink-0 text-center">
                        <img src={r.qris} alt="QR" className="h-24 w-24 rounded-xl bg-white p-1.5 object-contain" />
                        <div className="mt-1 text-[0.65rem] text-kertas/60">{h(lang, "scanQr")}</div>
                      </div>
                    )}
                  </div>
                  {r.catatan[l] && <p className="mt-4 text-sm leading-relaxed text-kertas/65">{r.catatan[l]}</p>}
                  {r.nomor && <div className="mt-5"><Copyable text={r.nomor.replace(/\s/g, "")} /></div>}
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
