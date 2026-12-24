"use client";
import { useState } from "react";
import { ArrowRight, Copy, Check } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import { h } from "./strings";
import { Bintang, Pembatas } from "./Ornament";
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
export default function Giving({ rekening, ajakan }: { rekening: Rekening[]; ajakan?: { id?: string; en?: string; ko?: string } }) {
  const { lang } = useLang();
  const l = lang as "id" | "en" | "ko";
  const has = rekening.length > 0;

  if (!has) {
    return (
      <section id="infaq" className="pola-zamrud relative overflow-hidden bg-pasir py-16 md:py-28">
        <div className="mx-auto max-w-2xl px-6">
          <ScrollReveal>
            <div className="relative rounded-t-[11rem] rounded-b-[2rem] border-2 border-emas/70 bg-kertas px-6 pb-10 pt-16 text-center shadow-[0_20px_60px_-30px_rgba(10,63,47,0.45)] md:px-12 md:pb-12 md:pt-20">
              <div className="pointer-events-none absolute inset-x-3 inset-y-3 rounded-t-[10rem] rounded-b-[1.5rem] border border-emas/30" aria-hidden />
              <div className="relative">
                <Bintang size={22} className="mx-auto mb-4 text-emas" />
                <span className="section-eyebrow justify-center">{h(lang, "makmurEyebrow")}</span>
                <p className="font-arab mx-auto mt-4 text-[clamp(1.35rem,3.6vw,2rem)] leading-[1.9] text-zamrud-dark" lang="ar" dir="rtl">إِنَّمَا يَعۡمُرُ مَسَٰجِدَ ٱللَّهِ مَنۡ ءَامَنَ بِٱللَّهِ وَٱلۡيَوۡمِ ٱلۡأٓخِرِ وَأَقَامَ ٱلصَّلَوٰةَ وَءَاتَى ٱلزَّكَوٰةَ وَلَمۡ يَخۡشَ إِلَّا ٱللَّهَۖ فَعَسَىٰٓ أُوْلَٰٓئِكَ أَن يَكُونُواْ مِنَ ٱلۡمُهۡتَدِينَ</p>
                <Pembatas className="mx-auto my-6 max-w-[14rem]" />
                <p className="font-display text-base italic leading-relaxed text-tinta md:text-lg">“{h(lang, "makmurAyat")}”</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-emas">{h(lang, "makmurSumber")}</p>
                <p className="mx-auto mt-8 max-w-md text-base leading-relaxed text-tinta-soft">{ajakan?.[l] || ajakan?.en || h(lang, "makmurAjak")}</p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <a href="#jadwal" className="btn-primary px-7 py-3 text-[0.95rem] md:px-8 md:py-4 md:text-base">{h(lang, "makmurBtn2")} <ArrowRight className="h-4 w-4" /></a>
                  <a href="#contact" className="inline-flex items-center justify-center gap-2 rounded-full border border-zamrud/30 px-7 py-3 text-[0.95rem] font-semibold text-zamrud-dark transition hover:border-zamrud hover:bg-zamrud hover:text-kertas md:px-8 md:py-4 md:text-base">{h(lang, "makmurBtn3")}</a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    );
  }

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
