// Membuat model kartuKoperasi, halamanKustom, infoKoperasi + isi awalnya. Aman dijalankan ulang
// (model yang sudah ada dilewati; entry awal hanya dibuat saat model baru dibuat).
// Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/create-koperasi-cms.mjs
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
  if (!r.ok) { const e = new Error(`${m} ${p} -> ${r.status} ${JSON.stringify(j.message ?? j)}`); e.status = r.status; throw e; }
  return j;
};

const KO_HELP = "Khusus diisi dengan Hangul / terjemahan Korea (한국어). Tidak wajib. Jika dikosongkan, versi Korea menampilkan teks English.";
const F = (id, name, type, o = {}) => ({ id, name, type, localized: false, required: false, ...o });
const koOf = (f) => F(`${f.id}Korea`, `${f.name} (Korea / 한국어)`, f.type);

async function ensureModel(id, def, helpTexts, widgets, seed) {
  try { await call("GET", `/content_types/${id}`); console.log(`${id}: sudah ada, dilewati`); return; }
  catch (e) { if (e.status !== 404) throw e; }
  const ct = await call("PUT", `/content_types/${id}`, def);
  await call("PUT", `/content_types/${id}/published`, null, { "X-Contentful-Version": String(ct.sys.version) });
  const ei = await call("GET", `/content_types/${id}/editor_interface`);
  const controls = ei.controls ?? [];
  const ctl = (fid) => { let c = controls.find((x) => x.fieldId === fid); if (!c) { c = { fieldId: fid }; controls.push(c); } return c; };
  for (const [fid, text] of Object.entries(helpTexts)) ctl(fid).settings = { ...(ctl(fid).settings ?? {}), helpText: text };
  for (const [fid, w] of Object.entries(widgets)) ctl(fid).widgetId = w;
  for (const f of def.fields.filter((x) => x.id.endsWith("Korea"))) ctl(f.id).settings = { ...(ctl(f.id).settings ?? {}), helpText: KO_HELP };
  await call("PUT", `/content_types/${id}/editor_interface`, { controls }, { "X-Contentful-Version": String(ei.sys.version) });
  console.log(`${id}: model OK`);
  for (const fields of seed) {
    const e = await call("POST", "/entries", { fields }, { "X-Contentful-Content-Type": id });
    await call("PUT", `/entries/${e.sys.id}/published`, null, { "X-Contentful-Version": String(e.sys.version) });
  }
  if (seed.length) console.log(`${id}: ${seed.length} entry awal OK`);
}

