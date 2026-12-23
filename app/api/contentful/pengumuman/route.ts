import { NextResponse } from "next/server";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const BASE = `https://cdn.contentful.com/spaces/${SPACE}/environments/master`;

/**
 * Fungsi unwrap untuk menangani data terlokalisasi dari Contentful (locale=*)
 * Contentful akan mengirimkan objek seperti: { "id": "Halo", "en-US": "Hello", "ko": "Annyeong" }
 */
function unwrap(field: any): any {
  if (!field) return { id: "", en: "", ko: "" };

  // Jika field adalah objek dengan key locale (hasil dari locale=*)
  return {
    id: field["id"]    ?? field["en-US"] ?? "",
    en: field["en-US"] ?? field["id"]    ?? "",
    ko: field["ko"]    ?? field["en-US"] ?? "",
  };
}

// Khusus untuk long text / desc yang hanya punya 2 locale (id + en-US)
// Markdown string, bukan di-truncate atau dimodifikasi
function unwrapLongText(field: any): any {
  if (!field) return { id: "", en: "" };

  // Jika sudah berupa string biasa (bukan terlokalisasi)
  if (typeof field === "string") return { id: field, en: field };

  return {
    id: field["id"]    ?? field["en-US"] ?? "",
    en: field["en-US"] ?? field["id"]    ?? "",
  };
}


// Field "<nama>Korea" (teks biasa, tidak dilokalisasi). Dengan locale=* nilainya { "en-US": "..." }.
function pickKorea(field: any): string {
  if (!field) return "";
  if (typeof field === "string") return field;
  const v = Object.values(field)[0];
  return typeof v === "string" ? v : "";
}
function withKorea(loc: any, korea: any) {
  const ko = pickKorea(korea);
  return { ...(loc ?? {}), ko: ko || loc?.ko || loc?.en || "" };
}

export async function GET() {
  if (!SPACE || !TOKEN) {
    return NextResponse.json([], { status: 200 });
  }

  try {
    // PENTING: Tambahkan &locale=* agar Contentful mengirimkan semua bahasa sekaligus
    const res = await fetch(
      `${BASE}/entries?content_type=pengumumanMasjid&locale=*&access_token=${TOKEN}`,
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

        // Ambil data berdasarkan ID field (mendukung PascalCase sesuai input user)
        const judul = fields.Judul || fields.judul;
        const isi = fields.Isi || fields.isi;
        const tanggal = fields.Tanggal || fields.tanggal;
        const kategori = fields.Kategori || fields.kategori;
        const aktif = fields.Aktif !== undefined ? fields.Aktif : fields.aktif;
        const pinned = fields.Pinned !== undefined ? fields.Pinned : fields.pinned;
        const gambar = fields.Gambar || fields.gambar;

        // Ambil gambar (Asset di Contentful biasanya tidak terlokalisasi di level entry jika hanya 1 file)
        // Namun jika locale=* digunakan, sys.id mungkin ada di dalam key locale pertama (misal: gambar['id'].sys.id)
        let assetId: string | undefined;
        if (gambar) {
          // Cari sys.id di dalam salah satu locale yang tersedia
          const firstLocale = Object.keys(gambar)[0];
          assetId = gambar[firstLocale]?.sys?.id;
        }

        if (assetId) {
          const asset = assets.find((a: any) => a.sys.id === assetId);
          if (asset?.fields?.file) {
            // Asset fields juga akan terlokalisasi karena locale=*
            const fileLocale = Object.keys(asset.fields.file)[0];
            const url = asset.fields.file[fileLocale]?.url;
            if (url) {
              gambarUrl = `https:${url}`;
            }
          }
        }

        // Ambil nilai scalar (bukan objek bahasa) untuk tanggal, kategori, dll
        const getScalar = (val: any) => {
          if (!val) return undefined;
          if (typeof val !== 'object') return val;
          const firstLocale = Object.keys(val)[0];
          return val[firstLocale];
        };

        return {
          id: item.sys.id,
          judul: withKorea(unwrap(judul), fields.judulKorea ?? fields.JudulKorea),
          isi: withKorea(unwrap(isi), fields.isiKorea ?? fields.IsiKorea),
          tanggal: getScalar(tanggal) || new Date().toISOString(),
          kategori: getScalar(kategori) ?? "umum",
          pinned: getScalar(pinned) ?? false,
          aktif: getScalar(aktif) ?? true,
          gambar: gambarUrl,
        };
      })
      .filter((item: any) => item.aktif !== false);

    // Sort manual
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