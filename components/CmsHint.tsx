"use client";
import { useLang } from "./LangContext";
import { useMosqueInfo } from "./useMosqueInfo";

const TEXT = {
  id: "bisa dikelola (tambah / ubah / unpublish) melalui Contentful CMS",
  en: "can be managed (add / edit / unpublish) through Contentful CMS",
  ko: "Contentful CMS에서 관리할 수 있습니다 (추가 / 수정 / 게시 취소)",
} as const;

/** Label kecil bergaris putus-putus. Tampil bila "Tampilkan petunjuk" di Contentful aktif (bawaan: tampil). */
export default function CmsHint({ what }: { what: { id: string; en: string; ko: string } }) {
  const { lang } = useLang();
  const { showCmsHints } = useMosqueInfo();
  if (showCmsHints === false) return null;
  const l = lang as "id" | "en" | "ko";
  return (
    <div className="mx-auto mt-16 max-w-7xl rounded-xl border border-dashed border-zamrud/30 bg-zamrud-soft/50 p-5 text-center">
      <p className="text-sm text-zamrud-dark">💡 {what[l]} {TEXT[l]}.</p>
    </div>
  );
}