// ── 2. Kartu Koperasi ────────────────────────────────────────
const kk = [
  F("judul", "Judul kartu", "Symbol", { localized: true }),
  F("deskripsi", "Deskripsi singkat", "Text", { localized: true }),
  F("emoji", "Emoji / ikon", "Symbol"),
  F("urutan", "Urutan tampil (angka kecil = lebih awal)", "Integer"),
  F("aktif", "Tampilkan di website", "Boolean"),
  F("halaman", "Buka halaman kustom (opsional)", "Link", { linkType: "Entry" }),
  F("tautanLuar", "Atau tautan luar (opsional)", "Symbol", { validations: [{ regexp: { pattern: "^https?://" }, message: "Harus diawali http:// atau https://" }] }),
];
kk.push(koOf(kk[0]), koOf(kk[1]));
const cards = [
  ["🛒", { id: "Kebutuhan Pokok", en: "Basic Necessities", ko: "기본 필수품" }, { id: "Beras, minyak, gula, dan sembako lainnya", en: "Rice, oil, sugar, and other staples", ko: "쌀, 기름, 설탕 등 생필품" }],
  ["👔", { id: "Pakaian Muslim", en: "Muslim Clothing", ko: "무슬림 의류" }, { id: "Baju koko, gamis, mukena, sarung, dan peci", en: "Koko shirts, gamis, mukena, sarung, and kopiah", ko: "코코 셔츠, 가미스, 무케나, 사룽, 코피아" }],
  ["📿", { id: "Perlengkapan Ibadah", en: "Worship Supplies", ko: "예배 용품" }, { id: "Sajadah, tasbih, Al-Qur'an, dan buku-buku islami", en: "Prayer rugs, tasbih, Quran, and Islamic books", ko: "기도 매트, 타스비흐, 꾸란, 이슬람 도서" }],
  ["🍱", { id: "Makanan & Minuman", en: "Food & Beverages", ko: "식음료" }, { id: "Snack halal, minuman, dan produk makanan olahan", en: "Halal snacks, beverages, and processed food", ko: "할랄 스낵, 음료, 가공 식품" }],
  ["💰", { id: "Simpan Pinjam", en: "Savings & Loans", ko: "저축 및 대출" }, { id: "Layanan simpan pinjam tanpa riba untuk anggota koperasi", en: "Interest-free savings and loan services for cooperative members", ko: "협동조합 회원을 위한 무이자 저축 및 대출 서비스" }],
  ["📱", { id: "Pembayaran Online", en: "Online Payments", ko: "온라인 결제" }, { id: "Bayar listrik, BPJS, pulsa, dan tagihan lainnya", en: "Pay electricity, BPJS, mobile credit, and other bills", ko: "전기요금, BPJS, 통신요금 등 결제 서비스" }],
];
const cardSeed = cards.map(([emoji, j, d], i) => ({
  judul: { [EN]: j.en, [ID]: j.id }, judulKorea: { [EN]: j.ko },
  deskripsi: { [EN]: d.en, [ID]: d.id }, deskripsiKorea: { [EN]: d.ko },
  emoji: { [EN]: emoji }, urutan: { [EN]: i + 1 }, aktif: { [EN]: true },
}));
await ensureModel("kartuKoperasi", { name: "Kartu Koperasi", displayField: "judul", fields: kk }, {
  aktif: "Hapus centang untuk menyembunyikan kartu ini dari website tanpa menghapusnya.",
  urutan: "Kartu ditampilkan dari angka terkecil ke terbesar.",
  halaman: "Pilih entry dari model Halaman Kustom. Jika dipilih, kartu membuka halaman itu. Kosongkan untuk membuka halaman Koperasi.",
  tautanLuar: "Dipakai hanya jika tidak memilih halaman kustom.",
}, { aktif: "boolean" }, cardSeed);

// ── 2b. Bagian Halaman (blok penyusun halaman) ───────────────
const bh = [
  F("tipe", "Jenis bagian", "Symbol", { required: true, validations: [{ in: ["teks", "kartu", "gambar", "ajakan"] }] }),
  F("judul", "Judul bagian", "Symbol", { localized: true }),
  F("isi", "Isi / keterangan (Markdown)", "Text", { localized: true }),
  F("gambar", "Gambar", "Link", { linkType: "Asset", validations: [{ linkMimetypeGroup: ["image"] }] }),
  F("kartu", "Kartu (untuk jenis kartu)", "Array", { items: { type: "Link", linkType: "Entry", validations: [{ linkContentType: ["kartuKoperasi"] }] } }),
  F("tombolLabel", "Teks tombol (untuk jenis ajakan)", "Symbol", { localized: true }),
  F("tombolTautan", "Tautan tombol", "Symbol", { validations: [{ regexp: { pattern: "^(https?://|/)" }, message: "Awali dengan http(s):// atau / (contoh: /p/zakat)" }] }),
  F("gaya", "Warna latar", "Symbol", { validations: [{ in: ["terang", "abu", "hijau"] }] }),
];
bh.push(koOf(bh[1]), koOf(bh[2]), koOf(bh[5]));
await ensureModel("bagianHalaman", { name: "Bagian Halaman", displayField: "judul", fields: bh }, {
  tipe: "teks = judul + isi | kartu = kumpulan kartu | gambar = gambar lebar + keterangan | ajakan = kotak ajakan dengan tombol.",
  gaya: "terang (putih), abu (abu muda), atau hijau. Kosong = terang.",
}, { tipe: "dropdown", gaya: "dropdown", isi: "markdown", isiKorea: "markdown" }, []);

