// Menambah kolom "Kalimat ajakan (di bawah ayat At-Taubah)" ke model berandaTeks + mengisi teks awalnya. Aman dijalankan ulang.
// Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/add-ajakan-field.mjs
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
const TEKS = { id: "Mari ramaikan masjid ini dengan sholat berjamaah, kajian, dan kebersamaan. Siapa pun boleh datang.", en: "Let us fill this mosque with congregational prayer, study circles, and togetherness. Everyone is welcome.", ko: "함께 예배하고 배우고 나누며 이 모스크를 가득 채워 가요. 누구나 오실 수 있습니다." };

const ct = await call("GET", "/content_types/berandaTeks");
const have = new Set(ct.fields.map((f) => f.id));
const fresh = [];
if (!have.has("ajakanMakmur")) fresh.push({ id: "ajakanMakmur", name: "Kalimat ajakan di bawah ayat At-Taubah (Indonesia / English)", type: "Text", localized: true, required: false });
if (!have.has("ajakanMakmurKorea")) fresh.push({ id: "ajakanMakmurKorea", name: "Kalimat ajakan (Korea / 한국어)", type: "Text", localized: false, required: false });
if (fresh.length) {
  const upd = await call("PUT", "/content_types/berandaTeks",
    { name: ct.name, description: ct.description, displayField: ct.displayField, fields: [...ct.fields, ...fresh] },
    { "X-Contentful-Version": String(ct.sys.version) });
  await call("PUT", "/content_types/berandaTeks/published", null, { "X-Contentful-Version": String(upd.sys.version) });
}
const ei = await call("GET", "/content_types/berandaTeks/editor_interface");
const controls = ei.controls ?? [];
const help = {
  ajakanMakmur: "Kalimat ajakan di kartu ayat At-Taubah (bagian bawah beranda). Kalau dikosongkan, dipakai kalimat bawaan.",
  ajakanMakmurKorea: "Khusus Hangul / terjemahan Korea (한국어). Tidak wajib. Jika dikosongkan, versi Korea menampilkan teks English.",
};
for (const [fid, text] of Object.entries(help)) {
  let c = controls.find((x) => x.fieldId === fid);
  if (!c) { c = { fieldId: fid }; controls.push(c); }
  c.settings = { ...(c.settings ?? {}), helpText: text };
}
await call("PUT", "/content_types/berandaTeks/editor_interface", { controls }, { "X-Contentful-Version": String(ei.sys.version) });

// Isi teks awal pada entry yang ada (hanya jika masih kosong)
const list = await call("GET", "/entries?content_type=berandaTeks&limit=1");
const e = list.items?.[0];
if (e && !e.fields.ajakanMakmur) {
  e.fields.ajakanMakmur = { [EN]: TEKS.en, [ID]: TEKS.id };
  e.fields.ajakanMakmurKorea = { [EN]: TEKS.ko };
  const u = await call("PUT", `/entries/${e.sys.id}`, { fields: e.fields }, { "X-Contentful-Version": String(e.sys.version) });
  await call("PUT", `/entries/${e.sys.id}/published`, null, { "X-Contentful-Version": String(u.sys.version) });
  console.log("teks awal diisi");
}
console.log("OK: kolom ajakan siap, field baru:", fresh.length);
