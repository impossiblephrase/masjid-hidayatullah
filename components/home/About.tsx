"use client";
import { MapPin, Star, Heart } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import type { TKey } from "../../app/i18n";
import type { MosqueInfo } from "../useMosqueInfo";
import { Bintang } from "./Ornament";

export default function About({ about, mosque }: { about: any | null; mosque: MosqueInfo }) {
  const { lang } = useLang();
  const l = lang as "id" | "en" | "ko";
  const ab = (field: string, key: TKey) => (about?.[field]?.[l] as string) || t(lang, key);
  const mapQ = encodeURIComponent(mosque.address);

  return (
    <section id="about" className="relative overflow-hidden bg-kertas py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid items-center gap-16 lg:grid-cols-12">
          <ScrollReveal direction="left" className="lg:col-span-7">
            <span className="section-eyebrow">{t(lang, "about_eyebrow")}</span>
            <h2 className="judul-bagian mb-7">
              {ab("judul1", "about_title1")}<br /><em>{ab("judul2", "about_title2")}</em>
            </h2>
            <p className="mb-5 max-w-2xl text-lg leading-relaxed text-tinta-soft first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-zamrud">
              {ab("deskripsi1", "about_desc1")}
            </p>
            <p className="mb-10 max-w-2xl leading-relaxed text-tinta-soft/90">{ab("deskripsi2", "about_desc2")}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_8px_-2px_rgba(20,38,30,0.06)]">
                <div className="mb-3 flex items-center gap-2.5 text-zamrud">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-zamrud-soft"><Star className="h-4 w-4" /></span>
                  <span className="font-display text-xl font-semibold">{t(lang, "about_vision_title")}</span>
                </div>
                <p className="text-sm leading-relaxed text-tinta-soft">{ab("visi", "about_vision")}</p>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_8px_-2px_rgba(20,38,30,0.06)]">
                <div className="mb-3 flex items-center gap-2.5 text-emas">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emas-soft/60"><Heart className="h-4 w-4" /></span>
                  <span className="font-display text-xl font-semibold text-tinta">{t(lang, "about_mission_title")}</span>
                </div>
                <p className="text-sm leading-relaxed text-tinta-soft">{ab("misi", "about_mission")}</p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] p-9 text-kertas" style={{ background: "linear-gradient(145deg,#0f5a43,#062a20)" }}>
              <div className="pola-emas absolute inset-0 opacity-80" aria-hidden />
              <Bintang size={28} className="relative text-emas" />
              <p className="relative mt-5 font-display text-3xl italic leading-snug md:text-[2.1rem]">“{ab("kutipan", "about_quote")}”</p>
              <div className="relative mt-9 grid grid-cols-2 gap-4 border-t border-emas/25 pt-6">
                <div>
                  <div className="font-display text-4xl text-emas-light">{mosque.founded.replace(/\D/g, "") || mosque.founded}</div>
                  <div className="mt-1 text-xs uppercase tracking-widest text-kertas/65">{t(lang, "about_founded")}</div>
                </div>
                <div>
                  <div className="font-display text-4xl text-emas-light">{about?.jamaahAktif || "500+"}</div>
                  <div className="mt-1 text-xs uppercase tracking-widest text-kertas/65">{t(lang, "stat_jamaah")}</div>
                </div>
              </div>
            </div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${mapQ}`} target="_blank" rel="noopener noreferrer"
               className="mt-4 flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 transition hover:border-emas-light hover:shadow-md">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-zamrud-soft text-zamrud"><MapPin className="h-5 w-5" /></span>
              <span>
                <span className="block font-semibold text-tinta">{mosque.name}</span>
                <span className="block text-sm text-tinta-soft">{mosque.location}</span>
              </span>
            </a>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
