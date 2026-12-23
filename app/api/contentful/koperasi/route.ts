import { NextResponse } from "next/server";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

function unwrap(field: any): any {
  if (field?.en !== undefined) {
    return { id: field.id ?? "", en: field.en ?? "", ko: field.ko ?? "" };
  }
  return field;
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

function isLocaleMap(v: any) { return v && typeof v === "object" && !Array.isArray(v) && !("sys" in v); }
function localize(field: any) {
  if (!isLocaleMap(field)) { const t = field == null ? "" : String(field); return { id: t, en: t, ko: t }; }
  const keys = Object.keys(field);
  const by = (p: string) => { const k = keys.find((x) => x.toLowerCase().startsWith(p)); return k !== undefined ? field[k] : undefined; };
  const first = keys.length ? field[keys[0]] : "";
  return { id: String(by("id") ?? first ?? ""), en: String(by("en") ?? first ?? ""), ko: String(by("ko") ?? first ?? "") };
}
function scalar(field: any) { if (!isLocaleMap(field)) return field; const k = Object.keys(field); return k.length ? field[k[0]] : undefined; }

export async function GET() {
  if (!SPACE || !TOKEN) {
    return NextResponse.json([], { status: 200 });
  }

  try {
    const res = await fetch(
      `${BASE}/entries?content_type=koperasi_product&order=fields.kategori&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) {
      return NextResponse.json([], { status: 200 });
    }

    const data = await res.json();
    const entries = data.items || [];
    const assets = data.includes?.Asset || [];

    const normalized = entries.map((item: any) => {
      const fields = item.fields;
      let gambarUrl: string | null = null;

      const gRef: any = scalar(fields.gambar);
      if (gRef?.sys?.id) {
        const asset = assets.find((a: any) => a.sys.id === gRef.sys.id);
        const fUrl: any = scalar(asset?.fields?.file);
        if (fUrl?.url) gambarUrl = `https:${fUrl.url}`;
      }

      return {
        id: item.sys.id,
        nama: withKorea(localize(fields.nama), fields.namaKorea),
        deskripsi: withKorea(localize(fields.deskripsi), fields.deskripsiKorea),
        harga: scalar(fields.harga) ?? null,
        kategori: scalar(fields.kategori) ?? "layanan",
        emoji: scalar(fields.emoji) ?? "🛒",
        tersedia: scalar(fields.tersedia) ?? true,
        gambarUrl,
      };
    });

    return NextResponse.json(normalized);
  } catch (error) {
    console.error("Error fetching koperasi products from Contentful:", error);
    return NextResponse.json([], { status: 200 });
  }
}