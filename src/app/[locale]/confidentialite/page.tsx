import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LegalArticle } from "@/components/blocks/LegalArticle";
import { PageHeader } from "@/components/blocks/PageHeader";
import { privacyPolicy } from "@/content/legal";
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
    path: "/confidentialite",
    title: t("privacyTitle"),
    description:
      locale === "en"
        ? "How HOSANA GROUP ENGINEERING collects, uses, stores and protects personal data submitted through the website."
        : "Comment HOSANA GROUP ENGINEERING collecte, utilise, conserve et protège les données personnelles transmises via le site.",
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  const doc = privacyPolicy(locale === "en" ? "en" : "fr");

  return (
    <>
      <PageHeader title={t("privacyTitle")} />
      <LegalArticle
        doc={doc}
        draftNotice={t("draftNotice")}
        updated={t("updated", { date: doc.updated })}
        questions={t("questions", { email: site.contact.email })}
      />
    </>
  );
}
