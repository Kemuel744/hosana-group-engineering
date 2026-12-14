import { Section } from "@/components/ui/Section";
import type { LegalDocument } from "@/content/legal";

/**
 * Rendu commun des documents juridiques (mentions légales, confidentialité).
 * Le bandeau de travail n'apparaît que tant que le document contient des
 * champs à compléter (`draft`).
 */
export function LegalArticle({
  doc,
  draftNotice,
  updated,
  questions,
}: {
  doc: LegalDocument;
  draftNotice: string;
  updated: string;
  questions: string;
}) {
  return (
    <Section>
      <div className="max-w-3xl">
        {doc.draft ? (
          <p className="mb-8 border-l-2 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {draftNotice}
          </p>
        ) : null}

        <p className="text-sm text-ink-500">{updated}</p>

        {doc.sections.map((section) => (
          <section key={section.heading} className="mt-9">
            <h2 className="font-display text-lg uppercase tracking-wide text-navy-900">
              {section.heading}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed text-ink-700">
                {paragraph}
              </p>
            ))}
            {section.items ? (
              <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-700">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <p className="mt-10 border-l-2 border-brand-500 pl-4 text-sm text-ink-500">
          {questions}
        </p>
      </div>
    </Section>
  );
}
