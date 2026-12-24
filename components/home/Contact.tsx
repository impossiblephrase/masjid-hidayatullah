"use client";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import { useLang } from "../LangContext";
import { t } from "../../app/i18n";
import { h } from "./strings";
import type { MosqueInfo } from "../useMosqueInfo";

const Fb = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
);
const Ig = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export default function Contact({ mosque }: { mosque: MosqueInfo }) {
  const { lang } = useLang();
  const q = encodeURIComponent(mosque.address);

  // Formulir membuka aplikasi email dengan pesan terisi (tanpa server).
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `${f.get("msg")}\n\n— ${f.get("name")}\n${f.get("email")}${f.get("phone") ? `\n${f.get("phone")}` : ""}`;
    window.location.href = `mailto:${mosque.email}?subject=${encodeURIComponent(`${mosque.name} — ${f.get("name")}`)}&body=${encodeURIComponent(body)}`;
  };

  const rows = [
    { icon: <MapPin className="h-4 w-4" />, label: t(lang, "contact_address"), node: <span>{mosque.address}</span> },
    { icon: <Phone className="h-4 w-4" />, label: t(lang, "contact_phone"), node: <a href={`tel:${mosque.phone}`} className="hover:text-zamrud">{mosque.phone}</a> },
    { icon: <Mail className="h-4 w-4" />, label: t(lang, "contact_email"), node: <a href={`mailto:${mosque.email}`} className="break-all hover:text-zamrud">{mosque.email}</a> },
  ];
  const btn = "inline-flex items-center gap-2 rounded-full border border-zamrud/25 px-4 py-2 text-sm font-medium text-zamrud-dark transition hover:border-zamrud hover:bg-zamrud hover:text-kertas";

  return (
    <section id="contact" className="bg-kertas py-16 md:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-2">
          <ScrollReveal direction="left">
            <span className="section-eyebrow">{t(lang, "contact_eyebrow")}</span>
            <h2 className="judul-bagian mb-6">{t(lang, "contact_title1")} <em>{t(lang, "contact_title2")}</em></h2>
            <p className="mb-9 max-w-lg text-base leading-relaxed md:text-lg text-tinta-soft">{t(lang, "contact_desc")}</p>

            <div className="space-y-5">
              {rows.map((r) => (
                <div key={r.label} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-zamrud-soft text-zamrud">{r.icon}</span>
                  <div>
                    <div className="text-sm font-semibold text-tinta">{r.label}</div>
                    <div className="text-sm text-tinta-soft">{r.node}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a className={btn} href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer"><MapPin className="h-4 w-4" />{h(lang, "openMap")}</a>
              <a className={btn} href={`https://map.naver.com/p/search/${q}`} target="_blank" rel="noopener noreferrer"><MapPin className="h-4 w-4" />{h(lang, "openNaver")}</a>
            </div>
            <div className="mt-4 flex gap-3">
              <a className={btn} href={mosque.facebook} target="_blank" rel="noopener noreferrer"><Fb className="h-4 w-4" /> Facebook</a>
              <a className={btn} href={mosque.instagram} target="_blank" rel="noopener noreferrer"><Ig className="h-4 w-4" /> Instagram</a>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <form onSubmit={submit} className="space-y-5 rounded-[2rem] border border-gray-100 bg-white p-5 shadow-[0_20px_50px_-30px_rgba(15,90,67,0.4)] md:p-9">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-tinta">{t(lang, "contact_name")}</label>
                <input name="name" required className="form-input" placeholder={t(lang, "contact_placeholder_name")} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-tinta">{t(lang, "contact_email")}</label>
                  <input name="email" type="email" required className="form-input" placeholder={t(lang, "contact_placeholder_email")} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-tinta">{t(lang, "contact_phone")}</label>
                  <input name="phone" type="tel" className="form-input" placeholder="+82 10 xxxx xxxx" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-tinta">{t(lang, "contact_msg")}</label>
                <textarea name="msg" required rows={5} className="form-input" placeholder={t(lang, "contact_placeholder_msg")} />
              </div>
              <button type="submit" className="btn-primary w-full py-3 text-[0.95rem] md:py-4 md:text-base">{h(lang, "sendMail")} <ArrowRight className="h-4 w-4" /></button>
            </form>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
