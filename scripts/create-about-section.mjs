// Membuat model aboutSection + 1 entry awal (isi = teks yang tampil sekarang). Jalankan sekali.
// Pakai: CONTENTFUL_SPACE_ID=xxx CMA_TOKEN=xxx node scripts/create-about-section.mjs
const SPACE = process.env.CONTENTFUL_SPACE_ID;
const TOKEN = process.env.CMA_TOKEN;
const LOCALE_EN = process.env.DEFAULT_LOCALE ?? "en-US";
const LOCALE_ID = process.env.ID_LOCALE ?? "id";
if (!SPACE || !TOKEN) { console.error("Isi CONTENTFUL_SPACE_ID dan CMA_TOKEN"); process.exit(1); }
const BASE = `https://api.contentful.com/spaces/${SPACE}/environments/master`;
const H = { Authorization: `Bearer ${TOKEN.trim()}`, "Content-Type": "application/vnd.contentful.management.v1+json" };
const call = async (m, p, b, x = {}) => {
  const r = await fetch(BASE + p, { method: m, headers: { ...H, ...x }, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${m} ${p} -> ${r.status} ${JSON.stringify(j.message ?? j)}`);
  return j;
};

const HELP = "Khusus diisi dengan Hangul / terjemahan Korea (한국어). Tidak wajib. Jika dikosongkan, versi Korea menampilkan teks English.";
// [id field, nama, tipe]
const CONTENT = [
  ["judul1", "Judul baris 1", "Symbol"], ["judul2", "Judul baris 2 (hijau)", "Symbol"],
  ["deskripsi1", "Deskripsi paragraf 1", "Text"], ["deskripsi2", "Deskripsi paragraf 2", "Text"],
  ["visi", "Visi", "Text"], ["misi", "Misi", "Text"], ["kutipan", "Kutipan (kotak hijau)", "Symbol"],
];
const fields = [];
for (const [id, name, type] of CONTENT) {
  fields.push({ id, name, type, localized: true, required: false });
}
for (const [id, name, type] of CONTENT) {
  fields.push({ id: `${id}Korea`, name: `${name} (Korea / 한국어)`, type, localized: false, required: false });
}
fields.push({ id: "jamaahAktif", name: "Jumlah jamaah aktif (mis. 500+)", type: "Symbol", localized: false, required: false });

const VALUES = {
  judul1:     { id: "Rumah Ibadah,", en: "House of Worship,", ko: "예배의 집," },
  judul2:     { id: "Pusat Kebaikan", en: "Center of Goodness", ko: "선의 중심지" },
  deskripsi1: { id: "Masjid Hidayatullah berdiri sebagai pusat kegiatan keislaman yang melayani jamaah di Jangnim, Busan. Korea Selatan. Kami berkomitmen untuk menjadi rumah bagi setiap muslim yang ingin memperkuat iman dan mempererat tali silaturahmi.", en: "Masjid Hidayatullah stands as a center of Islamic activities serving the congregation in Jangnim, Busan. South Korea. We are committed to being a home for every Muslim seeking to strengthen their faith.", ko: "부산 히다야툴라 이슬람센터에서 신도들을 섬기는 이슬람 활동의 중심지입니다. 우리는 믿음을 강화하고 유대를 다지고자 하는 모든 무슬림의 집이 되고자 합니다." },
  deskripsi2: { id: "Dengan berbagai program pendidikan, sosial, dan pemberdayaan ekonomi, kami hadir untuk memberdayakan masyarakat sekitar.", en: "Through various educational, social, and economic empowerment programs, we serve and uplift the surrounding community.", ko: "다양한 교육, 사회, 경제 역량 강화 프로그램을 통해 주변 공동체를 섬기고 있습니다." },
  visi:       { id: "Menjadi masjid percontohan yang makmur, berdampak, dan menjadi pusat peradaban Islam yang memberdayakan umat.", en: "To be an exemplary, prosperous mosque that becomes a center of Islamic civilization, empowering the community.", ko: "공동체를 역량있게 하는 모범적이고 번영하는 이슬람 문명의 중심 모스크가 되는 것." },
  misi:       { id: "Menyelenggarakan ibadah, pendidikan, dan kegiatan sosial untuk membangun umat yang beriman, berilmu, dan berakhlak mulia.", en: "To organize worship, education, and social activities building a community of strong faith, knowledge, and noble character.", ko: "강한 믿음, 지식, 고귀한 성품을 가진 공동체를 세우기 위한 예배, 교육, 사회 활동 운영." },
  kutipan:    { id: "Masjid yang makmur, umat yang berdaya.", en: "A prosperous mosque, an empowered community.", ko: "번영하는 모스크, 역량있는 공동체." },
};

let curVer = {};
try { const cur = await call("GET", "/content_types/aboutSection"); curVer = { "X-Contentful-Version": String(cur.sys.version) }; } catch {}
const ct = await call("PUT", "/content_types/aboutSection", { name: "Tentang Kami", displayField: "judul1", fields }, curVer);
await call("PUT", "/content_types/aboutSection/published", null, { "X-Contentful-Version": String(ct.sys.version) });
const ei = await call("GET", "/content_types/aboutSection/editor_interface");
const controls = ei.controls ?? [];
for (const [id] of CONTENT) {
  const fid = `${id}Korea`;
  let c = controls.find((x) => x.fieldId === fid);
  if (!c) { c = { fieldId: fid }; controls.push(c); }
  c.settings = { helpText: HELP };
}
await call("PUT", "/content_types/aboutSection/editor_interface", { controls }, { "X-Contentful-Version": String(ei.sys.version) });
console.log("model OK: aboutSection");

const ef = { jamaahAktif: { [LOCALE_EN]: "500+" } };
for (const [k, v] of Object.entries(VALUES)) {
  ef[k] = { [LOCALE_EN]: v.en, [LOCALE_ID]: v.id };
  ef[`${k}Korea`] = { [LOCALE_EN]: v.ko };
}
if ((await call("GET", "/entries?content_type=aboutSection&limit=1")).total > 0) { console.log("entry sudah ada, dilewati"); process.exit(0); }
const e = await call("POST", "/entries", { fields: ef }, { "X-Contentful-Content-Type": "aboutSection" });
await call("PUT", `/entries/${e.sys.id}/published`, null, { "X-Contentful-Version": String(e.sys.version) });
console.log("entry OK: aboutSection");
