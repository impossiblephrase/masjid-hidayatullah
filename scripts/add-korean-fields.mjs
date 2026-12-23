// Menambah field "<nama>Korea" (teks biasa, tidak wajib, tidak dilokalisasi) ke model yang sudah ada,
// lengkap dengan teks bantuan di editor Contentful. Aman dijalankan ulang (field yang sudah ada dilewati).
// Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/add-korean-fields.mjs
const SPACE = process.env.CONTENTFUL_SPACE_ID;
const TOKEN = process.env.CMA_TOKEN;
if (!SPACE || !TOKEN) { console.error("Isi CONTENTFUL_SPACE_ID dan CMA_TOKEN"); process.exit(1); }

const BASE = `https://api.contentful.com/spaces/${SPACE}/environments/master`;
const H = { Authorization: `Bearer ${TOKEN.trim()}`, "Content-Type": "application/vnd.contentful.management.v1+json" };
const call = async (method, path, body, extra = {}) => {
  const r = await fetch(BASE + path, { method, headers: { ...H, ...extra }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(`${method} ${path} -> ${r.status} ${JSON.stringify(j.message ?? j)}`); e.status = r.status; throw e; }
  return j;
};

// model -> field sumber (dicocokkan tanpa membedakan huruf besar/kecil)
const MODELS = {
  pengumumanMasjid: ["judul", "isi"],
  pengumuman:        ["judul", "isi"],
  koperasi_product:  ["nama", "deskripsi"],
  programMasjid:     ["title", "description", "schedule"],
  jadwalJumat:       ["khatib", "catatan"],
};

const HELP = "Khusus diisi dengan Hangul / terjemahan Korea (한국어). Tidak wajib. Jika dikosongkan, versi Korea menampilkan teks English.";
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

for (const [modelId, sources] of Object.entries(MODELS)) {
  try {
    const ct = await call("GET", `/content_types/${modelId}`);
    const fields = [...ct.fields];
    const added = [];

    for (const src of sources) {
      const base = fields.find((f) => f.id.toLowerCase() === src);
      if (!base) { console.log(`  - ${modelId}: field "${src}" tidak ditemukan, dilewati`); continue; }
      const newId = `${lowerFirst(base.id)}Korea`;
      if (fields.some((f) => f.id === newId)) { console.log(`  - ${modelId}.${newId} sudah ada`); continue; }
      fields.push({ id: newId, name: `${base.name} (Korea / 한국어)`, type: base.type === "Text" ? "Text" : "Symbol", localized: false, required: false });
      added.push(newId);
    }
    if (!added.length) { console.log(`${modelId}: tidak ada perubahan`); continue; }

    const upd = await call("PUT", `/content_types/${modelId}`,
      { name: ct.name, description: ct.description, displayField: ct.displayField, fields },
      { "X-Contentful-Version": String(ct.sys.version) });
    await call("PUT", `/content_types/${modelId}/published`, null, { "X-Contentful-Version": String(upd.sys.version) });

    // teks bantuan di editor
    const ei = await call("GET", `/content_types/${modelId}/editor_interface`);
    const controls = ei.controls ?? [];
    for (const id of added) {
      let c = controls.find((x) => x.fieldId === id);
      if (!c) { c = { fieldId: id }; controls.push(c); }
      c.settings = { ...(c.settings ?? {}), helpText: HELP };
    }
    await call("PUT", `/content_types/${modelId}/editor_interface`, { controls }, { "X-Contentful-Version": String(ei.sys.version) });
    console.log(`${modelId}: OK +`, added.join(", "));
  } catch (e) {
    console.log(`${modelId}: GAGAL - ${e.message}`);
  }
}
