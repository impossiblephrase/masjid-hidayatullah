"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useLang } from "./LangContext";
import { t } from "../app/i18n";
import type { Lang, TKey } from "../app/i18n";
import { h } from "./home/strings";

const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: "id", short: "ID", name: "Bahasa Indonesia" },
  { code: "en", short: "EN", name: "English" },
  { code: "ko", short: "KO", name: "한국어" },
];

// href = halaman; anchor = id section di beranda (jika ada)
const links: { href: string; anchor?: string; key: TKey }[] = [
  { href: "/",           anchor: "about",  key: "nav_about"      },
  { href: "/programs",                     key: "nav_services"   },
  { href: "/pengumuman",                   key: "nav_pengumuman" },
  { href: "/",           anchor: "jadwal", key: "nav_jadwal"     },
  { href: "/koperasi",                     key: "nav_koperasi"   },
  { href: "/galeri",                       key: "nav_gallery"    },
];

const pill = (on: boolean) =>
  `rounded-full px-4 py-2 text-[0.92rem] font-medium transition-colors ${
    on ? "bg-zamrud text-kertas" : "text-tinta hover:bg-zamrud-soft"
  }`;
const emasBtn = "rounded-full bg-emas px-4 py-2 text-[0.92rem] font-semibold text-zamrud-deep transition-colors hover:bg-emas-light";

function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div role="group" aria-label="Language" className="inline-flex items-center rounded-full bg-kertas p-0.5 text-[0.78rem] font-bold ring-1 ring-zamrud/15">
      {LANGS.map((l) => (
        <button key={l.code} type="button" title={l.name} aria-current={lang === l.code ? "true" : undefined}
          onClick={() => setLang(l.code)}
          className={`rounded-full px-2.5 py-1.5 transition-colors ${lang === l.code ? "bg-zamrud text-kertas" : "text-tinta-soft hover:bg-zamrud-soft"}`}>
          {l.short}
        </button>
      ))}
    </div>
  );
}

export default function Navbar() {
  const { lang, setLang } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const landing = pathname === "/";

  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > 12); setPastHero(window.scrollY > window.innerHeight * 0.8); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Gulir ke anchor setelah pindah halaman (mis. /#jadwal dari halaman lain)
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const id = hash.replace("#", "");
    const tryScroll = (n = 0) => {
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (pathname === "/" ? 80 : 24), behavior: "smooth" });
      else if (n < 10) setTimeout(() => tryScroll(n + 1), 100);
    };
    tryScroll();
  }, [pathname]);

  const goAnchor = (anchor: string) => {
    if (pathname === "/") {
      const el = document.getElementById(anchor);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (pathname === "/" ? 80 : 24), behavior: "smooth" });
    } else router.push(`/#${anchor}`);
  };
  const click = (e: React.MouseEvent, href: string, anchor?: string) => {
    e.preventDefault();
    setOpen(false);
    if (anchor) goAnchor(anchor);
    else if (pathname === href) window.scrollTo({ top: 0, behavior: "smooth" });
    else router.push(href);
  };
  const hrefOf = (href: string, anchor?: string) => (anchor ? `/#${anchor}` : href);
  const isOn = (href: string, anchor?: string) => !anchor && (pathname === href || pathname.startsWith(href + "/"));

  const contact = (
    <a href="/#contact" className={emasBtn} onClick={(e) => click(e, "/", "contact")}>{t(lang, "nav_cta")}</a>
  );
  const items = links.map(({ href, anchor, key }) => (
    <a key={key} href={hrefOf(href, anchor)} className={pill(isOn(href, anchor))} onClick={(e) => click(e, href, anchor)}>
      {t(lang, key)}
    </a>
  ));
  const mobileItems = links.map(({ href, anchor, key }) => (
    <a key={key} href={hrefOf(href, anchor)} onClick={(e) => click(e, href, anchor)}
       className={`block rounded-xl px-4 py-3 text-lg font-medium ${isOn(href, anchor) ? "bg-zamrud text-kertas" : "text-tinta"}`}>
      {t(lang, key)}
    </a>
  ));

  // ── Beranda: pil-pil solid melayang di atas, muncul setelah hero ─────────
  const solid = "bg-kertas shadow-[0_8px_28px_-12px_rgba(6,42,32,0.45)] ring-1 ring-zamrud/10";
  if (landing) {
    return (
      <header style={{ viewTransitionName: "site-header" }}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-all duration-300 ${pastHero ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0 [&_*]:!pointer-events-none"}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-3 lg:px-6">
          <a href="/" onClick={(e) => click(e, "/")} className={`pointer-events-auto flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-5 ${solid}`}>
            <img src="/mosque_logo.png" alt="Logo Masjid Hidayatullah" className="h-10 w-10 object-contain" />
            <span className="hidden font-display text-lg font-semibold leading-tight text-zamrud-dark sm:block">Masjid Hidayatullah</span>
          </a>
          <nav className={`pointer-events-auto ml-auto hidden items-center gap-1 rounded-full p-1.5 lg:flex ${solid}`} aria-label="Menu">{items}{contact}</nav>
          <div className="pointer-events-auto flex items-center gap-2">
            <div className={`rounded-full ${solid}`}><LangSwitch lang={lang} setLang={setLang} /></div>
            <button className={`rounded-full p-2.5 text-zamrud-dark lg:hidden ${solid}`} onClick={() => setOpen((o) => !o)}
              aria-label={open ? h(lang, "close") : h(lang, "menu")} aria-expanded={open}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {open && pastHero && (
          <nav className={`pointer-events-auto mx-4 mt-2 rounded-3xl p-2 lg:hidden ${solid}`} aria-label="Menu">
            {mobileItems}
            <a href="/#contact" onClick={(e) => click(e, "/", "contact")}
               className="mt-1 block rounded-xl bg-emas px-4 py-3 text-center text-lg font-semibold text-zamrud-deep">{t(lang, "nav_cta")}</a>
          </nav>
        )}
      </header>
    );
  }

  // ── Halaman lain: header sticky dengan logo ──────────────────────────────
  return (
    <header style={{ viewTransitionName: "site-header" }}
      className={`sticky top-0 z-50 bg-kertas transition-all ${scrolled ? "shadow-[0_6px_20px_-12px_rgba(6,42,32,0.35)] ring-1 ring-zamrud/10" : ""}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3">
        <a href="/" onClick={(e) => click(e, "/")} className="flex items-center gap-2.5">
          <img src="/mosque_logo.png" alt="Logo Masjid Hidayatullah" className="h-11 w-11 object-contain" />
          <span className="leading-tight">
            <span className="block font-display text-xl font-semibold text-zamrud-dark">Masjid Hidayatullah</span>
            <span className="block text-[0.72rem] tracking-wide text-tinta-soft">Jangnim, Busan</span>
          </span>
        </a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Menu">{items}{contact}</nav>
        <div className="flex items-center gap-2">
          <LangSwitch lang={lang} setLang={setLang} />
          <button className="rounded-full p-2 text-zamrud-dark lg:hidden" onClick={() => setOpen((o) => !o)}
            aria-label={open ? h(lang, "close") : h(lang, "menu")} aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-zamrud/15 bg-kertas px-5 pb-5 pt-2 lg:hidden" aria-label="Menu">
          {mobileItems}
          <a href="/#contact" onClick={(e) => click(e, "/", "contact")}
             className="mt-1 block rounded-xl bg-emas px-4 py-3 text-center text-lg font-semibold text-zamrud-deep">{t(lang, "nav_cta")}</a>
        </nav>
      )}
    </header>
  );
}
