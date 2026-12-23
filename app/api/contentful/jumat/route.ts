import { NextResponse } from "next/server";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE  = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

function isLocaleMap(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !("sys" in (value as Record<string, unknown>))
  );
}

function asText(value: unknown): string {
  if (value == null) return "";
  return typeof value === "string" ? value : String(value);
}

function localize(field: unknown): { id: string; en: string; ko: string } {
  if (!isLocaleMap(field)) {
    const s = asText(field);
    return { id: s, en: s, ko: s };
  }
  const keys = Object.keys(field);
  const byPrefix = (prefix: string) => {
    const key = keys.find((k) => k.toLowerCase().startsWith(prefix));
    return key !== undefined ? field[key] : undefined;
  };
  const first = keys.length ? field[keys[0]] : "";
  return {
    id: asText(byPrefix("id") ?? first),
    en: asText(byPrefix("en") ?? first),
    ko: asText(byPrefix("ko") ?? first),
  };
}

function scalar(field: unknown): unknown {
  if (!isLocaleMap(field)) return field;
  const keys = Object.keys(field);
  return keys.length ? field[keys[0]] : undefined;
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
  if (!SPACE || !TOKEN) return NextResponse.json(null);

  try {
    const res = await fetch(
      `${BASE}/entries?content_type=jadwalJumat&limit=1&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return NextResponse.json(null);

    const data = await res.json();
    const entry = data.items?.[0];
    if (!entry) return NextResponse.json(null);

    const f = entry.fields ?? {};
    if (scalar(f.aktif) === false) return NextResponse.json(null);

    return NextResponse.json({
      khatib:  withKorea(localize(f.khatib), f.khatibKorea),
      catatan: withKorea(localize(f.catatan), f.catatanKorea),
    });
  } catch (err) {
    console.error("jumat fetch error:", err);
    return NextResponse.json(null);
  }
}
