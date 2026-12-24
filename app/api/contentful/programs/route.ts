import { NextResponse } from "next/server";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE  = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

/**
 * Contentful mengembalikan localized field dalam dua format tergantung
 * apakah request pakai ?locale=* atau tidak.
 *
 * Tanpa locale param → hanya default locale (en-US) yang dikembalikan sebagai string biasa.
 * Dengan locale=*    → semua locale dikembalikan sebagai object { "en-US": "...", "id-ID": "..." }
 *
 * Kita pakai locale=* agar bisa ambil semua bahasa sekaligus.
 */
function extractLocale(field: any): { id: string; en: string; ko: string } {
  if (!field) return { id: "", en: "", ko: "" };

  // Kalau sudah object dengan key locale (hasil locale=*)
  if (typeof field === "object" && !Array.isArray(field)) {
    return {
      en: field["en-US"] ?? "",
      id: field["id-ID"] ?? field["id"] ?? field["en-US"] ?? "", // fallback ke en-US jika id-ID kosong
      ko: field["ko-KR"] ?? field["ko"] ?? field["en-US"] ?? "",
    };
  }

  // Kalau string biasa (hanya default locale)
  return { en: String(field), id: String(field), ko: String(field) };
}


// Field "<nama>Korea" (teks biasa, tidak dilokalisasi). Dengan locale=* nilainya { "en-US": "..." }.
function pickKorea(field: any): string {
  if (!field) return "";
  if (typeof field === "string") return field;
  const v = Object.values(field)[0];
  return typeof v === "string" ? v : "";
}
function withKorea(loc: any, korea: any) {
  const ko = pickKorea(korea);
  return { ...(loc ?? {}), ko: ko || loc?.ko || loc?.en || "" };
}

export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json([]);

  try {
    // Tambah locale=* untuk dapat semua bahasa sekaligus
    const res = await fetch(
      `${BASE}/entries?content_type=programMasjid&order=fields.slug&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) {
      console.error("Contentful error:", res.status, await res.text());
      return NextResponse.json([]);
    }

    const data = await res.json();
    const entries: any[] = data.items ?? [];
    const assets: any[]  = data.includes?.Asset ?? [];

    const programs = entries
      .filter((item: any) => item.fields?.aktif !== false)
      .map((item: any) => {
        const f = item.fields;

        // Resolve image asset
        let imageUrl: string | null = null;
        const imageRef = f.image?.["en-US"] ?? f.image;
        if (imageRef?.sys?.id) {
          const asset = assets.find((a: any) => a.sys.id === imageRef.sys.id);
          const fileUrl = asset?.fields?.file?.["en-US"]?.url ?? asset?.fields?.file?.url;
          if (fileUrl) imageUrl = `https:${fileUrl}`;
        }

        // slug & icon tidak perlu multilingual
        const slug = f.slug?.["en-US"] ?? f.slug ?? item.sys.id;
        const icon = f.icon?.["en-US"] ?? f.icon ?? "mosque";

        return {
          id:          item.sys.id,
          slug,
          title:       withKorea(extractLocale(f.title), f.titleKorea),
          description: withKorea(extractLocale(f.description), f.descriptionKorea),
          icon,
          imageUrl,
          schedule:    f.schedule ? withKorea(extractLocale(f.schedule), f.scheduleKorea) : null,
          catatan:     f.catatan ? withKorea(extractLocale(f.catatan), f.catatanKorea) : null,
          aktif:       f.aktif?.["en-US"] ?? f.aktif ?? true,
        };
      });

    return NextResponse.json(programs);
  } catch (err) {
    console.error("Contentful fetch error:", err);
    return NextResponse.json([]);
  }
}