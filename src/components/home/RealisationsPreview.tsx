import { getTranslations } from "next-intl/server";

import { RealisationCard } from "@/components/cards/RealisationCard";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { realisations } from "@/content/realisations";

export async function RealisationsPreview() {
  // Aucune référence validée : la section est masquée plutôt que d'afficher
  // des exemples non confirmés.
  if (realisations.length === 0) return null;

  const t = await getTranslations("home");
  const common = await getTranslations("common");

  return (
    <Section tone="muted">
      <SectionHeading
        title={t("projectsTitle")}
        subtitle={t("projectsText")}
        link={{ href: "/realisations", label: common("allProjects") }}
      />
      <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {realisations.map((item, i) => (
          <Reveal key={item.slug} delay={(i % 3) * 90}>
            <RealisationCard item={item} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
