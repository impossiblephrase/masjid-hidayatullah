"use client";
import { useState, useMemo, useEffect } from "react";
import { Search, ShoppingBag, Phone, Clock, Megaphone, MessageCircle } from "lucide-react";
import Sheet from "../../components/Sheet";
import ScrollReveal from "../../components/ScrollReveal";
import CmsHint from "../../components/CmsHint";
import PageHero from "../../components/PageHero";
import { useLang } from "../../components/LangContext";
import { t } from "../i18n";
import { PRODUK_LIST, PENGUMUMAN_LIST, KATEGORI_LIST, type KategoriKey } from "../data";
import { MOSQUE } from "../data";

const TIPE_BADGE: Record<string, { bg: string; text: string; label: { id: string; en: string; ko: string } }> = {
  promo:   { bg: "#f0e2b9", text: "#7a5a12", label: { id: "Promo",     en: "Promo",       ko: "프로모션" } },
  info:    { bg: "#dcebe2", text: "#0a3f2f", label: { id: "Info",      en: "Info",        ko: "정보" } },
  penting: { bg: "#f6dfe0", text: "#8a3a45", label: { id: "Penting",   en: "Important",   ko: "중요" } },
};

export default function KoperasiPage() {
  const { lang } = useLang();
  const [activeKat, setActiveKat] = useState<KategoriKey>("semua");
  const [search, setSearch]       = useState("");
  const [produkCMS, setProdukCMS] = useState<any[] | null>(null);
  const [pengumumanCMS, setPengumumanCMS] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, pengRes] = await Promise.all([
          fetch("/api/contentful/koperasi"),
          fetch("/api/contentful/pengumuman-koperasi")
        ]);
        
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          setProdukCMS(prodData);
        }
        
        if (pengRes.ok) {
          const pengData = await pengRes.json();
          setPengumumanCMS(pengData);
        }
      } catch (err) {
        console.error("Error fetching koperasi data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const displayProduk = produkCMS && produkCMS.length > 0 ? produkCMS : PRODUK_LIST;
  const displayPengumuman = pengumumanCMS && pengumumanCMS.length > 0 ? pengumumanCMS : PENGUMUMAN_LIST;

  const produkFiltered = useMemo(() => {
    return displayProduk.filter(p => {
      const matchKat  = activeKat === "semua" || p.kategori === activeKat;
      let nameLower = "";
      if (typeof p.nama === "string") {
        nameLower = p.nama.toLowerCase();
      } else if (p.nama && typeof p.nama === "object") {
        nameLower = (p.nama[lang as keyof typeof p.nama] || "").toLowerCase();
      }
      const matchSearch = search === "" || nameLower.includes(search.toLowerCase());
      return matchKat && matchSearch;
    });
  }, [activeKat, search, lang, displayProduk]);

  const [cols, setCols] = useState(2);
  useEffect(() => {
    const on = () => setCols(window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 3 : 2);
    on(); window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const pengumumanAktif = displayPengumuman.filter(p => p.aktif);

  const renderCard = (prod: any, i: number) => {
              const nama = typeof prod.nama === "string" ? prod.nama : prod.nama[lang as keyof typeof prod.nama];
              const desc = typeof prod.deskripsi === "string" ? prod.deskripsi : prod.deskripsi[lang as keyof typeof prod.deskripsi];
              const katLabel = KATEGORI_LIST.find(k => k.key === prod.kategori)?.label[lang as keyof typeof KATEGORI_LIST[0]["label"]] ?? prod.kategori;
              return (
                <ScrollReveal key={prod.id} delay={(i % 4) * 0.05} >
                  <div className="group flex flex-col overflow-hidden rounded-3xl border border-emas/25 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-emas hover:shadow-xl">
                    <button type="button" className={`relative block w-full overflow-hidden bg-pasir ${["aspect-[4/5]","aspect-[3/4]","aspect-square","aspect-[4/5]","aspect-[5/6]","aspect-[3/4]"][i % 6]}`}
                      onClick={() => setSelectedProduct({ ...prod, nama, desc, katLabel })}>
                      {prod.gambarUrl ? (
                        <img src={prod.gambarUrl} alt={nama} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <span className="gelap relative flex h-full w-full items-center justify-center text-6xl" style={{ background: "linear-gradient(145deg,#dcebe2,#f4efe1)" }}>{prod.emoji}</span>
                      )}
                      <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[0.62rem] font-bold ${prod.tersedia ? "bg-zamrud text-kertas" : "bg-tinta-soft text-kertas"}`}>
                        {prod.tersedia ? t(lang, "kop_tersedia") : t(lang, "kop_stok_habis")}
                      </span>
                    </button>
                    <div className="flex flex-col gap-0.5 px-3.5 pb-3.5 pt-3">
                      <h3 className="line-clamp-2 font-sans text-[0.92rem] font-semibold leading-snug text-tinta">{nama}</h3>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-bold text-zamrud">{prod.harga || <span className="text-xs font-normal italic text-tinta-soft">—</span>}</span>
                        <a href={`https://wa.me/${MOSQUE.PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(`Halo, saya ingin menanyakan produk: ${nama}`)}`}
                          target="_blank" rel="noopener noreferrer" aria-label={t(lang, "kop_hubungi_beli")}
                          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full transition-colors ${prod.tersedia ? "bg-zamrud text-kertas hover:bg-zamrud-dark" : "pointer-events-none bg-pasir text-tinta-soft"}`}>
                          <MessageCircle className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
  };

  return (
    <div className="min-h-screen bg-kertas">
      {/* Header dengan gradasi hijau */}
      <PageHero
          icon={<ShoppingBag className="h-5 w-5" />}
          title1={t(lang, "kop_section_title1")} title2={t(lang, "kop_section_title2")} desc={t(lang, "kop_page_desc")}
          actions={<>
              <div className="flex items-center gap-2 bg-kertas/10 border border-emas/25 px-4 py-2.5 rounded-2xl backdrop-blur">
                <Clock className="w-4 h-4 text-emas-light" />
                <div>
                  <div className="text-kertas/65 text-xs">{t(lang, "koperasi_jam")}</div>
                  <div className="text-kertas font-medium">{t(lang, "koperasi_jam_val")}</div>
                </div>
              </div>
              <a href={`tel:${MOSQUE.PHONE}`}
                 className="flex items-center gap-2 bg-white/10 hover:bg-kertas/20 px-4 py-2 rounded-lg transition-colors">
                <Phone className="w-4 h-4 text-emas-light" />
                <div>
                  <div className="text-kertas/65 text-xs">{t(lang, "contact_phone")}</div>
                  <div className="text-kertas font-medium">{MOSQUE.PHONE}</div>
                </div>
              </a>
            </>}
        />


      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 md:py-16 lg:px-12">
        {/* Pengumuman */}
        {pengumumanAktif.length > 0 && (
          <div className="mb-14">
            <div className="mb-5 flex items-center gap-4">
              <span className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.2em] text-emas">{t(lang, "kop_promo_title")}</span>
              <span className="h-px flex-1 bg-emas/30" />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pengumumanAktif.map(p => {
                const badge = TIPE_BADGE[p.tipe || "info"] ?? TIPE_BADGE.info;
                const judulText = typeof p.judul === "string" ? p.judul : p.judul[lang as keyof typeof p.judul];
                const isiText = typeof p.isi === "string" ? p.isi : p.isi[lang as keyof typeof p.isi];
                return (
                  <div key={p.id} className="flex gap-4 rounded-3xl border border-emas/25 bg-white p-5">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl" style={{ background: badge.bg }}>
                      <Megaphone className="h-5 w-5" style={{ color: badge.text }} />
                    </span>
                    <div className="min-w-0">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold" style={{ background: badge.bg, color: badge.text }}>{badge.label[lang as keyof typeof badge.label]}</span>
                        <span className="text-xs text-tinta-soft">{p.tanggal}</span>
                      </div>
                      <h3 className="mb-1 text-xl leading-snug text-tinta">{judulText}</h3>
                      <p className="text-sm leading-relaxed text-tinta-soft">{isiText}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter dan pencarian */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-1 flex-wrap gap-2">
            {KATEGORI_LIST.map(kat => {
              const on = activeKat === kat.key;
              return (
                <button key={kat.key} onClick={() => setActiveKat(kat.key)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${on ? "border-zamrud bg-zamrud text-kertas shadow-md" : "border-emas/30 bg-white text-tinta-soft hover:border-emas hover:text-zamrud"}`}>
                  {kat.label[lang as keyof typeof kat.label]}
                </button>
              );
            })}
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-soft" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={t(lang, "kop_search")}
              className="w-full rounded-full border border-emas/30 bg-white py-2.5 pl-10 pr-4 text-sm text-tinta outline-none transition focus:border-zamrud sm:w-64" />
          </div>
        </div>

        {/* Grid produk */}
        {produkFiltered.length === 0 ? (
          <div className="py-24 text-center text-tinta-soft">
            <ShoppingBag className="mx-auto mb-3 h-10 w-10 opacity-30" />
            <p>{t(lang, "kop_empty")}</p>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 sm:gap-3">
            {(() => {
              const ASPECT = [1.25, 1.33, 1, 1.25, 1.2, 1.33];
              const heights = Array(cols).fill(0);
              const buckets: number[][] = Array.from({ length: cols }, () => []);
              produkFiltered.forEach((_, i) => {
                const c = heights.indexOf(Math.min(...heights));
                buckets[c].push(i);
                heights[c] += ASPECT[i % 6] + 0.45;
              });
              return buckets.map((idxs, c) => (
                <div key={c} className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-3">
                  {idxs.map(i => renderCard(produkFiltered[i], i))}
                </div>
              ));
            })()}
          </div>
        )}
        <CmsHint what={{id:"Produk dan pengumuman",en:"Products and announcements",ko:"상품과 공지"}} />
      </div>

      {selectedProduct && (
        <Sheet onClose={() => setSelectedProduct(null)} label={selectedProduct.nama}>
          {selectedProduct.gambarUrl ? (
            <img src={selectedProduct.gambarUrl} alt={selectedProduct.nama} className="max-h-[55vh] w-full bg-pasir object-contain" />
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center text-8xl" style={{ background: "linear-gradient(145deg,#dcebe2,#f4efe1)" }}>{selectedProduct.emoji}</div>
          )}
          <div className="space-y-3 px-6 pb-8 pt-6 sm:px-9">
            <span className="inline-flex rounded-full bg-zamrud-soft px-3 py-1 text-xs font-bold text-zamrud-dark">{selectedProduct.katLabel}</span>
            <h2 className="text-3xl leading-tight text-tinta">{selectedProduct.nama}</h2>
            <div className="h-1 w-12 rounded-full bg-emas" />
            <p className="leading-relaxed text-tinta-soft">{selectedProduct.desc}</p>
            {selectedProduct.harga && <p className="text-2xl font-bold text-zamrud">{selectedProduct.harga}</p>}
            {selectedProduct.tersedia && (
              <a href={`https://wa.me/${MOSQUE.PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(`Halo, saya ingin menanyakan produk: ${selectedProduct.nama}`)}`}
                target="_blank" rel="noopener noreferrer" className="btn-primary px-6 py-3 text-sm">
                <MessageCircle className="h-4 w-4" />{t(lang, "kop_hubungi_beli")}
              </a>
            )}
          </div>
        </Sheet>
      )}
    </div>
  );
}
