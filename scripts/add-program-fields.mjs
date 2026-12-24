// Menambah kolom yang bisa diedit: catatan di popup program (programMasjid) dan teks penutup halaman Program (berandaTeks).
// Aman dijalankan ulang. Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/add-program-fields.mjs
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
const KOREA_HELP = "Khusus Hangul / terjemahan Korea (한국어). Tidak wajib. Jika dikosongkan, versi Korea menampilkan teks English.";

async function addFields(ctId, defs) {
  const ct = await call("GET", `/content_types/${ctId}`);
  const have = new Set(ct.fields.map((f) => f.id));
  const fresh = [];
  const help = {};
  for (const d of defs) {
    if (!have.has(d.id)) fresh.push({ id: d.id, name: d.name, type: d.type, localized: true, required: false });
    if (!have.has(`${d.id}Korea`)) fresh.push({ id: `${d.id}Korea`, name: `${d.name} (Korea / 한국어)`, type: d.type, localized: false, required: false });
    help[d.id] = d.help; help[`${d.id}Korea`] = KOREA_HELP;
  }
  if (fresh.length) {
    const upd = await call("PUT", `/content_types/${ctId}`,
      { name: ct.name, description: ct.description, displayField: ct.displayField, fields: [...ct.fields, ...fresh] },
      { "X-Contentful-Version": String(ct.sys.version) });
    await call("PUT", `/content_types/${ctId}/published`, null, { "X-Contentful-Version": String(upd.sys.version) });
  }
  const ei = await call("GET", `/content_types/${ctId}/editor_interface`);
  const controls = ei.controls ?? [];
  for (const [fid, text] of Object.entries(help)) {
    let c = controls.find((x) => x.fieldId === fid);
    if (!c) { c = { fieldId: fid }; controls.push(c); }
    c.settings = { ...(c.settings ?? {}), helpText: text };
  }
  await call("PUT", `/content_types/${ctId}/editor_interface`, { controls }, { "X-Contentful-Version": String(ei.sys.version) });
  console.log("OK:", ctId, "field baru:", fresh.length);
}

await addFields("programMasjid", [
  { id: "catatan", name: "Catatan di popup (opsional)", type: "Text", help: "Teks di bagian bawah popup program ini, mis. jam buka atau cara bergabung. Kosong = kalimat bawaan 'Terbuka untuk seluruh jamaah...'." },
]);
await addFields("berandaTeks", [
  { id: "programPenutupJudul", name: "Halaman Program: judul penutup", type: "Symbol", help: "Judul di bagian paling bawah halaman Program. Kosong = teks bawaan." },
  { id: "programPenutupIsi", name: "Halaman Program: kalimat penutup", type: "Text", help: "Kalimat di bawah judul penutup halaman Program. Kosong = teks bawaan." },
]);

const list = await call("GET", "/entries?content_type=berandaTeks&limit=1");
const e = list.items?.[0];
if (e && !e.fields.programPenutupJudul) {
  e.fields.programPenutupJudul = { [EN]: "All Activities Are Open to the Congregation", [ID]: "Semua Kegiatan Terbuka untuk Jamaah" };
  e.fields.programPenutupJudulKorea = { [EN]: "모든 활동은 신도에게 열려 있습니다" };
  e.fields.programPenutupIsi = { [EN]: "No registration needed. Just come to Masjid Hidayatullah in Jangnim, Busan, and join us.", [ID]: "Tidak perlu mendaftar. Datang saja ke Masjid Hidayatullah, Jangnim, Busan, dan ikut bersama kami." };
  e.fields.programPenutupIsiKorea = { [EN]: "등록 없이 부산 장림동 히다야툴라 모스크로 편하게 오셔서 함께하세요." };
  const u = await call("PUT", `/entries/${e.sys.id}`, { fields: e.fields }, { "X-Contentful-Version": String(e.sys.version) });
  await call("PUT", `/entries/${e.sys.id}/published`, null, { "X-Contentful-Version": String(u.sys.version) });
  console.log("teks penutup awal diisi");
}
