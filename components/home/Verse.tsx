"use client";
import { useEffect, useState } from "react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { h } from "./strings";
import { Pembatas } from "./Ornament";
import type { Verse } from "./useHomeData";

/** Ayat / hadits pilihan. Berganti otomatis setiap hari (urut berdasarkan tanggal). */
export default function VerseSection({ verses }: { verses: Verse[] }) {
  const { lang } = useLang();
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const now = new Date();
    const day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400000);
    setIdx(day % Math.max(verses.length, 1));
  }, [verses.length]);
  const v = verses[idx] ?? verses[0];
  if (!v) return null;
  const l = lang as "id" | "en" | "ko";

  return (
    <section className="pola-zamrud relative overflow-hidden bg-pasir py-24 md:py-32">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <ScrollReveal>
          <span className="section-eyebrow justify-center">{h(lang, "verseLabel")}</span>
          <p className="font-arab mx-auto mt-4 text-[clamp(2.2rem,6vw,4.2rem)] leading-[1.7] text-zamrud-dark" lang="ar" dir="rtl">{v.arab}</p>
          <Pembatas className="mx-auto my-8 max-w-xs" />
          <blockquote className="font-display text-2xl italic leading-snug text-tinta md:text-4xl">“{v.terjemah[l]}”</blockquote>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-emas">{v.sumber[l]}</p>
        </ScrollReveal>
      </div>
    </section>
  );
}
