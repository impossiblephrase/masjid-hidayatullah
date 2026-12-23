"use client";
import { useEffect, useState } from "react";
import { MOSQUE } from "../app/data";

export type MosqueInfo = {
  name: string; location: string; address: string; phone: string; email: string;
  founded: string; facebook: string; instagram: string; heroImage?: string | null; showCmsHints?: boolean;
};

const FALLBACK: MosqueInfo = {
  name: MOSQUE.NAME, location: MOSQUE.LOCATION, address: MOSQUE.ADDRESS, phone: MOSQUE.PHONE,
  email: MOSQUE.EMAIL, founded: MOSQUE.FOUNDED, facebook: MOSQUE.FACEBOOK, instagram: MOSQUE.INSTAGRAM, heroImage: null,
};

// Cache modul: Footer, Beranda, dll. berbagi satu permintaan.
let cache: MosqueInfo | null = null;
let inflight: Promise<MosqueInfo> | null = null;
function load(): Promise<MosqueInfo> {
  if (cache) return Promise.resolve(cache);
  inflight ??= fetch("/api/contentful/mosque-info")
    .then((r) => r.json())
    .then((d) => (cache = d ? { ...FALLBACK, ...d } : FALLBACK))
    .catch(() => (cache = FALLBACK));
  return inflight;
}

/** Info masjid dari Contentful; langsung tersedia dengan data cadangan dari data.ts. */
export function useMosqueInfo(): MosqueInfo {
  const [info, setInfo] = useState<MosqueInfo>(cache ?? FALLBACK);
  useEffect(() => { load().then(setInfo); }, []);
  return info;
}
