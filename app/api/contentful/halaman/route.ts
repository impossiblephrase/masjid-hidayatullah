import { NextResponse } from "next/server";
import { buildMaps, buildCard, L, scalar, linkIds, assetUrl, txt } from "../../../../lib/cmsUtils";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE  = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

/**
 * GET /api/contentful/halaman?slug=xxx  (model halamanKustom + bagianHalaman + kartuKoperasi)
 * Halaman = judul + ringkasan + teks pembuka + daftar bagian berurutan.
 */
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!SPACE || !TOKEN || !slug) return NextResponse.json(null);
  try {
    // Pencarian per-field tidak mendukung locale=*, jadi ambil semua halaman lalu cocokkan slug.
    const res = await fetch(
      `${BASE}/entries?content_type=halamanKustom&locale=*&include=5&limit=200&access_token=${TOKEN}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return NextResponse.json(null);
    const data = await res.json();
    const { entries, assets } = buildMaps(data);
    const page = (data.items ?? []).find((e: any) => scalar(e.fields?.slug) === slug);
    if (!page || scalar(page.fields?.aktif) === false) return NextResponse.json(null);
    const f = page.fields ?? {};

    const bagian = linkIds(f.bagian)
      .map((id) => entries.get(id))
      .filter(Boolean)
      .map((e: any) => {
        const bf = e.fields ?? {};
        return {
          id: e.sys.id,
          tipe: txt(scalar(bf.tipe)) || "teks",
          gaya: txt(scalar(bf.gaya)) || "terang",
          judul: L(bf, "judul"),
          isi: L(bf, "isi"),
          gambar: assetUrl(bf.gambar, assets, "?w=1600&q=80&fm=webp"),
          kartu: linkIds(bf.kartu)
            .map((id) => entries.get(id))
            .filter(Boolean)
            .map((c: any) => buildCard(c, entries))
            .filter((c: any) => c.aktif),
          tombolLabel: L(bf, "tombolLabel"),
          tombolTautan: txt(scalar(bf.tombolTautan)),
        };
      });

    return NextResponse.json({
      slug,
      judul: L(f, "judul"),
      ringkasan: L(f, "ringkasan"),
      konten: L(f, "konten"),
      gambar: assetUrl(f.gambar, assets, "?w=1920&q=80&fm=webp"),
      bagian,
    });
  } catch (err) {
    console.error("halaman fetch error:", err);
    return NextResponse.json(null);
  }
}
