"use client";
import { useState, useMemo, useEffect } from "react";
import { Search, ShoppingBag, Phone, Clock, Tag, Megaphone, ChevronRight } from "lucide-react";
import { useLang } from "../../components/LangContext";
import { t } from "../i18n";
import { PRODUK_LIST, PENGUMUMAN_LIST, KATEGORI_LIST, type KategoriKey } from "../data";
import { MOSQUE } from "../data";

const TIPE_BADGE: Record<string, { bg: string; text: string; label: { id: string; en: string; ko: string } }> = {
  promo:   { bg: "#fef9c3", text: "#a16207", label: { id: "Promo",     en: "Promo",       ko: "프로모션" } },
  info:    { bg: "#dbeafe", text: "#1e40af", label: { id: "Info",      en: "Info",        ko: "정보" } },
  penting: { bg: "#fee2e2", text: "#991b1b", label: { id: "Penting",   en: "Important",   ko: "중요" } },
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
    if (selectedProduct) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedProduct]);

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

  const pengumumanAktif = displayPengumuman.filter(p => p.aktif);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header dengan gradasi hijau */}
      <div className="text-white py-36 px-6"
           style={{ background: "linear-gradient(135deg, #062a20 0%, #0f5a43 100%)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                     style={{ background: "rgba(255,255,255,0.15)" }}>
                  <ShoppingBag className="w-5 h-5 text-white" />
                </div>
                <span className="text-green-300 text-xs font-semibold uppercase tracking-widest">
                  Masjid Hidayatullah
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
                {t(lang, "kop_section_title1")}{" "}
                <em className="not-italic" style={{ color: "#e0c36e" }}>{t(lang, "kop_section_title2")}</em>
              </h1>
              <p className="text-green-200 text-sm max-w-md">{t(lang, "kop_page_desc")}</p>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg">
                <Clock className="w-4 h-4 text-green-300" />
                <div>
                  <div className="text-green-200 text-xs">{t(lang, "koperasi_jam")}</div>
                  <div className="text-white font-medium">{t(lang, "koperasi_jam_val")}</div>
                </div>
              </div>
              <a href={`tel:${MOSQUE.PHONE}`}
                 className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors">
                <Phone className="w-4 h-4 text-green-300" />
                <div>
                  <div className="text-green-200 text-xs">{t(lang, "contact_phone")}</div>
                  <div className="text-white font-medium">{MOSQUE.PHONE}</div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Pengumuman */}
        {pengumumanAktif.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Megaphone className="w-5 h-5" style={{ color: "#0f5a43" }} />
              <h2 className="font-semibold text-gray-900">{t(lang, "kop_promo_title")}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pengumumanAktif.map(p => {
                const tipeField = p.tipe || "info";
                const badge = TIPE_BADGE[tipeField] ?? TIPE_BADGE.info;
                const judulText = typeof p.judul === "string" ? p.judul : p.judul[lang as keyof typeof p.judul];
                const isiText = typeof p.isi === "string" ? p.isi : p.isi[lang as keyof typeof p.isi];
                return (
                  <div key={p.id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
                         style={{ background: badge.bg }}>
                      <Megaphone className="w-4 h-4" style={{ color: badge.text }} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded"
                              style={{ background: badge.bg, color: badge.text }}>
                          {badge.label[lang as keyof typeof badge.label]}
                        </span>
                        <span className="text-gray-400 text-xs">{p.tanggal}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-1">{judulText}</h3>
                      <p className="text-gray-500 text-sm leading-relaxed">{isiText}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter dan Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex flex-wrap gap-2 flex-1">
            {KATEGORI_LIST.map(kat => (
              <button key={kat.key}
                      onClick={() => setActiveKat(kat.key)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all"
                      style={{
                        background: activeKat === kat.key ? "#0f5a43" : "white",
                        color: activeKat === kat.key ? "white" : "#374151",
                        border: activeKat === kat.key ? "1px solid #0f5a43" : "1px solid #e5e7eb",
                        boxShadow: activeKat === kat.key ? "0 2px 8px rgba(21,128,61,0.3)" : undefined,
                      }}>
                <Tag className="w-3 h-3" />
                {kat.label[lang as keyof typeof kat.label]}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                   placeholder={t(lang, "kop_search")}
                   className="pl-9 pr-4 py-2 border border-gray-200 rounded-full text-sm outline-none focus:border-green-500 bg-white w-full sm:w-56 transition-colors" />
          </div>
        </div>

        {/* Product Grid - Marketplace style */}
        {produkFiltered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{t(lang, "kop_empty")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-1 md:gap-1">
            {produkFiltered.map(prod => {
              const nama = typeof prod.nama === "string" ? prod.nama : prod.nama[lang as keyof typeof prod.nama];
              const desc = typeof prod.deskripsi === "string" ? prod.deskripsi : prod.deskripsi[lang as keyof typeof prod.deskripsi];
              const katLabel = KATEGORI_LIST.find(k => k.key === prod.kategori)?.label[lang as keyof typeof KATEGORI_LIST[0]["label"]] ?? prod.kategori;

              return (
                <div key={prod.id}
                     className="bg-white rounded-sm overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col">
                  
                  {/* Gambar dengan rasio 4:5 (portrait) + badge stok */}
                  <div 
                    className="relative bg-gray-100 cursor-pointer aspect-[4/5]"
                    onClick={() => setSelectedProduct({ ...prod, nama, desc, katLabel })}
                  >
                    {prod.gambarUrl ? (
                      <img
                        src={prod.gambarUrl}
                        alt={nama}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-green-50 to-gray-100">
                        {prod.emoji}
                      </div>
                    )}
                    
                    {/* Badge stok di pojok kiri atas */}
                    <div className="absolute top-2 left-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        prod.tersedia ? "bg-green-600 text-white" : "bg-gray-600 text-white"
                      }`}>
                        {prod.tersedia ? t(lang, "kop_tersedia") : t(lang, "kop_stok_habis")}
                      </span>
                    </div>
                  </div>

                  {/* Informasi produk (tanpa deskripsi) */}
                  <div className="p-2 flex flex-col gap-1">
                    {/* Kategori (hanya desktop) */}
                    <span className="hidden sm:inline-block text-[10px] text-green-700 bg-green-50 px-1.5 py-0.5 rounded-full self-start">
                      {katLabel}
                    </span>
                                      
                    {/* Nama produk */}
                    <h3 className="font-semibold text-gray-800 text-xs leading-tight line-clamp-2 min-h-[2rem]">
                      {nama}
                    </h3>
                                      
                    {/* ✨ DESKRIPSI dengan teks sangat kecil ✨ */}
                    <p className="text-[10px] text-gray-400 leading-tight line-clamp-2 mt-0.5">
                      {desc}
                    </p>
                                      
                    {/* Harga */}
                    {prod.harga ? (
                      <div className="font-bold text-green-700 text-sm mt-0.5">
                        {prod.harga}
                      </div>
                    ) : (
                      <div className="text-gray-400 text-[10px] italic mt-0.5">
                        {t(lang, "kop_price")}: —
                      </div>
                    )}
                    
                    {/* Tombol WhatsApp full width */}
                    <a
                      href={`https://wa.me/${MOSQUE.PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(`Halo, saya ingin menanyakan produk: ${nama}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-center gap-1 text-[11px] font-semibold py-1.5 rounded-lg transition-colors mt-1 ${
                        prod.tersedia
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                      style={{ pointerEvents: prod.tersedia ? "auto" : "none" }}
                    >
                      <ShoppingBag className="w-3 h-3" />
                      {t(lang, "kop_hubungi_beli")}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Catatan CMS */}
        <div className="mt-16 p-6 rounded-xl border border-dashed border-green-200 bg-green-50 text-center">
          <p className="text-green-700 text-sm">
            💡 Konten produk dan pengumuman dapat dikelola melalui{" "}
            <a href="https://contentful.com" target="_blank" rel="noopener noreferrer"
               className="font-semibold underline hover:text-green-900">Contentful CMS</a>.
          </p>
        </div>
      </div>

      {/* Modal popup gambar dan detail produk */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div className="relative max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedProduct.gambarUrl}
              alt={selectedProduct.nama}
              className="w-full max-h-[85vh] object-contain rounded-xl bg-white"
            />
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white"
            >
              ✕
            </button>
            <div className="mt-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-1 rounded bg-green-700 text-xs">
                  {selectedProduct.katLabel}
                </span>
              </div>
              <h2 className="text-2xl font-bold">{selectedProduct.nama}</h2>
              <p className="text-gray-300 mt-2">{selectedProduct.desc}</p>
              {selectedProduct.harga && (
                <p className="text-green-400 text-xl font-bold mt-3">{selectedProduct.harga}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}