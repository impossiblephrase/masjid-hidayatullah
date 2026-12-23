import { NextResponse } from "next/server";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE  = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

const isMap = (v: any) => v && typeof v === "object" && !Array.isArray(v) && !("sys" in v);
const txt = (v: any) => (v == null ? "" : String(v));

function localize(field: any) {
  if (!isMap(field)) { const t = txt(field); return { id: t, en: t, ko: t }; }
  const keys = Object.keys(field);
  const by = (p: string) => { const k = keys.find((x) => x.toLowerCase().startsWith(p)); return k !== undefined ? field[k] : undefined; };
  const first = keys.length ? field[keys[0]] : "";
  return { id: txt(by("id") ?? first), en: txt(by("en") ?? first), ko: txt(by("ko") ?? first) };
}
// Field "<nama>Korea": teks biasa, nilainya { "en-US": "..." } dengan locale=*
function withKorea(loc: any, korea: any) {
  const v = isMap(korea) ? Object.values(korea)[0] : korea;
  const ko = typeof v === "string" ? v : "";
  return { ...loc, ko: ko || loc.en };
}
function scalar(field: any) { if (!isMap(field)) return field; const k = Object.keys(field); return k.length ? field[k[0]] : undefined; }

/** GET /api/contentful/about — model aboutSection (satu entry) */
export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json(null);
  try {
    const res = await fetch(
      `${BASE}/entries?content_type=aboutSection&limit=1&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return NextResponse.json(null);
    const entry = (await res.json()).items?.[0];
    if (!entry) return NextResponse.json(null);
    const f = entry.fields ?? {};
    const L = (name: string) => withKorea(localize(f[name]), f[`${name}Korea`]);
    return NextResponse.json({
      judul1: L("judul1"), judul2: L("judul2"),
      deskripsi1: L("deskripsi1"), deskripsi2: L("deskripsi2"),
      visi: L("visi"), misi: L("misi"), kutipan: L("kutipan"),
      jamaahAktif: txt(scalar(f.jamaahAktif)),
    });
  } catch (err) {
    console.error("about fetch error:", err);
    return NextResponse.json(null);
  }
}
