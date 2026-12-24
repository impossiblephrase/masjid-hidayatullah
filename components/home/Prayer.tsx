"use client";
import { Clock } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import { h } from "./strings";
import { PRAYERS, calcJumat, iqomah, type usePrayer } from "./usePrayer";
import type { L3 } from "./useHomeData";

export default function Prayer({ prayer, jumat }: { prayer: ReturnType<typeof usePrayer>; jumat: { khatib: L3; catatan: L3 } | null }) {
  const { lang } = useLang();
  const l = lang as "id" | "en" | "ko";
  const { timings, loading, next, current, readable, hijri } = prayer;
  const j = calcJumat(timings.Dhuhr ?? "");
  const khatib = jumat?.khatib?.[l] || t(lang, "jadwal_khatib");
  const note = jumat?.catatan?.[l] || t(lang, "jadwal_note");
  const hijriTxt = hijri ? `${hijri.day} ${hijri.month} ${hijri.year} ${h(lang, "hijriSuffix")}` : "";

  return (
    <section id="jadwal" className="gelap relative overflow-hidden py-16 text-kertas md:py-32"
      style={{ background: "linear-gradient(165deg,#062a20 0%,#0a3f2f 55%,#0f5a43 100%)" }}>
      <div className="pola-emas absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
        <ScrollReveal className="mb-9 md:mb-14 text-center">
          <span className="section-eyebrow justify-center">{t(lang, "jadwal_eyebrow")}</span>
          <h2 className="judul-bagian">{t(lang, "jadwal_title1")} <em>{t(lang, "jadwal_title2")}</em></h2>
          {readable && (
            <p className="mt-4 text-sm text-kertas/70">
              {readable}{hijriTxt && <> · <span className="text-emas-light">{hijriTxt}</span></>} · {t(lang, "jadwal_lokasi")}
            </p>
          )}
        </ScrollReveal>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {PRAYERS.map((p, i) => {
            const time = timings[p.api];
            const isNext = next?.key === p.key;
            const isNow = current === p.key && !isNext;
            return (
              <ScrollReveal key={p.key} delay={i * 0.07} className={i === 4 ? "col-span-2 sm:col-span-1" : ""}>
                <div className={`relative h-full rounded-3xl border p-4 text-center md:p-6 transition-all duration-300 hover:-translate-y-1 ${
                  isNext ? "border-emas bg-emas/15 shadow-[0_0_40px_-8px_rgba(201,162,74,0.55)]" : "border-emas/20 bg-kertas/[0.05] hover:bg-kertas/10"}`}>
                  {(isNext || isNow) && (
                    <span className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider ${
                      isNext ? "bg-emas text-zamrud-deep" : "bg-kertas/90 text-zamrud-dark"}`}>{isNext ? h(lang, "next") : h(lang, "now")}</span>
                  )}
                  <div className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-emas-light">{t(lang, p.key)}</div>
                  <div className="font-display text-5xl leading-none">
                    {loading ? <span className="denyut text-2xl text-kertas/40">…</span> : time ?? "--:--"}
                  </div>
                  {time && <div className="mt-3 text-xs text-kertas/60">{t(lang, "jadwal_iqomah")} {iqomah(time)}</div>}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal className="mt-8">
          <div className="flex flex-col items-center gap-6 rounded-3xl border border-emas/30 bg-kertas/[0.06] p-7 backdrop-blur sm:flex-row sm:p-8">
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-emas/15 text-3xl">🕌</div>
            <div className="text-center sm:text-left">
              <div className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-emas-light">{t(lang, "jadwal_jumat")}</div>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:justify-start">
                {[[t(lang, "jadwal_adzan"), j.adzan], [t(lang, "jadwal_mulai"), j.mulai], [t(lang, "jadwal_selesai"), j.selesai]].map(([lbl, val], k) => (
                  <div key={k} className="flex items-center gap-6">
                    {k > 0 && <span className="text-emas/60">→</span>}
                    <div>
                      <div className="text-xs text-kertas/60">{lbl}</div>
                      <div className="font-display text-3xl">{loading ? <span className="denyut text-kertas/40">…</span> : val}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-sm text-kertas/70">{khatib}</div>
            </div>
            <div className="flex items-center gap-2 text-sm text-emas-light sm:ml-auto"><Clock className="h-4 w-4" />{t(lang, "jadwal_setiap_jumat")}</div>
          </div>
        </ScrollReveal>

        <p className="mt-8 text-center text-xs text-kertas/55">{note}</p>
      </div>
    </section>
  );
}
