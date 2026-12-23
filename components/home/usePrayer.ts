"use client";
import { useEffect, useState } from "react";

export const PRAYERS = [
  { key: "jadwal_subuh"   as const, api: "Fajr"    },
  { key: "jadwal_dzuhur"  as const, api: "Dhuhr"   },
  { key: "jadwal_ashar"   as const, api: "Asr"     },
  { key: "jadwal_maghrib" as const, api: "Maghrib" },
  { key: "jadwal_isya"    as const, api: "Isha"    },
];

type Hijri = { day: string; month: string; year: string } | null;

const toSec = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 3600 + m * 60;
};

// Waktu "sekarang" di zona waktu masjid (Asia/Seoul), bukan zona waktu browser pengunjung.
function nowIn(tz: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0) % 24;
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date()); // YYYY-MM-DD
  return { sec: get("hour") * 3600 + get("minute") * 60 + get("second"), date };
}

export const fmtClock = (total: number) => {
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
};

/** Jadwal sholat real-time (Aladhan, Busan) + hitung mundur ke sholat berikutnya. */
export function usePrayer() {
  const [timings, setTimings] = useState<Record<string, string>>({});
  const [hijri, setHijri] = useState<Hijri>(null);
  const [readable, setReadable] = useState("");
  const [tz, setTz] = useState("Asia/Seoul");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [tick, setTick] = useState<{ sec: number; date: string } | null>(null);
  const [loadedDate, setLoadedDate] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("https://api.aladhan.com/v1/timingsByCity?city=Busan&country=KR&method=3")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        const zone = d?.data?.meta?.timezone ?? "Asia/Seoul";
        setTimings(d.data.timings);
        setReadable(d.data.date.readable);
        setTz(zone);
        const hj = d.data.date.hijri;
        setHijri(hj ? { day: String(Number(hj.day)), month: hj.month?.en ?? "", year: hj.year } : null);
        setLoadedDate(nowIn(zone).date);
        setLoading(false);
      })
      .catch(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [reload]);

  // Detak tiap detik; ganti hari -> ambil jadwal baru.
  useEffect(() => {
    const run = () => {
      const n = nowIn(tz);
      setTick(n);
      if (loadedDate && n.date !== loadedDate) setReload((x) => x + 1);
    };
    run();
    const id = setInterval(run, 1000);
    return () => clearInterval(id);
  }, [tz, loadedDate]);

  let next: { key: (typeof PRAYERS)[number]["key"]; time: string; left: number } | null = null;
  let current: (typeof PRAYERS)[number]["key"] | null = null;
  if (tick && !loading && timings.Fajr) {
    const list = PRAYERS.map((p) => ({ ...p, sec: toSec(timings[p.api]) }));
    const upcoming = list.find((p) => p.sec > tick.sec);
    if (upcoming) {
      next = { key: upcoming.key, time: timings[upcoming.api], left: upcoming.sec - tick.sec };
    } else {
      next = { key: list[0].key, time: timings[list[0].api], left: list[0].sec + 86400 - tick.sec };
    }
    const passed = list.filter((p) => p.sec <= tick.sec);
    current = passed.length ? passed[passed.length - 1].key : list[list.length - 1].key;
  }

  return { timings, hijri, readable, loading, next, current };
}

// Waktu Jumat dihitung dari Dzuhur.
export function calcJumat(dhuhr: string) {
  if (!dhuhr) return { adzan: "--:--", mulai: "--:--", selesai: "--:--" };
  const [h, m] = dhuhr.split(":").map(Number);
  const total = h * 60 + m;
  const mulai = Math.floor((total - 20) / 5) * 5;
  const selesai = Math.ceil((total + 40) / 5) * 5;
  const fmt = (x: number) => `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
  return { adzan: dhuhr, mulai: fmt(mulai), selesai: fmt(selesai) };
}

export const iqomah = (hhmm: string, plus = 5) => {
  const [h, m] = hhmm.split(":").map(Number);
  const t = h * 60 + m + plus;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
