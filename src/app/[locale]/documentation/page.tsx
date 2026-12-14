import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ComingSoon } from "@/components/blocks/ComingSoon";
import { CtaBanner } from "@/components/blocks/CtaBanner";
import { PageHeader } from "@/components/blocks/PageHeader";
import { Section } from "@/components/ui/Section";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "documentation" });
  return pageMetadata({
    locale,
    path: "/documentation",
    title: t("title"),
    description: t("intro"),
  });
}

export default async function DocumentationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("documentation");

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} />
      <Section>
        <ComingSoon message={t("empty")} />
      </Section>
      <CtaBanner />
    </>
  );
}
