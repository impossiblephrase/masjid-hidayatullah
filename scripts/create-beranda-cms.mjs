// Membuat model: berandaTeks (teks hero), ayatPilihan (ayat/hadits harian), rekeningDonasi (infaq/donasi).
// Idempotent. Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/create-beranda-cms.mjs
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
const HELP = "Khusus diisi dengan Hangul / terjemahan Korea (한국어). Tidak wajib. Jika dikosongkan, versi Korea menampilkan teks English.";

async function ensureModel(id, name, displayField, description, loc, plain, koreaOf) {
  const fields = [];
  for (const [fid, fname, type] of loc) fields.push({ id: fid, name: fname, type, localized: true, required: false });
  for (const [fid, fname, type] of koreaOf ?? loc) fields.push({ id: `${fid}Korea`, name: `${fname} (Korea / 한국어)`, type, localized: false, required: false });
  for (const f of plain) fields.push({ localized: false, required: false, ...f });
  let v = {};
  try { const cur = await call("GET", `/content_types/${id}`); v = { "X-Contentful-Version": String(cur.sys.version) }; } catch {}
  const ct = await call("PUT", `/content_types/${id}`, { name, displayField, description, fields }, v);
  await call("PUT", `/content_types/${id}/published`, null, { "X-Contentful-Version": String(ct.sys.version) });
  const ei = await call("GET", `/content_types/${id}/editor_interface`);
  const controls = ei.controls ?? [];
  for (const [fid] of koreaOf ?? loc) {
    const key = `${fid}Korea`;
    let c = controls.find((x) => x.fieldId === key);
    if (!c) { c = { fieldId: key }; controls.push(c); }
    c.settings = { helpText: HELP };
  }
  await call("PUT", `/content_types/${id}/editor_interface`, { controls }, { "X-Contentful-Version": String(ei.sys.version) });
  console.log("model OK:", id);
}
async function hasEntries(id) { return (await call("GET", `/entries?content_type=${id}&limit=1`)).total > 0; }
async function createEntry(ct, fields) {
  const e = await call("POST", "/entries", { fields }, { "X-Contentful-Content-Type": ct });
  await call("PUT", `/entries/${e.sys.id}/published`, null, { "X-Contentful-Version": String(e.sys.version) });
}

// 1) Teks hero
await ensureModel("berandaTeks", "Beranda · Teks Hero", "heroJudul1",
  "Teks bagian paling atas beranda. Cukup satu entry.",
  [["heroEyebrow", "Teks kecil di atas judul", "Symbol"], ["heroJudul1", "Judul baris 1", "Symbol"], ["heroJudul2", "Judul baris 2 (emas)", "Symbol"],
   ["heroDeskripsi", "Deskripsi", "Text"], ["tombol1", "Tombol 1 (menuju jadwal sholat)", "Symbol"], ["tombol2", "Tombol 2 (menuju kontak)", "Symbol"]], []);
if (!(await hasEntries("berandaTeks"))) {
  const V = {
    heroEyebrow: ["Masjid Hidayatullah · Jangnim, Busan. Korea Selatan", "Masjid Hidayatullah · Jangnim, Busan. South Korea", "부산 히다야툴라 이슬람센터 · 장림동, 부산."],
    heroJudul1: ["Masjid", "Masjid", "히다야툴라"], heroJudul2: ["Hidayatullah", "Hidayatullah", "이슬람센터"],
    heroDeskripsi: ["Pusat ibadah, pendidikan, dan kegiatan sosial masyarakat yang memberdayakan umat menuju kehidupan yang lebih baik.", "A center of worship, education, and social activities empowering the community toward a better life.", "더 나은 삶을 향해 공동체를 힘있게 하는 예배, 교육, 사회 활동의 중심지입니다."],
    tombol1: ["Jadwal Sholat", "Prayer Schedule", "예배 일정"], tombol2: ["Hubungi Kami", "Contact Us", "문의하기"],
  };
  const f = {};
  for (const [k, [id, en, ko]] of Object.entries(V)) { f[k] = { [EN]: en, [ID]: id }; f[`${k}Korea`] = { [EN]: ko }; }
  await createEntry("berandaTeks", f);
  console.log("entry OK: berandaTeks");
}

// 2) Ayat / hadits pilihan
await ensureModel("ayatPilihan", "Ayat / Hadits Pilihan", "arab",
  "Satu ayat/hadits tampil di beranda dan berganti otomatis tiap hari. Tambah sebanyak mungkin.",
  [["terjemah", "Terjemahan", "Text"], ["sumber", "Sumber", "Symbol"]],
  [{ id: "arab", name: "Teks Arab", type: "Text", required: true },
   { id: "aktif", name: "Tampilkan?", type: "Boolean" },
   { id: "urutan", name: "Urutan", type: "Integer" }]);
if (!(await hasEntries("ayatPilihan"))) {
  const S = [
    ["إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ", ["Sesungguhnya orang-orang mukmin itu bersaudara.", "The believers are but brothers.", "믿는 자들은 모두 형제이다."], ["QS. Al-Hujurat: 10", "Quran 49:10", "꾸란 49:10"]],
    ["فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", ["Maka sesungguhnya bersama kesulitan ada kemudahan.", "For indeed, with hardship comes ease.", "어려움과 함께 쉬움이 있나니."], ["QS. Al-Insyirah: 5", "Quran 94:5", "꾸란 94:5"]],
    ["خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ", ["Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia.", "The best of people are those most beneficial to others.", "사람 중 가장 좋은 사람은 사람들에게 가장 유익한 사람이다."], ["Hadits (HR. Ath-Thabrani)", "Hadith (Al-Tabarani)", "하디스 (알타바라니)"]],
  ];
  let n = 1;
  for (const [arab, t, s] of S) {
    await createEntry("ayatPilihan", {
      arab: { [EN]: arab }, aktif: { [EN]: true }, urutan: { [EN]: n++ },
      terjemah: { [EN]: t[1], [ID]: t[0] }, terjemahKorea: { [EN]: t[2] },
      sumber: { [EN]: s[1], [ID]: s[0] }, sumberKorea: { [EN]: s[2] },
    });
  }
  console.log("entry OK: ayatPilihan x3");
}

// 3) Rekening donasi — sengaja TANPA entry contoh (jangan ada nomor rekening palsu).
await ensureModel("rekeningDonasi", "Rekening Donasi / Infaq", "bank",
  "Jika ada entry aktif, bagian Infaq tampil di beranda lengkap dengan tombol salin. Jika kosong, yang tampil hanya ajakan bergabung.",
  [["catatan", "Catatan", "Text"]],
  [{ id: "bank", name: "Nama bank / dompet digital", type: "Symbol", required: true },
   { id: "nomorRekening", name: "Nomor rekening", type: "Symbol", required: true },
   { id: "atasNama", name: "Atas nama", type: "Symbol", required: true },
   { id: "qris", name: "Gambar QR (opsional)", type: "Link", linkType: "Asset" },
   { id: "aktif", name: "Tampilkan?", type: "Boolean" },
   { id: "urutan", name: "Urutan", type: "Integer" }]);
console.log("Selesai.");
