// Membuat content model mosqueInfo & jadwalJumat + 1 entry awal.
// Pakai: CMA_TOKEN=xxx CONTENTFUL_SPACE_ID=xxx node scripts/seed-models.mjs
const SPACE  = process.env.CONTENTFUL_SPACE_ID;
const TOKEN  = process.env.CMA_TOKEN;
const LOCALE = process.env.DEFAULT_LOCALE ?? "en-US";
if (!SPACE || !TOKEN) { console.error("Isi CONTENTFUL_SPACE_ID dan CMA_TOKEN"); process.exit(1); }

const BASE = `https://api.contentful.com/spaces/${SPACE}/environments/master`;
const H = { Authorization: TOKEN.trim(), "Content-Type": "application/vnd.contentful.management.v1+json" };
const call = async (method, path, body, extra = {}) => {
  const r = await fetch(BASE + path, { method, headers: { ...H, ...extra }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${JSON.stringify(j.message ?? j)}`);
  return j;
};

const txt = (id, name, localized = false) => ({ id, name, type: "Symbol", localized, required: false });

const MODELS = {
  mosqueInfo: {
    name: "Info Masjid", displayField: "name",
    fields: [
      txt("name", "Nama Masjid"), txt("location", "Lokasi Singkat"), txt("address", "Alamat Lengkap"),
      txt("phone", "Telepon / WA"), txt("email", "Email"), txt("founded", "Tahun Berdiri"),
      txt("facebook", "URL Facebook"), txt("instagram", "URL Instagram"),
    ],
  },
  jadwalJumat: {
    name: "Jadwal Jumat", displayField: "khatib",
    fields: [
      txt("khatib", "Nama Khatib", true), txt("catatan", "Catatan", true),
      { id: "aktif", name: "Aktif", type: "Boolean", localized: false, required: false },
    ],
  },
};

const ENTRIES = {
  mosqueInfo: {
    name: "Masjid Hidayatullah", location: "Jangnim, Busan, Korea Selatan",
    address: "328-16 Jangnim 1(il)-dong, Saha-gu, Busan, South Korea",
    phone: "(WA) +62 896-5465-9685", email: "dkm.hidayatullah@gmail.com", founded: "Tahun 2000",
    facebook: "https://www.facebook.com/MasjidHidayatullah2016", instagram: "https://www.instagram.com/dkm_hidayatullah/",
  },
  jadwalJumat: { khatib: "Akan diumumkan", catatan: "Jadwal dapat berubah sewaktu-waktu.", aktif: true },
};

for (const [id, def] of Object.entries(MODELS)) {
  const ct = await call("PUT", `/content_types/${id}`, def);
  await call("PUT", `/content_types/${id}/published`, null, { "X-Contentful-Version": String(ct.sys.version) });
  console.log("model OK:", id);

  const fields = Object.fromEntries(Object.entries(ENTRIES[id]).map(([k, v]) => [k, { [LOCALE]: v }]));
  const e = await call("POST", "/entries", { fields }, { "X-Contentful-Content-Type": id });
  await call("PUT", `/entries/${e.sys.id}/published`, null, { "X-Contentful-Version": String(e.sys.version) });
  console.log("entry OK:", id);
}
