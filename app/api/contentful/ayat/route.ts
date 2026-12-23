import { NextResponse } from "next/server";
import { L, scalar, txt } from "../../../../lib/cmsUtils";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";

/** GET /api/contentful/ayat — model ayatPilihan (banyak entry, hanya yang aktif) */
export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json([]);
  try {
    const res = await fetch(
      `https://cdn.contentful.com/spaces/${SPACE}/environments/master/entries?content_type=ayatPilihan&limit=200&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } });
    if (!res.ok) return NextResponse.json([]);
    const items = ((await res.json()).items ?? [])
      .filter((e: any) => scalar(e.fields?.aktif) !== false && txt(scalar(e.fields?.arab)))
      .sort((a: any, b: any) => Number(scalar(a.fields?.urutan) ?? 999) - Number(scalar(b.fields?.urutan) ?? 999))
      .map((e: any) => ({
        id: e.sys.id, arab: txt(scalar(e.fields.arab)),
        terjemah: L(e.fields, "terjemah"), sumber: L(e.fields, "sumber"),
      }));
    return NextResponse.json(items);
  } catch (err) {
    console.error("ayat fetch error:", err);
    return NextResponse.json([]);
  }
}
