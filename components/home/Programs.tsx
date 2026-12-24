"use client";
import { ArrowRight, BookOpen, Heart, Users, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";

const ICONS: Record<string, React.ReactNode> = {
  mosque: <span className="text-2xl">🕌</span>, book: <BookOpen className="h-6 w-6 text-zamrud" />,
  school: <span className="text-2xl">📖</span>, heart: <Heart className="h-6 w-6 text-zamrud" />,
  youth: <Users className="h-6 w-6 text-zamrud" />, store: <ShoppingBag className="h-6 w-6 text-zamrud" />,
};
const pick = (v: any, l: string) => (typeof v === "string" ? v : v?.[l] ?? "");

export default function Programs({ items }: { items: any[] }) {
  const { lang } = useLang();
  const router = useRouter();
  const list = items.slice(0, 6);

  return (
    <section id="services" className="bg-kertas py-16 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <ScrollReveal className="mb-9 md:mb-14 max-w-2xl">
          <span className="section-eyebrow">{t(lang, "programs_eyebrow")}</span>
          <h2 className="judul-bagian">{t(lang, "programs_title1")} <em>{t(lang, "programs_title2")}</em></h2>
          <p className="mt-5 text-base leading-relaxed md:text-lg text-tinta-soft">{t(lang, "programs_desc")}</p>
        </ScrollReveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <ScrollReveal key={p.slug ?? p.id ?? i} delay={i * 0.07}>
              <div className="program-card group relative h-full cursor-pointer overflow-hidden" onClick={() => router.push("/programs")}>
                <span className="absolute right-6 top-4 font-display text-5xl font-semibold text-emas/75 transition-colors group-hover:text-emas">{String(i + 1).padStart(2, "0")}</span>
                <div className="program-icon">{ICONS[p.icon] ?? <span className="text-2xl">🕌</span>}</div>
                <h3 className="mb-3 font-display text-xl md:text-2xl text-tinta">{pick(p.title, lang)}</h3>
                <p className="text-sm leading-relaxed text-tinta-soft">{pick(p.description, lang)}</p>
                {p.schedule && pick(p.schedule, lang) && <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-emas">{pick(p.schedule, lang)}</p>}
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-9 md:mt-12 text-right">
          <a href="/programs" className="inline-flex items-center gap-2 font-semibold text-zamrud transition hover:gap-3 hover:text-zamrud-dark">
            {t(lang, "programs_lihat_semua")} <ArrowRight className="h-5 w-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
