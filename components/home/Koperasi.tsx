"use client";
import { ArrowRight, CheckCircle, Clock, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import type { TKey } from "../../app/i18n";

const CTA_DEFAULT = {
  id: "Daftarkan diri Anda sebagai anggota koperasi Masjid Hidayatullah.",
  en: "Register as a member of the Masjid Hidayatullah cooperative.",
  ko: "히다야툴라 이슬람센터 협동조합의 회원으로 등록하세요.",
} as const;

export default function Koperasi({ kartu, info, benefitsFallback }: { kartu: any[]; info: any | null; benefitsFallback: { id: string; text: Record<string, string> }[] }) {
  const { lang } = useLang();
  const router = useRouter();
  const l = lang as "id" | "en" | "ko";
  const kt = (field: string, key: TKey) => (info?.[field]?.[l] as string) || t(lang, key);

  const cms = String(info?.manfaat?.[l] ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
  const manfaat = cms.length ? cms : benefitsFallback.map((b) => b.text[l]);

  const open = (k: any) => {
    if (!k.href) router.push("/koperasi");
    else if (k.external) window.open(k.href, "_blank", "noopener,noreferrer");
    else router.push(k.href);
  };

  return (
    <section id="koperasi" className="overflow-hidden bg-pasir py-16 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <ScrollReveal className="mb-9 md:mb-14 max-w-2xl">
          <span className="section-eyebrow">{t(lang, "koperasi_eyebrow")}</span>
          <h2 className="judul-bagian">{t(lang, "koperasi_title1")} <em>{t(lang, "koperasi_title2")}</em></h2>
          <p className="mt-5 text-base leading-relaxed md:text-lg text-tinta-soft">{kt("deskripsi", "koperasi_desc")}</p>
        </ScrollReveal>

        <div className="grid gap-9 md:gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ScrollReveal>
              <h3 className="mb-6 flex items-center gap-2.5 font-display text-xl md:text-2xl text-tinta">
                <ShoppingBag className="h-5 w-5 text-zamrud" /> {t(lang, "koperasi_produk")}
              </h3>
            </ScrollReveal>
            <div className="grid gap-4 sm:grid-cols-2">
              {kartu.map((k, i) => (
                <ScrollReveal key={k.id ?? i} delay={i * 0.05}>
                  <div className="kop-card h-full cursor-pointer hover:-translate-y-1" onClick={() => open(k)}>
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-pasir text-2xl">{k.emoji ?? "🛒"}</div>
                    <h4 className="mb-1 font-display text-lg text-tinta md:text-xl">{k.judul?.[l]}</h4>
                    <p className="text-sm leading-relaxed text-tinta-soft">{k.deskripsi?.[l]}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
            <a href="/koperasi" className="mt-10 inline-flex items-center gap-2 font-semibold text-zamrud transition hover:gap-3 hover:text-zamrud-dark">
              {t(lang, "koperasi_lihat_semua")} <ArrowRight className="h-5 w-5" />
            </a>
          </div>

          <div className="space-y-6">
            <ScrollReveal>
              <div className="rounded-3xl bg-white p-5 md:p-7 shadow-[0_1px_8px_-2px_rgba(20,38,30,0.06)]">
                <h3 className="mb-5 flex items-center gap-2.5 font-display text-xl md:text-2xl text-zamrud-dark">
                  <CheckCircle className="h-5 w-5 text-emas" /> {t(lang, "koperasi_benefit")}
                </h3>
                <ul className="space-y-3">
                  {manfaat.map((m, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-tinta-soft">
                      <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-zamrud" /> {m}
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
              <div className="rounded-3xl border border-emas/30 bg-emas-soft/40 p-5 md:p-7">
                <h3 className="mb-3 flex items-center gap-2.5 font-display text-xl md:text-2xl text-tinta">
                  <Clock className="h-5 w-5 text-zamrud" /> {t(lang, "koperasi_jam")}
                </h3>
                <p className="mb-1 text-sm font-medium text-tinta">{kt("jamBuka1", "koperasi_jam_val")}</p>
                <p className="text-sm text-tinta-soft">{kt("jamBuka2", "koperasi_jam_val2")}</p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.15}>
              <div className="gelap relative overflow-hidden rounded-3xl p-5 text-kertas md:p-7" style={{ background: "linear-gradient(145deg,#0f5a43,#062a20)" }}>
                <div className="pola-emas absolute inset-0" aria-hidden />
                <h3 className="relative mb-2 font-display text-xl md:text-2xl">{t(lang, "koperasi_cta")}</h3>
                <p className="relative mb-5 text-sm text-kertas/75">{info?.ctaDeskripsi?.[l] || CTA_DEFAULT[l]}</p>
                <a href="#contact" className="btn-gold relative px-5 py-2.5 text-sm">{t(lang, "koperasi_hubungi")} <ArrowRight className="h-4 w-4" /></a>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
