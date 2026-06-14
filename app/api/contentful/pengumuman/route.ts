import { NextResponse } from "next/server";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

function unwrap(field: any): any {
  // Contentful localized field: key bisa "en-US" atau "id"
  if (field?.["en-US"] !== undefined || field?.["id"] !== undefined) {
    return {
      id:  field["id"]    ?? field["en-US"] ?? "",
      en:  field["en-US"] ?? field["id"]    ?? "",
      ko:  field["ko"]    ?? field["en-US"] ?? "",
    };
  }
  // Sudah dinormalisasi atau plain string
  return field;
}

export async function GET() {
  if (!SPACE || !TOKEN) {
    return NextResponse.json([], { status: 200 });
  }

  try {
    const res = await fetch(
      `${BASE}/entries?content_type=pengumumanMasjid&order=-fields.pinned,-fields.tanggal&access_token=${TOKEN}`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) {
      return NextResponse.json([], { status: 200 });
    }

    const data = await res.json();
    const entries = data.items || [];
    const assets = data.includes?.Asset || [];

    const normalized = entries
      .filter((item: any) => item.fields.aktif !== false)
      .map((item: any) => {
        const fields = item.fields;
        let gambarUrl: string | undefined;

        if (fields.gambar?.sys?.id) {
          const asset = assets.find((a: any) => a.sys.id === fields.gambar.sys.id);
          if (asset?.fields?.file?.url) {
            gambarUrl = `https:${asset.fields.file.url}`;
          }
        }

        return {
          id: item.sys.id,
          judul: unwrap(fields.judul),
          isi: unwrap(fields.isi),
          tanggal: fields.tanggal,
          kategori: fields.kategori ?? "umum",
          pinned: fields.pinned ?? false,
          aktif: fields.aktif ?? true,
          gambar: gambarUrl,
        };
      });

    return NextResponse.json(normalized);
  } catch (error) {
    console.error("Error fetching pengumuman from Contentful:", error);
    return NextResponse.json([], { status: 200 });
  }
}