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
  const [harian, setHarian] = useState<Verse | null>(null);
  const [ramadan, setRamadan] = useState(false);
  useEffect(() => {
    const now = new Date();
    const day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400000);
    setIdx(day % Math.max(verses.length, 1));
    // Bulan Ramadan (kalender Hijriah Umm al-Qura): tampilkan kutipan edisi Ramadan, satu per hari puasa
    let r = 0;
    try {
      const p = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", day: "numeric" }).formatToParts(now);
      const bln = Number(p.find((x) => x.type === "month")?.value), tgl = Number(p.find((x) => x.type === "day")?.value);
      if (bln === 9 && tgl >= 1) r = tgl;
    } catch {}
    setRamadan(r > 0);
    // 365 kutipan bawaan (+ tambahan dari Contentful) dilayani dari server; satu per hari
    fetch(`/api/ayat-harian?d=${day}${r ? `&r=${r}` : ""}`).then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.arab && setHarian({ id: "harian", arab: d.arab, terjemah: d.terjemah, sumber: d.sumber }))
      .catch(() => {});
  }, [verses.length]);
  const v = harian ?? verses[idx] ?? verses[0];
  if (!v) return null;
  const l = lang as "id" | "en" | "ko";

  return (
    <section className="pola-zamrud relative overflow-hidden bg-pasir py-16 md:py-32">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <ScrollReveal>
          <span className="section-eyebrow justify-center">{h(lang, ramadan ? "verseLabelRamadan" : "verseLabel")}</span>
          <p className={`font-arab mx-auto mt-4 leading-[1.8] text-zamrud-dark ${v.arab.length > 220 ? "text-[clamp(1.4rem,3.4vw,2.1rem)]" : v.arab.length > 110 ? "text-[clamp(1.7rem,4.2vw,2.8rem)]" : "text-[clamp(2.2rem,6vw,4.2rem)]"}`} lang="ar" dir="rtl">{v.arab}</p>
          <Pembatas className="mx-auto my-8 max-w-xs" />
          <blockquote className={`font-display italic leading-snug text-tinta ${v.terjemah[l].length > 220 ? "text-lg md:text-2xl" : v.terjemah[l].length > 110 ? "text-xl md:text-3xl" : "text-2xl md:text-4xl"}`}>“{v.terjemah[l]}”</blockquote>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-emas">{v.sumber[l]}</p>
        </ScrollReveal>
      </div>
    </section>
  );
}
