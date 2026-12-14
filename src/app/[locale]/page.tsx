import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { CtaBanner } from "@/components/blocks/CtaBanner";
import { AboutPreview } from "@/components/home/AboutPreview";
import { EquipmentStrip } from "@/components/home/EquipmentStrip";
import { ExpertiseGrid } from "@/components/home/ExpertiseGrid";
import { Hero } from "@/components/home/Hero";
import { PartnersRow } from "@/components/home/PartnersRow";
import { RealisationsPreview } from "@/components/home/RealisationsPreview";
import { VideoShowcase } from "@/components/home/VideoShowcase";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  // Titre par défaut du layout conservé ; canonical et OG propres à l'accueil.
  return pageMetadata({ locale, path: "/" });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <AboutPreview />
      <ExpertiseGrid />
      <EquipmentStrip />
      <VideoShowcase />
      <RealisationsPreview />
      <PartnersRow />
      <CtaBanner />
    </>
  );
}
