"use client";
import { useState, useEffect, useMemo } from "react";
import { Image as ImageIcon } from "lucide-react";
import Sheet from "../../components/Sheet";
import ScrollReveal from "../../components/ScrollReveal";
import CmsHint from "../../components/CmsHint";
import PageHero from "../../components/PageHero";
import { useLang } from "../../components/LangContext";
import { t } from "../i18n";
import { GALLERY_ITEMS } from "../data";

type GalleryItem = {
  id: string;
  title: string;
  imageUrl: string | null;
  category: string;
};

export default function GaleriPage() {
  const { lang } = useLang();
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await fetch("/api/contentful/gallery");
        if (res.ok) {
          const data = await res.json();
          setGallery(data);
        } else {
          const fallback = GALLERY_ITEMS.map((item, idx) => ({
            id: item.id,
            title: item.label[lang as keyof typeof item.label],
            imageUrl: null,
            category: item.label[lang as keyof typeof item.label],
          }));
          setGallery(fallback);
        }
      } catch (err) {
        console.error("Error fetching gallery:", err);
        const fallback = GALLERY_ITEMS.map((item) => ({
          id: item.id,
          title: item.label[lang as keyof typeof item.label],
          imageUrl: null,
          category: item.label[lang as keyof typeof item.label],
        }));
        setGallery(fallback);
      } finally {
        setLoading(false);
      }
    };

    fetchGallery();
  }, [lang]);

  const filtered = useMemo(() => {
    return gallery.filter(item => !selectedCat || item.category === selectedCat);
  }, [gallery, selectedCat]);

  const categories = useMemo(() => {
    const cats = new Set(gallery.map(item => item.category));
    return Array.from(cats).sort();
  }, [gallery]);

  const ASP_CLASS = ["aspect-[4/5]","aspect-square","aspect-[3/4]","aspect-[5/4]","aspect-square","aspect-[4/5]","aspect-[5/4]","aspect-[3/4]"];
  const ASP_H = [1.25, 1, 1.33, 0.8, 1, 1.25, 0.8, 1.33];
  const [cols, setCols] = useState(2);
  useEffect(() => {
    const on = () => setCols(window.innerWidth >= 1280 ? 4 : window.innerWidth >= 768 ? 3 : 2);
    on(); window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const renderItem = (item: GalleryItem, i: number) => (
<ScrollReveal key={item.id} delay={(i % 4) * 0.05}>
                <button type="button" onClick={() => setSelectedImage(item)}
                  className={`group relative block ${ASP_CLASS[i % 8]} w-full overflow-hidden rounded-3xl border border-emas/25 bg-pasir text-left`}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center" style={{ background: "linear-gradient(145deg,#dcebe2,#f4efe1)" }}>
                      <ImageIcon className="h-9 w-9 text-zamrud/40" />
                    </span>
                  )}
                  <span className="absolute inset-0 flex items-end bg-gradient-to-t from-zamrud-deep/85 via-transparent to-transparent p-4 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                    <span>
                      <span className="block text-sm font-semibold text-kertas">{item.title}</span>
                      <span className="block text-xs text-emas-light">{item.category}</span>
                    </span>
                  </span>
                </button>
              </ScrollReveal>
  );

  return (
    <div className="min-h-screen bg-kertas">
      <PageHero
          icon={<ImageIcon className="h-5 w-5" />}
          title1={t(lang, "galeri_page_title1")} title2={t(lang, "galeri_page_title2")} desc={t(lang, "galeri_page_desc")}
        />


      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 md:py-16 lg:px-12">
        {categories.length > 0 && (
          <div className="mb-10 flex flex-wrap gap-2">
            {[null, ...categories].map(cat => {
              const on = selectedCat === cat;
              return (
                <button key={cat ?? "__all"} onClick={() => setSelectedCat(cat)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${on ? "border-zamrud bg-zamrud text-kertas shadow-md" : "border-emas/30 bg-white text-tinta-soft hover:border-emas hover:text-zamrud"}`}>
                  {cat ?? t(lang, "galeri_filter_all")}
                </button>
              );
            })}
          </div>
        )}

        {loading && (
          <div className="py-24 text-center text-tinta-soft">
            <div className="mx-auto mb-4 h-11 w-11 animate-spin rounded-full border-[3px] border-zamrud border-t-transparent" />
            <p className="text-sm">{t(lang, "galeri_loading")}</p>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="py-24 text-center text-tinta-soft"><ImageIcon className="mx-auto mb-3 h-10 w-10 opacity-30" /><p>{t(lang, "galeri_empty")}</p></div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="flex items-start gap-3 sm:gap-4">
            {(() => {
              const heights = Array(cols).fill(0);
              const buckets: number[][] = Array.from({ length: cols }, () => []);
              filtered.forEach((_, i) => {
                const c = heights.indexOf(Math.min(...heights));
                buckets[c].push(i);
                heights[c] += ASP_H[i % 8];
              });
              return buckets.map((idxs, c) => (
                <div key={c} className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4">
                  {idxs.map(i => renderItem(filtered[i], i))}
                </div>
              ));
            })()}
          </div>
        )}
        <CmsHint what={{id:"Foto galeri",en:"Gallery photos",ko:"갤러리 사진"}} />
      </div>

      {selectedImage && (
        <Sheet onClose={() => setSelectedImage(null)} label={selectedImage.title} wide>
          {selectedImage.imageUrl ? (
            <img src={selectedImage.imageUrl} alt={selectedImage.title} className="max-h-[70vh] w-full bg-zamrud-deep object-contain" />
          ) : (
            <div className="flex h-40 items-center justify-center" style={{ background: "linear-gradient(145deg,#dcebe2,#f4efe1)" }}><ImageIcon className="h-12 w-12 text-zamrud/40" /></div>
          )}
          <div className="px-6 pb-7 pt-5 sm:px-9">
            <span className="inline-flex rounded-full bg-zamrud-soft px-3 py-1 text-xs font-bold text-zamrud-dark">{selectedImage.category}</span>
            <h2 className="mt-3 text-2xl leading-tight text-tinta">{selectedImage.title}</h2>
          </div>
        </Sheet>
      )}
    </div>
  );
}
