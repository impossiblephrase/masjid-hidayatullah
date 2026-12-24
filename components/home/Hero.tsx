"use client";
import { ArrowRight, X } from "lucide-react";
import { useState } from "react";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import type { TKey } from "../../app/i18n";
import type { PengumumanMasjid } from "../../app/data";
import type { MosqueInfo } from "../useMosqueInfo";
import { h } from "./strings";
import { fmtClock, type usePrayer } from "./usePrayer";

type Props = { beranda: any | null; mosque: MosqueInfo; pinned?: PengumumanMasjid; prayer: ReturnType<typeof usePrayer> };

function NextPrayer({ prayer }: { prayer: Props["prayer"] }) {
  const { lang } = useLang();
  const n = prayer.next;
  return (
    <div className="w-full max-w-[19rem] rounded-2xl border border-emas/35 bg-zamrud-deep/75 p-5 text-kertas shadow-2xl backdrop-blur-xl">
      <div className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.22em] text-emas-light">
        <span className="denyut inline-block h-1.5 w-1.5 rounded-full bg-emas" /> {h(lang, "nextPrayer")}
      </div>
      {n ? (
        <>
          <div className="mt-2 flex items-end justify-between gap-3">
            <span className="font-display text-3xl leading-none">{t(lang, n.key)}</span>
            <span className="font-display text-3xl leading-none text-emas-light">{n.time}</span>
          </div>
          <div className="mt-4 font-mono text-[1.65rem] tabular-nums tracking-wider">{fmtClock(n.left)}</div>
          <div className="mt-1 text-xs text-kertas/60">{h(lang, "countdown")} · {t(lang, "jadwal_lokasi")}</div>
        </>
      ) : (
        <div className="mt-3 text-sm text-kertas/60">{prayer.loading ? h(lang, "loading") : "—"}</div>
      )}
    </div>
  );
}

