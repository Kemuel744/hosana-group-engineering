import type { Metadata } from "next";

import { site } from "./site";

/**
 * Métadonnées SEO par page.
 *
 * Le layout ne doit PAS définir `alternates` : ses valeurs seraient héritées
 * par toutes les pages (canonical de l'accueil sur chaque URL). Chaque page
 * appelle donc `pageMetadata({ locale, path, … })`, où `path` est le chemin
 * français sans préfixe (ex. « /contact », « /expertises/dragage… »).
 */

const descriptions = {
  fr: "HOSANA GROUP ENGINEERING — ingénierie maritime, industrielle et infrastructurelle : dragage, travaux sous-marins, bathymétrie, construction navale, travaux portuaires, BTP et services industriels en République du Congo et en Afrique centrale.",
  en: "HOSANA GROUP ENGINEERING — maritime, industrial and infrastructure engineering: dredging, underwater works, bathymetry, shipbuilding, port works, construction and industrial services in the Republic of Congo and Central Africa.",
} as const;

export function siteDescription(locale: string): string {
  return locale === "en" ? descriptions.en : descriptions.fr;
}

/** URL canonique et alternatives hreflang d'une page. */
export function pageAlternates(
  locale: string,
  path: string,
): { canonical: string; languages: Record<string, string> } {
  const fr = path === "" ? "/" : path;
  const en = fr === "/" ? "/en" : `/en${fr}`;
  return {
    canonical: locale === "en" ? en : fr,
    languages: {
      fr,
      en,
      "x-default": fr,
    },
  };
}

export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: string;
  /** Chemin FR sans préfixe : « /contact », « /expertises/[slug] », … */
  path: string;
  /** Omis sur l'accueil : le titre par défaut du layout est conservé. */
  title?: string;
  description?: string;
}): Metadata {
  const isEn = locale === "en";
  const alternates = pageAlternates(locale, path);
  const desc = description ?? siteDescription(locale);
  const fullTitle = title
    ? `${title} · ${site.name}`
    : `${site.name} — ${isEn ? site.taglines.en : site.taglines.fr}`;
  // Image statique (public/brand/og-image.png), servie sans redirection i18n.
  const ogImage = {
    url: "/brand/og-image.png",
    width: 1200,
    height: 630,
    alt: site.name,
  };

  return {
    ...(title ? { title } : {}),
    description: desc,
    alternates,
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: isEn ? "en_US" : "fr_FR",
      title: fullTitle,
      description: desc,
      url: alternates.canonical,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [ogImage.url],
    },
  };
}
