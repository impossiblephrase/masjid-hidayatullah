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
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item, i) => (
              <ScrollReveal key={item.id} delay={(i % 4) * 0.05}>
                <button type="button" onClick={() => setSelectedImage(item)}
                  className="group relative block aspect-square w-full overflow-hidden rounded-3xl border border-emas/25 bg-pasir text-left">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <span className="gelap relative flex h-full w-full items-center justify-center" style={{ background: "linear-gradient(145deg,#0f5a43,#062a20)" }}>
                      <span className="pola-emas absolute inset-0" aria-hidden />
                      <ImageIcon className="relative h-10 w-10 text-emas-light/70" />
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
            ))}
          </div>
        )}
        <CmsHint what={{id:"Foto galeri",en:"Gallery photos",ko:"갤러리 사진"}} />
      </div>

      {selectedImage && (
        <Sheet onClose={() => setSelectedImage(null)} label={selectedImage.title} wide>
          {selectedImage.imageUrl ? (
            <img src={selectedImage.imageUrl} alt={selectedImage.title} className="max-h-[70vh] w-full bg-zamrud-deep object-contain" />
          ) : (
            <div className="gelap flex aspect-[16/10] items-center justify-center" style={{ background: "linear-gradient(145deg,#0f5a43,#062a20)" }}><ImageIcon className="h-14 w-14 text-emas-light/70" /></div>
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
