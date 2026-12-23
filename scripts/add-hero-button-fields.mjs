// Menambah pengaturan tombol hero (tampil/sembunyi + tujuan) ke model berandaTeks. Aman dijalankan ulang.
// Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/add-hero-button-fields.mjs
const SPACE = process.env.CONTENTFUL_SPACE_ID;
const TOKEN = process.env.CMA_TOKEN;
if (!SPACE || !TOKEN) { console.error("Isi CONTENTFUL_SPACE_ID dan CMA_TOKEN"); process.exit(1); }
const BASE = `https://api.contentful.com/spaces/${SPACE}/environments/master`;
const H = { Authorization: `Bearer ${TOKEN.trim()}`, "Content-Type": "application/vnd.contentful.management.v1+json" };
const call = async (m, p, b, x = {}) => {
  const r = await fetch(BASE + p, { method: m, headers: { ...H, ...x }, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${m} ${p} -> ${r.status} ${JSON.stringify(j.details ?? j.message ?? j)}`);
  return j;
};
const TUJUAN = ["Beranda · Tentang Kami", "Beranda · Pengumuman", "Beranda · Program", "Beranda · Jadwal Sholat", "Beranda · Koperasi", "Beranda · Galeri", "Beranda · Infaq", "Beranda · Kontak", "Halaman · Program", "Halaman · Pengumuman", "Halaman · Koperasi", "Halaman · Galeri"];

const ct = await call("GET", "/content_types/berandaTeks");
const add = [];
const help = {};
for (const n of [1, 2]) {
  add.push(
    { id: `tombol${n}Tampil`, name: `Tombol ${n}: tampilkan?`, type: "Boolean", localized: false, required: false },
    { id: `tombol${n}Tujuan`, name: `Tombol ${n}: tujuan`, type: "Symbol", localized: false, required: false, validations: [{ in: TUJUAN }] },
    { id: `tombol${n}Halaman`, name: `Tombol ${n}: halaman kustom`, type: "Link", linkType: "Entry", localized: false, required: false, validations: [{ linkContentType: ["halamanKustom"] }] },
    { id: `tombol${n}TautanLuar`, name: `Tombol ${n}: tautan luar`, type: "Symbol", localized: false, required: false },
  );
  help[`tombol${n}Tampil`] = "Matikan untuk menyembunyikan tombol ini. Kalau belum diatur, tombol tampil.";
  help[`tombol${n}Tujuan`] = "Pilih section/halaman bawaan. Diabaikan jika 'halaman kustom' atau 'tautan luar' diisi.";
  help[`tombol${n}Halaman`] = "Opsional: arahkan ke halaman buatanmu sendiri (model Halaman Kustom). Prioritas di atas 'tujuan'.";
  help[`tombol${n}TautanLuar`] = "Opsional: tautan penuh, mis. https://wa.me/... Prioritas tertinggi.";
}
const have = new Set(ct.fields.map((f) => f.id));
const fresh = add.filter((f) => !have.has(f.id));
if (fresh.length) {
  const upd = await call("PUT", "/content_types/berandaTeks",
    { name: ct.name, description: ct.description, displayField: ct.displayField, fields: [...ct.fields, ...fresh] },
    { "X-Contentful-Version": String(ct.sys.version) });
  await call("PUT", "/content_types/berandaTeks/published", null, { "X-Contentful-Version": String(upd.sys.version) });
}
const ei = await call("GET", "/content_types/berandaTeks/editor_interface");
const controls = ei.controls ?? [];
for (const [fid, text] of Object.entries(help)) {
  let c = controls.find((x) => x.fieldId === fid);
  if (!c) { c = { fieldId: fid }; controls.push(c); }
  c.settings = { ...(c.settings ?? {}), helpText: text };
  if (fid.endsWith("Tujuan")) { c.widgetNamespace = "builtin"; c.widgetId = "dropdown"; }
}
await call("PUT", "/content_types/berandaTeks/editor_interface", { controls }, { "X-Contentful-Version": String(ei.sys.version) });
console.log("OK: field tombol ditambahkan:", fresh.length);
