// Mengganti tombol 2 di hero dari "Hubungi Kami" menjadi "Kenali Kami" (menuju Tentang Kami). Aman dijalankan ulang.
// Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/set-hero-button2.mjs
const SPACE = process.env.CONTENTFUL_SPACE_ID;
const TOKEN = process.env.CMA_TOKEN;
const EN = process.env.DEFAULT_LOCALE ?? "en-US";
const ID = process.env.ID_LOCALE ?? "id";
if (!SPACE || !TOKEN) { console.error("Isi CONTENTFUL_SPACE_ID dan CMA_TOKEN"); process.exit(1); }
const BASE = `https://api.contentful.com/spaces/${SPACE}/environments/master`;
const H = { Authorization: `Bearer ${TOKEN.trim()}`, "Content-Type": "application/vnd.contentful.management.v1+json" };
const call = async (m, p, b, x = {}) => {
  const r = await fetch(BASE + p, { method: m, headers: { ...H, ...x }, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${m} ${p} -> ${r.status} ${JSON.stringify(j.details ?? j.message ?? j)}`);
  return j;
};
const list = await call("GET", "/entries?content_type=berandaTeks&limit=1");
const e = list.items?.[0];
if (!e) { console.log("Belum ada entry berandaTeks"); process.exit(0); }
e.fields.tombol2 = { [EN]: "Get to Know Us", [ID]: "Kenali Kami" };
e.fields.tombol2Korea = { [EN]: "알아보기" };
if (e.fields.tombol2Tujuan !== undefined || true) e.fields.tombol2Tujuan = { [EN]: "Beranda · Tentang Kami" };
const u = await call("PUT", `/entries/${e.sys.id}`, { fields: e.fields }, { "X-Contentful-Version": String(e.sys.version) });
await call("PUT", `/entries/${e.sys.id}/published`, null, { "X-Contentful-Version": String(u.sys.version) });
console.log("OK: tombol 2 hero = Kenali Kami → Tentang Kami");
