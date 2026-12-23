// Helper bersama untuk route Contentful dengan locale=* (semua bahasa sekaligus).
export type Loc = { id: string; en: string; ko: string };
export const isMap = (v: any) => !!v && typeof v === "object" && !Array.isArray(v) && !("sys" in v);
export const txt = (v: any) => (v == null ? "" : String(v));

export function scalar(field: any): any {
  if (!isMap(field)) return field;
  const k = Object.keys(field);
  return k.length ? field[k[0]] : undefined;
}

export function localize(field: any): Loc {
  if (!isMap(field)) { const t = txt(field); return { id: t, en: t, ko: t }; }
  const keys = Object.keys(field);
  const by = (p: string) => { const k = keys.find((x) => x.toLowerCase().startsWith(p)); return k !== undefined ? field[k] : undefined; };
  const first = keys.length ? field[keys[0]] : "";
  return { id: txt(by("id") ?? first), en: txt(by("en") ?? first), ko: txt(by("ko") ?? first) };
}

// Field "<nama>Korea" (teks biasa, tidak dilokalisasi); kosong -> pakai English.
export function withKorea(loc: Loc, korea: any): Loc {
  const v = scalar(korea);
  return { ...loc, ko: (typeof v === "string" && v) || loc.en };
}
export const L = (f: any, name: string): Loc => withKorea(localize(f[name]), f[`${name}Korea`]);

export type EntryMap = Map<string, any>;
export function buildMaps(data: any) {
  const entries: EntryMap = new Map();
  for (const e of [...(data.items ?? []), ...(data.includes?.Entry ?? [])]) entries.set(e.sys.id, e);
  const assets: EntryMap = new Map();
  for (const a of data.includes?.Asset ?? []) assets.set(a.sys.id, a);
  return { entries, assets };
}

export function assetUrl(ref: any, assets: EntryMap, params = ""): string | null {
  const id = scalar(ref)?.sys?.id;
  const file = id ? scalar(assets.get(id)?.fields?.file) : null;
  return file?.url ? `https:${file.url}${params}` : null;
}

export function linkIds(field: any): string[] {
  const v = scalar(field);
  return Array.isArray(v) ? v.map((x: any) => x?.sys?.id).filter(Boolean) : [];
}

// Kartu: href dari halaman kustom (/p/<slug>) atau tautan luar.
export function buildCard(entry: any, entries: EntryMap) {
  const f = entry.fields ?? {};
  let href: string | null = null;
  const pid = scalar(f.halaman)?.sys?.id;
  const page = pid ? entries.get(pid) : null;
  const slug = page ? scalar(page.fields?.slug) : null;
  if (slug && scalar(page.fields?.aktif) !== false) href = `/p/${slug}`;
  else if (scalar(f.tautanLuar)) href = String(scalar(f.tautanLuar));
  return {
    id: entry.sys.id,
    judul: L(f, "judul"),
    deskripsi: L(f, "deskripsi"),
    emoji: txt(scalar(f.emoji)) || "🛒",
    urutan: Number(scalar(f.urutan) ?? 999),
    aktif: scalar(f.aktif) !== false,
    href,
    external: !!href && /^https?:\/\//.test(href),
  };
}
