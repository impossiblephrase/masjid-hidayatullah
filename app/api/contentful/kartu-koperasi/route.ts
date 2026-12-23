import { NextResponse } from "next/server";
import { buildMaps, buildCard } from "../../../../lib/cmsUtils";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE  = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

/**
 * GET /api/contentful/kartu-koperasi  (model kartuKoperasi)
 * Mengembalikan { total, items }. total = jumlah entry di CMS (termasuk yang disembunyikan),
 * items = hanya yang aktif, urut. Beranda memakai kartu bawaan hanya jika total = 0.
 */
export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json({ total: 0, items: [] });
  try {
    const res = await fetch(
      `${BASE}/entries?content_type=kartuKoperasi&locale=*&include=2&limit=200&access_token=${TOKEN}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return NextResponse.json({ total: 0, items: [] });
    const data = await res.json();
    const { entries } = buildMaps(data);
    const cards = (data.items ?? []).map((e: any) => buildCard(e, entries));
    const items = cards.filter((c: any) => c.aktif).sort((a: any, b: any) => a.urutan - b.urutan);
    return NextResponse.json({ total: cards.length, items });
  } catch (err) {
    console.error("kartu-koperasi fetch error:", err);
    return NextResponse.json({ total: 0, items: [] });
  }
}
