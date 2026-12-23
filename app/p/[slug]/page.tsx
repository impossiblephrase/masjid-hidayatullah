"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLang } from "../../../components/LangContext";

type Loc = { id: string; en: string; ko: string };
type Card = { id: string; judul: Loc; deskripsi: Loc; emoji: string; href: string | null; external: boolean };
type Section = {
  id: string; tipe: string; gaya: string; judul: Loc; isi: Loc; gambar: string | null;
  kartu: Card[]; tombolLabel: Loc; tombolTautan: string;
};
type Page = { slug: string; judul: Loc; ringkasan: Loc; konten: Loc; gambar: string | null; bagian: Section[] };

const UI = {
  back:     { id: "Kembali", en: "Back", ko: "뒤로" },
  loading:  { id: "Memuat...", en: "Loading...", ko: "불러오는 중..." },
  notfound: { id: "Halaman tidak ditemukan.", en: "Page not found.", ko: "페이지를 찾을 수 없습니다." },
};

const MD = {
  h1: (p: any) => <h2 className="text-3xl font-bold text-gray-900 mt-8 mb-3" style={{ fontFamily: "var(--font-display)" }} {...p} />,
  h2: (p: any) => <h3 className="text-2xl font-bold text-gray-900 mt-7 mb-3" style={{ fontFamily: "var(--font-display)" }} {...p} />,
  h3: (p: any) => <h4 className="text-xl font-semibold text-gray-900 mt-6 mb-2" {...p} />,
  p:  (p: any) => <p className="leading-relaxed mb-4" {...p} />,
  ul: (p: any) => <ul className="list-disc pl-6 mb-4 space-y-1" {...p} />,
  ol: (p: any) => <ol className="list-decimal pl-6 mb-4 space-y-1" {...p} />,
  a:  (p: any) => <a className="underline" style={{ color: "#15803d" }} target="_blank" rel="noopener noreferrer" {...p} />,
  blockquote: (p: any) => <blockquote className="border-l-4 pl-4 italic my-4" style={{ borderColor: "#15803d" }} {...p} />,
  img: ({ src, alt }: any) => <img src={src} alt={alt ?? ""} className="w-full rounded-xl my-4 object-cover" />,
};
const Md = ({ text }: { text: string }) => (
  <ReactMarkdown remarkPlugins={[remarkBreaks]} components={MD as any}>{text}</ReactMarkdown>
);

const BG: Record<string, { bg: string; fg: string; sub: string }> = {
  terang: { bg: "#ffffff", fg: "#111827", sub: "#4b5563" },
  abu:    { bg: "#f9fafb", fg: "#111827", sub: "#4b5563" },
  hijau:  { bg: "linear-gradient(135deg, #052e16, #166534)", fg: "#ffffff", sub: "#bbf7d0" },
};

export default function CustomPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLang();
  const router = useRouter();
  const l = lang as keyof Loc;
  const [page, setPage] = useState<Page | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  useEffect(() => {
    fetch(`/api/contentful/halaman?slug=${encodeURIComponent(slug)}`)
      .then(r => r.json())
      .then(d => { if (d) { setPage(d); setState("ok"); } else setState("missing"); })
      .catch(() => setState("missing"));
  }, [slug]);

  const go = (href: string | null, external?: boolean) => {
    if (!href) return;
    if (external || /^https?:\/\//.test(href)) window.open(href, "_blank", "noopener,noreferrer");
    else router.push(href);
  };

  if (state !== "ok" || !page) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500 pt-32">
        <p>{state === "loading" ? UI.loading[l] : UI.notfound[l]}</p>
        {state === "missing" && (
          <button onClick={() => router.push("/")} className="btn-primary">
            <ArrowLeft className="w-4 h-4" /> {UI.back[l]}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header halaman */}
      <div className="text-white py-36 px-6 relative overflow-hidden"
           style={{ background: page.gambar
             ? `linear-gradient(rgba(5,46,22,0.78), rgba(5,46,22,0.78)), url('${page.gambar}') center/cover`
             : "linear-gradient(135deg, #052e16 0%, #15803d 100%)" }}>
        <div className="max-w-5xl mx-auto">
          <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-green-300 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> {UI.back[l]}
          </button>
          <h1 className="text-3xl md:text-5xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>{page.judul[l]}</h1>
          {page.ringkasan[l] && <p className="text-green-200 text-lg max-w-2xl">{page.ringkasan[l]}</p>}
        </div>
      </div>

      {/* Teks pembuka */}
      {page.konten[l] && (
        <section className="py-14 px-6">
          <div className="max-w-3xl mx-auto text-gray-600 text-lg"><Md text={page.konten[l]} /></div>
        </section>
      )}

      {/* Bagian-bagian halaman */}
      {page.bagian.map((s) => {
        const c = BG[s.gaya] ?? BG.terang;
        return (
          <section key={s.id} className="py-16 px-6" style={{ background: c.bg, color: c.fg }}>
            <div className={s.tipe === "kartu" || s.tipe === "gambar" ? "max-w-6xl mx-auto" : "max-w-3xl mx-auto"}>
              {s.judul[l] && s.tipe !== "gambar" && (
                <h2 className={`text-3xl md:text-4xl mb-6 ${s.tipe === "ajakan" ? "text-center" : ""}`} style={{ fontFamily: "var(--font-display)" }}>
                  {s.judul[l]}
                </h2>
              )}

              {s.tipe === "teks" && s.isi[l] && <div style={{ color: c.sub }}><Md text={s.isi[l]} /></div>}

              {s.tipe === "kartu" && (
                <>
                  {s.isi[l] && <div className="mb-8 max-w-3xl" style={{ color: c.sub }}><Md text={s.isi[l]} /></div>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {s.kartu.map((k) => (
                      <div key={k.id}
                           className={`kop-card ${k.href ? "cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg" : ""}`}
                           onClick={() => go(k.href, k.external)}>
                        <div className="text-3xl mb-3">{k.emoji}</div>
                        <h4 className="font-semibold text-gray-900 mb-1">{k.judul[l]}</h4>
                        <p className="text-gray-500 text-sm leading-relaxed">{k.deskripsi[l]}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {s.tipe === "gambar" && s.gambar && (
                <figure>
                  <img src={s.gambar} alt={s.judul[l]} className="w-full rounded-2xl object-cover shadow-lg" />
                  {(s.judul[l] || s.isi[l]) && (
                    <figcaption className="text-sm mt-3 text-center" style={{ color: c.sub }}>
                      {s.judul[l]}{s.judul[l] && s.isi[l] ? " — " : ""}{s.isi[l]}
                    </figcaption>
                  )}
                </figure>
              )}

              {s.tipe === "ajakan" && (
                <div className="text-center">
                  {s.isi[l] && <div className="mb-6" style={{ color: c.sub }}><Md text={s.isi[l]} /></div>}
                  {s.tombolLabel[l] && s.tombolTautan && (
                    <button className="btn-primary text-base px-8 py-4" onClick={() => go(s.tombolTautan)}>
                      {s.tombolLabel[l]} <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
