import type { Lang } from "../../app/i18n";

// Teks tambahan untuk komponen beranda baru (tiga bahasa).
const S = {
  since:       { id: "Berdiri sejak", en: "Serving since", ko: "설립" },
  pillarsEyebrow: { id: "Tiga Pilar Kami", en: "Our Three Pillars", ko: "세 가지 기둥" },
  pillar1T:    { id: "Ibadah", en: "Worship", ko: "예배" },
  pillar1D:    { id: "Menegakkan sholat berjamaah dan menghidupkan masjid setiap hari.", en: "Keeping congregational prayer and the life of the mosque alive every day.", ko: "매일 합동 예배를 드리며 모스크를 살아있게 합니다." },
  pillar2T:    { id: "Ilmu", en: "Knowledge", ko: "배움" },
  pillar2D:    { id: "Majelis kajian dan pendidikan Al-Qur'an untuk semua usia.", en: "Study circles and Qur'an education for every age.", ko: "모든 연령을 위한 강의와 꾸란 교육." },
  pillar3T:    { id: "Ukhuwah", en: "Brotherhood", ko: "형제애" },
  pillar3D:    { id: "Mempererat persaudaraan dan saling peduli di perantauan.", en: "Strengthening brotherhood and caring for one another far from home.", ko: "타지에서 서로 아끼며 형제애를 다집니다." },
  bismillah:   { id: "Bismillahirrahmanirrahim", en: "In the name of God, the Most Gracious, the Most Merciful", ko: "자비로우시고 자애로우신 하나님의 이름으로" },
  nextPrayer:  { id: "Sholat berikutnya", en: "Next prayer", ko: "다음 예배" },
  countdown:   { id: "menuju adzan", en: "until adhan", ko: "아단까지" },
  now:         { id: "Sekarang", en: "Now", ko: "현재" },
  next:        { id: "Berikutnya", en: "Next", ko: "다음" },
  verseLabel:  { id: "Ayat & Hadits Hari Ini", en: "Verse & Hadith of the Day", ko: "오늘의 구절과 하디스" },
  seeAll:      { id: "Lihat semua", en: "See all", ko: "모두 보기" },
  givingEyebrow: { id: "Infaq & Sedekah", en: "Giving", ko: "기부" },
  givingTitle1:  { id: "Berbagi,", en: "Give,", ko: "나눔," },
  givingTitle2:  { id: "Menumbuhkan Kebaikan", en: "Grow Goodness", ko: "선을 키웁니다" },
  givingDesc:    { id: "Infaq dan sedekah Anda menghidupkan masjid, pendidikan, dan kegiatan sosial jamaah.", en: "Your giving keeps the mosque, education and community programs alive.", ko: "여러분의 기부가 모스크와 교육, 공동체 활동을 지탱합니다." },
  bank:        { id: "Bank", en: "Bank", ko: "은행" },
  holder:      { id: "Atas nama", en: "Account holder", ko: "예금주" },
  copy:        { id: "Salin nomor", en: "Copy number", ko: "번호 복사" },
  copied:      { id: "Tersalin", en: "Copied", ko: "복사됨" },
  scanQr:      { id: "Pindai kode QR", en: "Scan QR code", ko: "QR 코드 스캔" },
  openMap:     { id: "Buka di Google Maps", en: "Open in Google Maps", ko: "구글 지도에서 열기" },
  openNaver:   { id: "Buka di Naver Map", en: "Open in Naver Map", ko: "네이버 지도에서 열기" },
  visit:       { id: "Kunjungi Kami", en: "Visit Us", ko: "방문하기" },
  sendMail:    { id: "Kirim lewat Email", en: "Send via Email", ko: "이메일로 보내기" },
  menu:        { id: "Menu", en: "Menu", ko: "메뉴" },
  close:       { id: "Tutup", en: "Close", ko: "닫기" },
  loading:     { id: "Memuat…", en: "Loading…", ko: "불러오는 중…" },
  quickLinks:  { id: "Jelajahi", en: "Explore", ko: "둘러보기" },
  hijriSuffix: { id: "H", en: "AH", ko: "AH" },
  fridayHead:  { id: "Sholat Jumat", en: "Friday Prayer", ko: "금요 예배" },
} as const;

export type HKey = keyof typeof S;
export const h = (lang: Lang, key: HKey): string => S[key][lang];