export default function Hero({ beranda, mosque, pinned, prayer }: Props) {
  const { lang } = useLang();
  const [dismissed, setDismissed] = useState(false);
  const l = lang as "id" | "en" | "ko";
  const bt = (field: string, key: TKey) => (beranda?.[field]?.[l] as string) || t(lang, key);
  const photo = mosque.heroImage || "/crew.jpg";
  const hijri = prayer.hijri ? `${prayer.hijri.day} ${prayer.hijri.month} ${prayer.hijri.year} ${h(lang, "hijriSuffix")}` : "";

  return (
    <section id="home" data-hero className="gelap relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-zamrud-deep text-kertas"
      style={{ background: "radial-gradient(120% 90% at 78% 18%, #12694e 0%, #0a3f2f 40%, #062a20 78%)" }}>
      <div className="pola-emas absolute inset-0 -z-10" aria-hidden />
      <svg className="putar-pelan pointer-events-none absolute -right-48 top-1/2 -z-10 w-[980px] max-w-none -translate-y-1/2 opacity-[0.2]"
           viewBox="0 0 100 100" fill="none" stroke="#e6cf8a" strokeWidth="0.25" aria-hidden>
        <rect x="18" y="18" width="64" height="64" /><rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" />
        <rect x="26" y="26" width="48" height="48" /><rect x="26" y="26" width="48" height="48" transform="rotate(45 50 50)" />
        <circle cx="50" cy="50" r="14" /><circle cx="50" cy="50" r="30" />
      </svg>

      {/* Pengumuman penting (bisa ditutup) */}
      {pinned && !dismissed && (
        <div className="relative z-10 bg-emas text-zamrud-deep">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-2 text-sm lg:px-12">
            <span className="flex-shrink-0 rounded-full bg-zamrud-deep px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-emas-light">
              {t(lang, "pengumuman_pinned")}
            </span>
            <p className="flex-1 truncate font-medium">
              {pinned.judul[l]}<span className="font-normal opacity-80"> — {pinned.isi[l]}</span>
            </p>
            <button onClick={() => setDismissed(true)} aria-label={t(lang, "pengumuman_notif_close")}
              className="flex-shrink-0 rounded-full p-1 transition hover:bg-zamrud-deep/10"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Merek + tanggal (navbar baru muncul setelah hero) */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-6 lg:px-12">
        <a href="/" className="flex items-center gap-3" aria-label={mosque.name}>
          <img src="/mosque_logo.png" alt="Logo Masjid Hidayatullah" className="h-12 w-12 object-contain" />
          <span className="leading-tight">
            <span className="block font-display text-xl text-kertas">{mosque.name}</span>
            <span className="block text-[0.7rem] tracking-[0.2em] text-emas-light/80">JANGNIM · BUSAN</span>
          </span>
        </a>
        {hijri && (
          <div className="hidden text-right text-sm text-kertas/75 sm:block">
            <div className="font-display text-lg text-emas-light">{hijri}</div>
            <div className="text-xs">{prayer.readable}</div>
          </div>
        )}
      </div>

      {/* Bismillah: pembuka halaman, di tengah atas */}
      <p className="font-arab relative z-10 mt-8 px-6 text-center text-[clamp(2rem,6vw,4.4rem)] leading-[1.5] text-emas-light opacity-0 animate-fade-up md:mt-12" lang="ar"
         style={{ animationDelay: "0.05s", animationFillMode: "forwards" }}>بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>

      {/* Isi */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-6 pb-24 pt-4 lg:grid-cols-12 lg:gap-6 lg:px-12 lg:pb-28">
        <div className="lg:col-span-7">
          <h1 className="mt-6 text-[clamp(2.4rem,7.2vw,5.8rem)] leading-[0.95] opacity-0 animate-fade-up"
              style={{ animationDelay: "0.25s", animationFillMode: "forwards" }}>
            <span className="block text-kertas">{bt("heroJudul1", "hero_title1")}</span>
            <span className="emas-teks inline-block pb-2 pr-3 italic">{bt("heroJudul2", "hero_title2")}</span>
          </h1>
          <div className="mt-2 flex items-center gap-4 opacity-0 animate-fade-up" style={{ animationDelay: "0.35s", animationFillMode: "forwards" }}>
            <span className="h-px w-10 bg-emas/70" aria-hidden />
            <p className="font-arab text-[clamp(1.35rem,3vw,1.9rem)] leading-[1.6] text-emas-light" lang="ar">مسجد هداية الله</p>
          </div>
          <p className="mt-4 max-w-xl text-base leading-relaxed md:text-lg text-kertas/80 opacity-0 animate-fade-up md:text-xl"
             style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}>{bt("heroDeskripsi", "hero_desc")}</p>
          <div className="mt-9 flex flex-wrap items-center gap-4 opacity-0 animate-fade-up" style={{ animationDelay: "0.55s", animationFillMode: "forwards" }}>
            {(beranda?.tombol1Tampil ?? true) && (
              <a href={beranda?.tombol1Href || "#jadwal"} className="btn-gold px-7 py-3 text-[0.95rem] md:px-8 md:py-4 md:text-base"
                 {...(/^https?:/.test(beranda?.tombol1Href ?? "") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {bt("tombol1", "hero_cta1")} <ArrowRight className="h-4 w-4" /></a>
            )}
            {(beranda?.tombol2Tampil ?? true) && (
              <a href={beranda?.tombol2Href || "#contact"} className="btn-outline px-7 py-3 text-[0.95rem] md:px-8 md:py-4 md:text-base"
                 {...(/^https?:/.test(beranda?.tombol2Href ?? "") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {bt("tombol2", "hero_cta2")}</a>
            )}
          </div>
        </div>

        <div className="relative flex flex-col items-center lg:col-span-5">
          <div className="melayang relative w-[min(74vw,340px)] lg:w-[400px]">
            <div className="lengkung aspect-[3/4] bg-emas p-[5px] drop-shadow-[0_30px_50px_rgba(0,0,0,0.45)]">
              <div className="lengkung relative h-full w-full overflow-hidden bg-zamrud-dark">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${photo}')` }} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(6,42,32,0.75), transparent 55%)" }} />
              </div>
            </div>
          </div>
          <div className="mt-6 lg:absolute lg:-bottom-6 lg:-left-20 lg:mt-0"><NextPrayer prayer={prayer} /></div>
        </div>
      </div>
    </section>
  );
}
