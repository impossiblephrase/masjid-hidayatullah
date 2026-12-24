import { NextResponse } from "next/server";
import { L, txt, scalar, buildMaps } from "../../../../lib/cmsUtils";
import { TOMBOL_TUJUAN } from "../../../../lib/heroTargets";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";

/** GET /api/contentful/beranda — model berandaTeks (satu entry) */
export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json(null);
  try {
    const res = await fetch(
      `https://cdn.contentful.com/spaces/${SPACE}/environments/master/entries?content_type=berandaTeks&limit=1&locale=*&include=2&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } });
    if (!res.ok) return NextResponse.json(null);
    const data = await res.json();
    const e = data.items?.[0];
    if (!e) return NextResponse.json(null);
    const f = e.fields ?? {};
    const out: Record<string, any> = {};
    for (const k of ["heroEyebrow", "heroJudul1", "heroJudul2", "heroDeskripsi", "tombol1", "tombol2", "ajakanMakmur", "programPenutupJudul", "programPenutupIsi"]) {
      const v = L(f, k);
      out[k] = { id: txt(v.id), en: txt(v.en), ko: txt(v.ko) };
    }
    const { entries } = buildMaps(data);
    const DEFAULT = { 1: "#jadwal", 2: "#contact" } as const;
    for (const n of [1, 2] as const) {
      const pid = scalar(f[`tombol${n}Halaman`])?.sys?.id;
      const slug = pid ? scalar(entries.get(pid)?.fields?.slug) : null;
      const luar = txt(scalar(f[`tombol${n}TautanLuar`]));
      const tujuan = TOMBOL_TUJUAN[txt(scalar(f[`tombol${n}Tujuan`]))];
      out[`tombol${n}Tampil`] = scalar(f[`tombol${n}Tampil`]) !== false;
      out[`tombol${n}Href`] = slug ? `/p/${slug}` : luar || tujuan || DEFAULT[n];
    }
    return NextResponse.json(out);
  } catch (err) {
    console.error("beranda fetch error:", err);
    return NextResponse.json(null);
  }
}
