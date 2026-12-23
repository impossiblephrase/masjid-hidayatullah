// Menambah field heroImage (Media) ke model mosqueInfo. Aman dijalankan ulang.
// Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/add-hero-image-field.mjs
const SPACE = process.env.CONTENTFUL_SPACE_ID;
const TOKEN = process.env.CMA_TOKEN;
if (!SPACE || !TOKEN) { console.error("Isi CONTENTFUL_SPACE_ID dan CMA_TOKEN"); process.exit(1); }
const BASE = `https://api.contentful.com/spaces/${SPACE}/environments/master`;
const H = { Authorization: `Bearer ${TOKEN.trim()}`, "Content-Type": "application/vnd.contentful.management.v1+json" };
const call = async (m, p, b, x = {}) => {
  const r = await fetch(BASE + p, { method: m, headers: { ...H, ...x }, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${m} ${p} -> ${r.status} ${JSON.stringify(j.message ?? j)}`);
  return j;
};
const ct = await call("GET", "/content_types/mosqueInfo");
if (ct.fields.some((f) => f.id === "heroImage")) { console.log("heroImage sudah ada"); process.exit(0); }
const fields = [...ct.fields, {
  id: "heroImage", name: "Foto Hero (beranda)", type: "Link", linkType: "Asset",
  localized: false, required: false,
  validations: [{ linkMimetypeGroup: ["image"] }],
}];
const upd = await call("PUT", "/content_types/mosqueInfo",
  { name: ct.name, description: ct.description, displayField: ct.displayField, fields },
  { "X-Contentful-Version": String(ct.sys.version) });
await call("PUT", "/content_types/mosqueInfo/published", null, { "X-Contentful-Version": String(upd.sys.version) });
const ei = await call("GET", "/content_types/mosqueInfo/editor_interface");
const controls = ei.controls ?? [];
let c = controls.find((x) => x.fieldId === "heroImage");
if (!c) { c = { fieldId: "heroImage" }; controls.push(c); }
c.settings = { helpText: "Foto latar di bagian paling atas beranda. Disarankan landscape, minimal 1920 px lebar. Jika kosong, dipakai foto bawaan." };
await call("PUT", "/content_types/mosqueInfo/editor_interface", { controls }, { "X-Contentful-Version": String(ei.sys.version) });
console.log("heroImage ditambahkan ke mosqueInfo");
