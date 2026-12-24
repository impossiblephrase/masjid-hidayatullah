"use client";
import { ArrowRight, Pin } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import type { PengumumanMasjid } from "../../app/data";

const KAT: Record<string, { bg: string; fg: string; icon: string }> = {
  kajian:   { bg: "#dcebe2", fg: "#0a3f2f", icon: "📖" },
  sosial:   { bg: "#f6dfe0", fg: "#8a3a45", icon: "🤝" },
  kegiatan: { bg: "#f0e2b9", fg: "#7a5a12", icon: "📅" },
  umum:     { bg: "#ece6d6", fg: "#4a5b52", icon: "📢" },
};
const LOCALE = { id: "id-ID", en: "en-US", ko: "ko-KR" } as const;

function trunc(s: string, n: number) { return !s ? "" : s.length <= n ? s : s.slice(0, n).trim() + "…"; }

export default function Announcements({ items }: { items: PengumumanMasjid[] }) {
  const { lang } = useLang();
  const l = lang as "id" | "en" | "ko";
  const list = items.filter((p) => p.aktif)
    .sort((a, b) => (a.pinned !== b.pinned ? (b.pinned ? 1 : -1) : new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()))
    .slice(0, 5);
  const fmt = (d: string) => { const x = new Date(d); return isNaN(+x) ? d : x.toLocaleDateString(LOCALE[l], { day: "numeric", month: "long", year: "numeric" }); };

  return (
    <section id="pengumuman" className="bg-pasir py-16 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <ScrollReveal className="mb-9 md:mb-14">
          <span className="section-eyebrow">{t(lang, "pengumuman_eyebrow")}</span>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <h2 className="judul-bagian">{t(lang, "pengumuman_title1")} <em>{t(lang, "pengumuman_title2")}</em></h2>
            <p className="max-w-sm text-tinta-soft">{t(lang, "pengumuman_desc")}</p>
          </div>
        </ScrollReveal>

        <div className="grid gap-6 md:grid-cols-3">
          {list.map((p, i) => {
            const k = KAT[p.kategori] ?? KAT.umum;
            const feat = i === 0;
            return (
              <ScrollReveal key={p.id} delay={i * 0.07} className={feat ? "md:col-span-2" : ""}>
                <a href="/pengumuman"
                   className={`group relative flex h-full flex-col overflow-hidden rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl md:p-8 ${
                     feat ? "bg-zamrud-dark text-kertas md:min-h-[19rem]" : "border border-gray-100 bg-white"}`}>
                  {feat && <div className="pola-emas absolute inset-0 opacity-70" aria-hidden />}
                  <div className="relative mb-5 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: k.bg, color: k.fg }}>
                      {k.icon} {t(lang, `pengumuman_kat_${p.kategori in KAT ? p.kategori : "umum"}` as any)}
                    </span>
                    {p.pinned && (
                      <span className={`flex items-center gap-1 text-xs font-bold ${feat ? "text-emas-light" : "text-zamrud"}`}>
                        <Pin className="h-3.5 w-3.5" /> {t(lang, "pengumuman_pinned")}
                      </span>
                    )}
                  </div>
                  <h3 className={`relative font-display leading-tight ${feat ? "text-3xl md:text-4xl" : "text-2xl text-tinta"}`}>{p.judul[l]}</h3>
                  <p className={`relative mt-3 flex-1 leading-relaxed ${feat ? "max-w-xl text-kertas/80" : "text-sm text-tinta-soft"}`}>{trunc(p.isi[l], feat ? 170 : 110)}</p>
                  {p.gambar && feat && <img src={p.gambar} alt={p.judul[l]} className="relative mt-5 max-h-44 w-full rounded-2xl object-cover" />}
                  <div className={`relative mt-6 flex items-center justify-between border-t pt-4 text-xs ${feat ? "border-kertas/15 text-kertas/60" : "border-gray-100 text-tinta-soft"}`}>
                    <span>{fmt(p.tanggal)}</span>
                    <span className={`flex items-center gap-1 font-semibold transition-all group-hover:gap-2 ${feat ? "text-emas-light" : "text-zamrud"}`}>
                      {t(lang, "pengumuman_selengkapnya")} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </a>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-9 md:mt-12 text-right">
          <a href="/pengumuman" className="inline-flex items-center gap-2 font-semibold text-zamrud transition hover:gap-3 hover:text-zamrud-dark">
            {t(lang, "pengumuman_lihat_semua")} <ArrowRight className="h-5 w-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
