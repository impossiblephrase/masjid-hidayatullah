"use client";
import { useEffect, useState } from "react";
import { PROGRAMS, KOPERASI_PRODUCTS, KOPERASI_BENEFITS, GALLERY_ITEMS, PENGUMUMAN_MASJID, type PengumumanMasjid } from "../../app/data";

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE FLAGS — data contoh (dummy) di beranda
// true  = data contoh TETAP tampil bersama data Contentful
// false = hanya data Contentful (data contoh dipakai hanya jika Contentful kosong)
// Setelah konten asli terisi, ubah ke false.
// ─────────────────────────────────────────────────────────────────────────────
const USE_DUMMY = { programs: true, gallery: true, pengumuman_masjid: true } as const;

export type L3 = { id: string; en: string; ko: string };
export type GalleryTile = { id: string; src: string | null; label: L3 | string; color?: string };
export type Verse = { id: string; arab: string; terjemah: L3; sumber: L3 };
export type Rekening = { id: string; bank: string; nomor: string; atasNama: string; catatan: L3; qris: string | null };

// Ayat & hadits cadangan (dipakai bila Contentful belum diisi). Satu ditampilkan per hari.
export const DEFAULT_VERSES: Verse[] = [
  { id: "v1", arab: "إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ",
    terjemah: { id: "Sesungguhnya orang-orang mukmin itu bersaudara.", en: "The believers are but brothers.", ko: "믿는 자들은 모두 형제이다." },
    sumber: { id: "QS. Al-Hujurat: 10", en: "Quran 49:10", ko: "꾸란 49:10" } },
  { id: "v2", arab: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    terjemah: { id: "Maka sesungguhnya bersama kesulitan ada kemudahan.", en: "For indeed, with hardship comes ease.", ko: "어려움과 함께 쉬움이 있나니." },
    sumber: { id: "QS. Al-Insyirah: 5", en: "Quran 94:5", ko: "꾸란 94:5" } },
  { id: "v3", arab: "خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ",
    terjemah: { id: "Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia.", en: "The best of people are those most beneficial to others.", ko: "사람 중 가장 좋은 사람은 사람들에게 가장 유익한 사람이다." },
    sumber: { id: "Hadits (HR. Ath-Thabrani)", en: "Hadith (Al-Tabarani)", ko: "하디스 (알타바라니)" } },
];

async function getJson<T>(url: string): Promise<T | null> {
  try { const r = await fetch(url); return r.ok ? ((await r.json()) as T) : null; } catch { return null; }
}

export function useHomeData() {
  const [cmsPrograms, setPrograms] = useState<any[] | null>(null);
  const [cmsGallery, setGallery] = useState<any[] | null>(null);
  const [cmsPengumuman, setPengumuman] = useState<PengumumanMasjid[] | null>(null);
  const [about, setAbout] = useState<any | null>(null);
  const [beranda, setBeranda] = useState<any | null>(null);
  const [kartu, setKartu] = useState<{ total: number; items: any[] } | null>(null);
  const [kopInfo, setKopInfo] = useState<any | null>(null);
  const [jumat, setJumat] = useState<{ khatib: L3; catatan: L3 } | null>(null);
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [rekening, setRekening] = useState<Rekening[]>([]);

  useEffect(() => {
    getJson<any[]>("/api/contentful/programs").then((d) => d?.length && setPrograms(d));
    getJson<any[]>("/api/contentful/gallery").then((d) => d?.length && setGallery(d));
    getJson<PengumumanMasjid[]>("/api/contentful/pengumuman").then((d) => d?.length && setPengumuman(d));
    getJson<any>("/api/contentful/about").then((d) => d && setAbout(d));
    getJson<any>("/api/contentful/beranda").then((d) => d && setBeranda(d));
    getJson<any>("/api/contentful/kartu-koperasi").then((d) => d && typeof d.total === "number" && setKartu(d));
    getJson<any>("/api/contentful/koperasi-info").then((d) => d && setKopInfo(d));
    getJson<any>("/api/contentful/jumat").then((d) => d && setJumat(d));
    getJson<Verse[]>("/api/contentful/ayat").then((d) => d?.length && setVerses(d));
    getJson<Rekening[]>("/api/contentful/donasi").then((d) => d?.length && setRekening(d));
  }, []);

  const programs: any[] = USE_DUMMY.programs ? [...PROGRAMS, ...(cmsPrograms ?? [])] : cmsPrograms ?? PROGRAMS;

  // Galeri: bentuk data contoh {src,label} dan CMS {imageUrl,title} diseragamkan
  const galleryRaw: any[] = USE_DUMMY.gallery ? [...GALLERY_ITEMS, ...(cmsGallery ?? [])] : cmsGallery ?? GALLERY_ITEMS;
  const gallery: GalleryTile[] = galleryRaw.map((g) => ({
    id: g.id, src: g.src ?? g.imageUrl ?? null, label: g.label ?? g.title ?? "", color: g.color,
  }));

  const pengumuman: PengumumanMasjid[] = USE_DUMMY.pengumuman_masjid
    ? [...PENGUMUMAN_MASJID, ...(cmsPengumuman ?? [])]
    : cmsPengumuman ?? PENGUMUMAN_MASJID;

  const kartuList: any[] =
    kartu && kartu.total > 0
      ? kartu.items
      : KOPERASI_PRODUCTS.map((p) => ({ id: p.id, judul: p.name, deskripsi: p.desc, emoji: p.icon, href: null, external: false }));

  return {
    programs, gallery, pengumuman, about, beranda, kartuList, kopInfo, jumat,
    verses: verses ?? DEFAULT_VERSES, rekening, benefitsFallback: KOPERASI_BENEFITS,
  };
}
