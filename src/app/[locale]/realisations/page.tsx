import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CtaBanner } from "@/components/blocks/CtaBanner";
import { PageHeader } from "@/components/blocks/PageHeader";
import { RealisationCard } from "@/components/cards/RealisationCard";
import { buttonClasses } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { realisations } from "@/content/realisations";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "projects" });
  return pageMetadata({
    locale,
    path: "/realisations",
    title: t("title"),
    description: t("intro"),
  });
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("projects");
  const common = await getTranslations("common");

  return (
    <>
      <PageHeader kicker={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <Section tone="muted">
        {realisations.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {realisations.map((item, i) => (
              <Reveal key={item.slug} delay={(i % 3) * 80}>
                <RealisationCard item={item} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="max-w-2xl border-l-2 border-brand-500 pl-5">
            <p className="leading-relaxed text-ink-700">{t("empty")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/devis" className={buttonClasses("primary", "md")}>
                {common("quoteCta")}
              </Link>
              <Link href="/contact" className={buttonClasses("outline", "md")}>
                {common("contactCta")}
              </Link>
            </div>
          </div>
        )}
      </Section>
      <CtaBanner />
    </>
  );
}
