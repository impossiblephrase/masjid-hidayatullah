"use client";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail } from "lucide-react";
import { useLang } from "./LangContext";
import { useMosqueInfo } from "./useMosqueInfo";
import { t } from "../app/i18n";
import type { TKey } from "../app/i18n";
import { h } from "./home/strings";
import { Bintang } from "./home/Ornament";

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const quick: { href: string; key: TKey }[] = [
  { href: "/#about", key: "nav_about" }, { href: "/programs", key: "nav_services" },
  { href: "/pengumuman", key: "nav_pengumuman" }, { href: "/#jadwal", key: "nav_jadwal" },
  { href: "/koperasi", key: "nav_koperasi" }, { href: "/galeri", key: "nav_gallery" },
];

export default function Footer() {
  const { lang } = useLang();
  const m = useMosqueInfo();
  const year = new Date().getFullYear();
  const landing = usePathname() === "/";

  return (
    <footer className={`relative overflow-hidden bg-zamrud-deep text-kertas/70 ${landing ? "pb-20 lg:pb-24" : ""}`}>
      <div className="pola-emas absolute inset-0 opacity-70" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-10 lg:px-12">
        <div className="mb-14 flex items-center gap-4 text-emas" aria-hidden>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-emas/50" />
          <Bintang size={18} />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-emas/50" />
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a href="/" className="mb-5 flex items-center gap-3">
              <img src="/mosque_logo.png" alt="Logo Masjid Hidayatullah" className="h-14 w-14 object-contain" />
              <span>
                <span className="block font-display text-2xl text-kertas">{m.name}</span>
                <span className="block text-xs tracking-widest text-emas-light/80">DKM HIDAYATULLAH</span>
              </span>
            </a>
            <p className="font-arab mb-4 text-3xl leading-relaxed text-emas-light" lang="ar">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
            <p className="mb-6 max-w-sm text-sm leading-relaxed">{t(lang, "footer_tagline")}</p>
            <div className="flex gap-3">
              <a href={m.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                 className="flex h-10 w-10 items-center justify-center rounded-full border border-emas/40 text-emas-light transition hover:bg-emas hover:text-zamrud-deep">
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a href={m.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                 className="flex h-10 w-10 items-center justify-center rounded-full border border-emas/40 text-emas-light transition hover:bg-emas hover:text-zamrud-deep">
                <InstagramIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-emas">{h(lang, "quickLinks")}</h4>
            <ul className="space-y-3 text-sm">
              {quick.map((q) => (
                <li key={q.key}><a href={q.href} className="transition-colors hover:text-emas-light">{t(lang, q.key)}</a></li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-emas">{t(lang, "footer_links")}</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-emas" /><span className="leading-relaxed">{m.address}</span></li>
              <li className="flex items-center gap-3"><Phone className="h-4 w-4 flex-shrink-0 text-emas" /><a href={`tel:${m.phone}`} className="transition-colors hover:text-emas-light">{m.phone}</a></li>
              <li className="flex items-center gap-3"><Mail className="h-4 w-4 flex-shrink-0 text-emas" /><a href={`mailto:${m.email}`} className="break-all transition-colors hover:text-emas-light">{m.email}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-kertas/10 pt-8 text-xs text-kertas/50 md:flex-row">
          <p>&copy; {year} {t(lang, "footer_copy")}</p>
          <p>Est. {m.founded} · {m.location}</p>
        </div>
      </div>
    </footer>
  );
}
