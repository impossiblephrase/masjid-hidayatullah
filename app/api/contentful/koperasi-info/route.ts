import { NextResponse } from "next/server";
import { L, scalar } from "../../../../lib/cmsUtils";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE  = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

/** GET /api/contentful/koperasi-info  (model infoKoperasi, satu entry) */
export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json(null);
  try {
    const res = await fetch(
      `${BASE}/entries?content_type=infoKoperasi&limit=1&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return NextResponse.json(null);
    const entry = (await res.json()).items?.[0];
    if (!entry) return NextResponse.json(null);
    const f = entry.fields ?? {};
    void scalar;
    return NextResponse.json({
      deskripsi: L(f, "deskripsi"), manfaat: L(f, "manfaat"),
      jamBuka1: L(f, "jamBuka1"), jamBuka2: L(f, "jamBuka2"), ctaDeskripsi: L(f, "ctaDeskripsi"),
    });
  } catch (err) {
    console.error("koperasi-info fetch error:", err);
    return NextResponse.json(null);
  }
}