// ── 3. Halaman Kustom ────────────────────────────────────────
const hk = [
  F("slug", "Slug (alamat halaman)", "Symbol", { required: true, validations: [{ unique: true }, { regexp: { pattern: "^[a-z0-9-]+$" }, message: "Hanya huruf kecil, angka, dan tanda minus. Contoh: tentang-zakat" }] }),
  F("judul", "Judul", "Symbol", { localized: true }),
  F("ringkasan", "Ringkasan (di bawah judul)", "Text", { localized: true }),
  F("konten", "Isi halaman (Markdown)", "Text", { localized: true }),
  F("gambar", "Gambar sampul", "Link", { linkType: "Asset", validations: [{ linkMimetypeGroup: ["image"] }] }),
  F("bagian", "Bagian halaman (urutan = urutan tampil)", "Array", { items: { type: "Link", linkType: "Entry", validations: [{ linkContentType: ["bagianHalaman"] }] } }),
  F("aktif", "Aktif", "Boolean"),
];
hk.push(koOf(hk[1]), koOf(hk[2]), koOf(hk[3]));
await ensureModel("halamanKustom", { name: "Halaman Kustom", displayField: "judul", fields: hk }, {
  slug: "Alamat halaman: web.com/p/<slug>. Huruf kecil, angka, dan tanda minus saja. Jangan diubah setelah dipakai kartu.",
  konten: "Teks pembuka (opsional), Markdown. Untuk halaman bertingkat, pakai Bagian halaman di bawah.",
  bagian: "Tambahkan bagian (teks, kartu, gambar, ajakan) lalu atur urutannya dengan drag. Bagian baru dibuat di model Bagian Halaman.",
  aktif: "Hapus centang untuk menyembunyikan halaman tanpa menghapusnya.",
}, { konten: "markdown", kontenKorea: "markdown", aktif: "boolean" }, []);

// ── 4. Info Koperasi (satu entry) ────────────────────────────
const ik = [
  F("deskripsi", "Deskripsi section", "Text", { localized: true }),
  F("manfaat", "Manfaat bergabung (satu per baris)", "Text", { localized: true }),
  F("jamBuka1", "Jam operasional baris 1", "Symbol", { localized: true }),
  F("jamBuka2", "Jam operasional baris 2", "Symbol", { localized: true }),
  F("ctaDeskripsi", "Teks kotak ajakan bergabung", "Text", { localized: true }),
];
for (const f of [...ik]) ik.push(koOf(f));
const B = [
  { id: "Dividen tahunan dari keuntungan koperasi", en: "Annual dividends from cooperative profits", ko: "협동조합 이익으로부터 연간 배당" },
  { id: "Layanan simpan pinjam tanpa riba", en: "Interest-free savings and loan services", ko: "무이자 저축 및 대출 서비스" },
  { id: "Diskon pembelian produk di toko masjid", en: "Purchase discounts at the mosque store", ko: "모스크 상점에서 구매 할인" },
  { id: "Ikut berpartisipasi dalam RAT (Rapat Anggota)", en: "Participate in the Annual Members Meeting (RAT)", ko: "연간 회원 회의(RAT) 참여" },
  { id: "Mendukung operasional dan program masjid", en: "Support mosque operations and programs", ko: "모스크 운영 및 프로그램 지원" },
];
const join = (k) => B.map((b) => b[k]).join("\n");
const infoSeed = [{
  deskripsi: { [EN]: "Masjid Hidayatullah operates a store and cooperative to support the community's economy and mosque operations.", [ID]: "Masjid Hidayatullah mengelola toko dan koperasi untuk mendukung perekonomian umat dan operasional masjid." },
  deskripsiKorea: { [EN]: "모스크 히다야툴라는 지역사회 경제와 모스크 운영을 지원하기 위해 상점과 협동조합을 운영합니다." },
  manfaat: { [EN]: join("en"), [ID]: join("id") }, manfaatKorea: { [EN]: join("ko") },
  jamBuka1: { [EN]: "Mon – Sat: 08:00 – 21:00", [ID]: "Senin – Sabtu: 08.00 – 21.00" }, jamBuka1Korea: { [EN]: "월~토: 오전 8시 – 오후 9시" },
  jamBuka2: { [EN]: "Sun / Holidays: 08:00 – 12:00", [ID]: "Minggu / Hari Raya: 08.00 – 12.00" }, jamBuka2Korea: { [EN]: "일요일 / 공휴일: 오전 8시 – 낮 12시" },
  ctaDeskripsi: { [EN]: "Register as a member of the Masjid Hidayatullah cooperative.", [ID]: "Daftarkan diri Anda sebagai anggota koperasi Masjid Hidayatullah." },
  ctaDeskripsiKorea: { [EN]: "히다야툴라 이슬람센터 협동조합의 회원으로 등록하세요." },
}];
await ensureModel("infoKoperasi", { name: "Info Koperasi", displayField: "deskripsi", fields: ik }, {
  manfaat: "Tulis satu manfaat per baris. Setiap baris tampil sebagai satu poin bercentang.",
}, {}, infoSeed);
console.log("Selesai.");
