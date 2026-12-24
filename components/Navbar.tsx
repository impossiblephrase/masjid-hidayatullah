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

const pill = (on: boolean, glass: boolean) =>
  `rounded-full px-3 py-1.5 text-[0.85rem] font-medium transition-colors ${
    glass ? (on ? "bg-kertas text-zamrud-dark" : "text-kertas hover:bg-kertas/15")
          : (on ? "bg-zamrud text-kertas" : "text-tinta hover:bg-zamrud-soft")
  }`;
const emasBtn = "rounded-full bg-emas px-3.5 py-1.5 text-[0.85rem] font-semibold text-zamrud-deep transition-colors hover:bg-emas-light";

function LangSwitch({ lang, setLang, glass }: { lang: Lang; setLang: (l: Lang) => void; glass: boolean }) {
  return (
    <div role="group" aria-label="Language" className="inline-flex items-center rounded-full p-0.5 text-[0.72rem] font-bold">
      {LANGS.map((l) => (
        <button key={l.code} type="button" title={l.name} aria-current={lang === l.code ? "true" : undefined}
          onClick={() => setLang(l.code)}
          className={`rounded-full px-2 py-1 transition-colors ${glass
            ? (lang === l.code ? "bg-kertas text-zamrud-dark" : "text-kertas hover:bg-kertas/15")
            : (lang === l.code ? "bg-zamrud text-kertas" : "text-tinta-soft hover:bg-zamrud-soft")}`}>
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
    const on = () => { setScrolled(window.scrollY > 12); const hero = document.querySelector("[data-hero]"); setPastHero(hero ? hero.getBoundingClientRect().bottom < 72 : true); };
    on();
    const t1 = setTimeout(on, 150);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { clearTimeout(t1); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [pathname]);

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
  const glass = !landing && !scrolled;
  const items = links.map(({ href, anchor, key }) => (
    <a key={key} href={hrefOf(href, anchor)} className={pill(isOn(href, anchor), glass)} onClick={(e) => click(e, href, anchor)}>
      {t(lang, key)}
    </a>
  ));
  const mobileItems = links.map(({ href, anchor, key }) => (
    <a key={key} href={hrefOf(href, anchor)} onClick={(e) => click(e, href, anchor)}
       className={`block rounded-xl px-3.5 py-2.5 text-base font-medium ${isOn(href, anchor) ? "bg-zamrud text-kertas" : "text-tinta"}`}>
      {t(lang, key)}
    </a>
  ));

  // ── Beranda: pil-pil solid melayang di atas, muncul setelah hero ─────────
  const shown = !landing || pastHero;
  const solid = glass
    ? "bg-transparent ring-0 shadow-none"
    : "bg-kertas shadow-[0_8px_28px_-12px_rgba(6,42,32,0.45)] ring-1 ring-zamrud/10";
  {
    return (
      <>
      <header style={{ viewTransitionName: "site-header" }}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-all duration-300 ${shown ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0 [&_*]:!pointer-events-none"}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-2.5 lg:px-6">
          <a href="/" onClick={(e) => click(e, "/")} className={`pointer-events-auto flex items-center gap-2 rounded-full p-1.5 transition-colors sm:py-1 sm:pl-1.5 sm:pr-4 duration-300 ${solid} logo-3d`}>
            <img src="/mosque_logo.png" alt="Logo Masjid Hidayatullah" className="logo-3d-img h-14 w-14 object-contain sm:h-8 sm:w-8" />
            <span className={`hidden font-display text-base font-semibold leading-tight transition-colors sm:block ${glass ? "text-kertas" : "text-zamrud-dark"}`}>Masjid Hidayatullah</span>
          </a>
          <nav className={`pointer-events-auto ml-auto hidden items-center gap-0.5 rounded-full p-1 transition-colors duration-300 lg:flex ${solid}`} aria-label="Menu">{items}{contact}</nav>
          <div className={`pointer-events-auto hidden rounded-full transition-colors duration-300 lg:block ${solid}`}><LangSwitch lang={lang} setLang={setLang} glass={glass} /></div>
        </div>
      </header>

      {/* ── HP: bilah mengambang di bawah (mudah dijangkau jempol) ── */}
      {open && shown && <button type="button" aria-label={h(lang, "close")} className="sheet-fade fixed inset-0 z-40 bg-zamrud-deep/40 backdrop-blur-[2px] lg:hidden" onClick={() => setOpen(false)} />}
      {open && shown && (
        <nav className="sheet-in fixed inset-x-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm rounded-3xl bg-kertas p-1.5 shadow-2xl ring-1 ring-zamrud/10 lg:hidden" aria-label="Menu">
          <div className="grid grid-cols-2 gap-1">{mobileItems}</div>
          <a href="/#contact" onClick={(e) => click(e, "/", "contact")}
             className="mt-1.5 block rounded-xl border border-emas/60 bg-emas/10 px-4 py-2.5 text-center text-base font-semibold text-zamrud-dark">{t(lang, "nav_cta")}</a>
        </nav>
      )}
      <div className={`pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex justify-center transition-all duration-300 lg:hidden ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0 [&_*]:!pointer-events-none"}`}>
        <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-kertas p-1.5 shadow-[0_10px_30px_-8px_rgba(6,42,32,0.55)] ring-1 ring-zamrud/15">
          <LangSwitch lang={lang} setLang={setLang} glass={false} />
          <span className="mx-0.5 h-5 w-px bg-zamrud/15" aria-hidden />
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.95rem] font-semibold text-zamrud-dark transition-colors active:bg-zamrud-soft">
            {open ? <X size={18} /> : <Menu size={18} />}
            {open ? h(lang, "close") : h(lang, "menu")}
          </button>
        </div>
      </div>
    </>
    );
  }
}
