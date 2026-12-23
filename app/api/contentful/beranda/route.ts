import { NextResponse } from "next/server";
import { L, txt } from "../../../../lib/cmsUtils";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";

/** GET /api/contentful/beranda — model berandaTeks (satu entry) */
export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json(null);
  try {
    const res = await fetch(
      `https://cdn.contentful.com/spaces/${SPACE}/environments/master/entries?content_type=berandaTeks&limit=1&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } });
    if (!res.ok) return NextResponse.json(null);
    const e = (await res.json()).items?.[0];
    if (!e) return NextResponse.json(null);
    const f = e.fields ?? {};
    const out: Record<string, any> = {};
    for (const k of ["heroEyebrow", "heroJudul1", "heroJudul2", "heroDeskripsi", "tombol1", "tombol2"]) {
      const v = L(f, k);
      out[k] = { id: txt(v.id), en: txt(v.en), ko: txt(v.ko) };
    }
    return NextResponse.json(out);
  } catch (err) {
    console.error("beranda fetch error:", err);
    return NextResponse.json(null);
  }
}
