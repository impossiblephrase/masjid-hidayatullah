"use client";
import { useMosqueInfo } from "../components/useMosqueInfo";
import { useHomeData } from "../components/home/useHomeData";
import { usePrayer } from "../components/home/usePrayer";
import { DefLengkung } from "../components/home/Ornament";
import Hero from "../components/home/Hero";
import VerseSection from "../components/home/Verse";
import About from "../components/home/About";
import Announcements from "../components/home/Announcements";
import Programs from "../components/home/Programs";
import Prayer from "../components/home/Prayer";
import Koperasi from "../components/home/Koperasi";
import Gallery from "../components/home/Gallery";
import Giving from "../components/home/Giving";
import Contact from "../components/home/Contact";

export default function Home() {
  const mosque = useMosqueInfo();
  const data = useHomeData();
  const prayer = usePrayer();
  const pinned = data.pengumuman.find((p) => p.pinned && p.aktif);

  return (
    <>
      <DefLengkung />
      <Hero beranda={data.beranda} mosque={mosque} pinned={pinned} prayer={prayer} />
      <VerseSection verses={data.verses} />
      <About about={data.about} mosque={mosque} />
      <Announcements items={data.pengumuman} />
      <Programs items={data.programs} />
      <Prayer prayer={prayer} jumat={data.jumat} />
      <Koperasi kartu={data.kartuList} info={data.kopInfo} benefitsFallback={data.benefitsFallback as any} />
      <Gallery items={data.gallery} />
      <Giving rekening={data.rekening} ajakan={data.beranda?.ajakanMakmur} />
      <Contact mosque={mosque} />
    </>
  );
}
