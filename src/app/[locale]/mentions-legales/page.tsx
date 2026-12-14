import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LegalArticle } from "@/components/blocks/LegalArticle";
import { PageHeader } from "@/components/blocks/PageHeader";
import { legalNotice } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  return pageMetadata({
    locale,
    path: "/mentions-legales",
    title: t("legalTitle"),
    description:
      locale === "en"
        ? "Publisher, hosting, intellectual property and applicable law for the HOSANA GROUP ENGINEERING website."
        : "Éditeur, hébergement, propriété intellectuelle et droit applicable du site HOSANA GROUP ENGINEERING.",
  });
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  const doc = legalNotice(locale === "en" ? "en" : "fr");

  return (
    <>
      <PageHeader title={t("legalTitle")} />
      <LegalArticle
        doc={doc}
        draftNotice={t("draftNotice")}
        updated={t("updated", { date: doc.updated })}
        questions={t("questions", { email: site.contact.email })}
      />
    </>
  );
}
