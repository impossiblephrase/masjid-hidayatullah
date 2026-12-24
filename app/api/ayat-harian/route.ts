import { NextResponse } from "next/server";
import { L, scalar, txt } from "../../../lib/cmsUtils";
import KUTIPAN from "../../../data/ayat-harian.json";
import RAMADHAN from "../../../data/ayat-ramadhan.json";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";

type Kutipan = { arab: string; terjemah: { id: string; en: string; ko: string }; sumber: { id: string; en: string; ko: string } };

/** Entri tambahan dari Contentful (model ayatPilihan, opsional). Ditambahkan setelah 365 kutipan bawaan. */
async function extras(): Promise<Kutipan[]> {
  if (!SPACE || !TOKEN) return [];
  try {
    const res = await fetch(
      `https://cdn.contentful.com/spaces/${SPACE}/environments/master/entries?content_type=ayatPilihan&limit=200&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    return ((await res.json()).items ?? [])
      .filter((e: any) => scalar(e.fields?.aktif) !== false && txt(scalar(e.fields?.arab)))
      .sort((a: any, b: any) => Number(scalar(a.fields?.urutan) ?? 999) - Number(scalar(b.fields?.urutan) ?? 999))
      .map((e: any) => ({ arab: txt(scalar(e.fields.arab)), terjemah: L(e.fields, "terjemah"), sumber: L(e.fields, "sumber") }));
  } catch { return []; }
}

/** GET /api/ayat-harian?d=<nomor hari dalam setahun>[&r=<hari ke- Ramadan>] — satu kutipan untuk hari itu. */
export async function GET(req: Request) {
  const r = Math.floor(Number(new URL(req.url).searchParams.get("r")) || 0);
  // r = hari ke-berapa bulan Ramadan (1–30): kutipan edisi Ramadan
  if (r >= 1) return NextResponse.json((RAMADHAN as Kutipan[])[(r - 1) % RAMADHAN.length]);
  const d = Math.max(0, Math.floor(Number(new URL(req.url).searchParams.get("d")) || 0));
  const semua: Kutipan[] = [...(KUTIPAN as Kutipan[]), ...(await extras())];
  return NextResponse.json(semua[d % semua.length]);
}
