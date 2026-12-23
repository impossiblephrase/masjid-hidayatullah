import { NextResponse } from "next/server";
import { L, scalar, txt, buildMaps, assetUrl } from "../../../../lib/cmsUtils";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";

/** GET /api/contentful/donasi — model rekeningDonasi (hanya yang aktif) */
export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json([]);
  try {
    const res = await fetch(
      `https://cdn.contentful.com/spaces/${SPACE}/environments/master/entries?content_type=rekeningDonasi&limit=50&locale=*&include=2&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } });
    if (!res.ok) return NextResponse.json([]);
    const data = await res.json();
    const { assets } = buildMaps(data);
    const items = (data.items ?? [])
      .filter((e: any) => scalar(e.fields?.aktif) !== false)
      .sort((a: any, b: any) => Number(scalar(a.fields?.urutan) ?? 999) - Number(scalar(b.fields?.urutan) ?? 999))
      .map((e: any) => ({
        id: e.sys.id, bank: txt(scalar(e.fields.bank)), nomor: txt(scalar(e.fields.nomorRekening)),
        atasNama: txt(scalar(e.fields.atasNama)), catatan: L(e.fields, "catatan"),
        qris: assetUrl(e.fields.qris, assets, "?w=400&fm=webp"),
      }));
    return NextResponse.json(items);
  } catch (err) {
    console.error("donasi fetch error:", err);
    return NextResponse.json([]);
  }
}
