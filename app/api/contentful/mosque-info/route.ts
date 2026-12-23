import { NextResponse } from "next/server";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE  = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

function scalar(field: unknown): unknown {
  if (!field) return undefined;
  if (typeof field !== "object" || Array.isArray(field)) return field;
  const obj = field as Record<string, unknown>;
  if ("sys" in obj) return field;
  const keys = Object.keys(obj);
  return keys.length ? obj[keys[0]] : undefined;
}

export async function GET() {
  if (!SPACE || !TOKEN) return NextResponse.json(null);

  try {
    const res = await fetch(
      `${BASE}/entries?content_type=mosqueInfo&limit=1&locale=*&access_token=${TOKEN}`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return NextResponse.json(null);

    const data = await res.json();
    const entry = data.items?.[0];
    if (!entry) return NextResponse.json(null);

    const f = entry.fields ?? {};

    // Hero image (Asset link) -> URL, dioptimalkan lewat parameter Contentful Images API
    let heroImage: string | null = null;
    const ref: any = scalar(f.heroImage);
    if (ref?.sys?.id) {
      const asset = (data.includes?.Asset ?? []).find((a: any) => a.sys.id === ref.sys.id);
      const file: any = scalar(asset?.fields?.file);
      if (file?.url) heroImage = `https:${file.url}?w=1920&q=80&fm=webp`;
    }

    return NextResponse.json({
      heroImage,
      showCmsHints: scalar(f.showCmsHints) !== false,
      name:      scalar(f.name)      ?? "Masjid Hidayatullah",
      location:  scalar(f.location)  ?? "Jangnim, Busan, Korea Selatan",
      address:   scalar(f.address)   ?? "328-16 Jangnim 1(il)-dong, Saha-gu, Busan, South Korea",
      phone:     scalar(f.phone)     ?? "(WA) +62 896-5465-9685",
      email:     scalar(f.email)     ?? "dkm.hidayatullah@gmail.com",
      founded:   scalar(f.founded)   ?? "Tahun 2000",
      facebook:  scalar(f.facebook)  ?? "https://www.facebook.com/MasjidHidayatullah2016",
      instagram: scalar(f.instagram) ?? "https://www.instagram.com/dkm_hidayatullah/",
    });
  } catch (err) {
    console.error("mosque-info fetch error:", err);
    return NextResponse.json(null);
  }
}
