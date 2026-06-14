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
  // Jika field adalah string langsung (tidak ter-lokalisasi di Contentful)
  if (typeof field === "string") {
    return {
      id: field,
      en: field,
      ko: field,
    };
  }
  return field;
}

export async function GET() {
  if (!SPACE || !TOKEN) {
    return NextResponse.json([], { status: 200 });
  }

  try {
    // Mencoba mengambil data, perhatikan content_type mungkin berbeda (biasanya ID di Contentful lowercase)
    // Jika Anda menamai Content Type "pengumumanMasjid", ID-nya biasanya "pengumumanMasjid"
    const res = await fetch(
      `${BASE}/entries?content_type=pengumumanMasjid&access_token=${TOKEN}`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) {
      return NextResponse.json([], { status: 200 });
    }

    const data = await res.json();
    const entries = data.items || [];
    const assets = data.includes?.Asset || [];

    const normalized = entries
      .map((item: any) => {
        const fields = item.fields;
        let gambarUrl: string | undefined;

        // Mendukung field dengan huruf kapital sesuai input user (PascalCase)
        // Contentful API biasanya menggunakan ID field yang Anda tentukan
        const judul = fields.Judul || fields.judul;
        const isi = fields.Isi || fields.isi;
        const tanggal = fields.Tanggal || fields.tanggal;
        const kategori = fields.Kategori || fields.kategori;
        const aktif = fields.Aktif !== undefined ? fields.Aktif : fields.aktif;
        const pinned = fields.Pinned !== undefined ? fields.Pinned : fields.pinned;
        const gambar = fields.Gambar || fields.gambar;

        if (gambar?.sys?.id) {
          const asset = assets.find((a: any) => a.sys.id === gambar.sys.id);
          if (asset?.fields?.file?.url) {
            gambarUrl = `https:${asset.fields.file.url}`;
          }
        }

        return {
          id: item.sys.id,
          judul: unwrap(judul),
          isi: unwrap(isi),
          tanggal: tanggal || new Date().toISOString(),
          kategori: kategori ?? "umum",
          pinned: pinned ?? false,
          aktif: aktif ?? true,
          gambar: gambarUrl,
        };
      })
      .filter((item: any) => item.aktif !== false);

    // Sort manual jika Contentful order gagal karena perbedaan nama field
    normalized.sort((a: any, b: any) => {
      if (a.pinned !== b.pinned) return b.pinned ? 1 : -1;
      return new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime();
    });

    return NextResponse.json(normalized);
  } catch (error) {
    console.error("Error fetching pengumuman from Contentful:", error);
    return NextResponse.json([], { status: 200 });
  }
}