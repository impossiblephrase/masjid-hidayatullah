"use client";
import { ArrowRight } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import { Bintang } from "./Ornament";
import type { GalleryTile } from "./useHomeData";

export default function Gallery({ items }: { items: GalleryTile[] }) {
  const { lang } = useLang();
  const label = (g: GalleryTile) => (typeof g.label === "string" ? g.label : g.label?.[lang as "id" | "en" | "ko"] ?? "");
  const list = items.slice(0, 9);

  return (
    <section id="gallery" className="overflow-hidden bg-kertas py-16 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <ScrollReveal className="mb-9 md:mb-14">
          <span className="section-eyebrow">{t(lang, "gallery_eyebrow")}</span>
          <h2 className="judul-bagian">{t(lang, "gallery_title1")} <em>{t(lang, "gallery_title2")}</em></h2>
        </ScrollReveal>

        <div className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[190px] md:grid-cols-4 md:gap-4">
          {list.map((g, i) => (
            <ScrollReveal key={g.id ?? i} delay={i * 0.05} className={i === 0 ? "col-span-2 row-span-2" : ""} style={{ height: "100%" }}>
              <div className="gallery-item h-full w-full">
                {g.src ? (
                  <img src={g.src} alt={label(g)} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="pola-emas relative flex h-full w-full items-center justify-center" style={{ background: `linear-gradient(145deg, ${g.color ?? "#0f5a43"}, #062a20)` }}>
                    <Bintang size={i === 0 ? 56 : 32} className="text-emas/60" />
                  </div>
                )}
                <div className="gallery-overlay"><span className="font-display text-xl text-kertas">{label(g)}</span></div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <a href="/galeri" className="mt-9 md:mt-12 inline-flex items-center gap-2 font-semibold text-zamrud transition hover:gap-3 hover:text-zamrud-dark">
          {t(lang, "gallery_lihat_semua")} <ArrowRight className="h-5 w-5" />
        </a>
      </div>
    </section>
  );
}
