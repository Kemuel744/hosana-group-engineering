import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isDev = process.env.NODE_ENV !== "production";

/**
 * CSP statique (sans nonce).
 *
 * Un nonce imposerait un rendu dynamique sur toutes les pages, alors que le
 * site est entièrement pré-généré. `'unsafe-inline'` reste donc nécessaire
 * pour les scripts d'amorçage de Next.js ; la politique bloque malgré tout
 * les origines externes non listées, `eval` en production, les objets et le
 * détournement de base-uri / form-action.
 *
 * Origines autorisées :
 *  - challenges.cloudflare.com : widget Turnstile (script + iframe + réseau) ;
 *  - www.openstreetmap.org : carte embarquée sur /contact.
 */
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${
    isDev ? " 'unsafe-eval'" : ""
  }`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://challenges.cloudflare.com${
    isDev ? " ws: http://localhost:*" : ""
  }`,
  "frame-src 'self' https://challenges.cloudflare.com https://www.openstreetmap.org",
  "media-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const isVercel = Boolean(process.env.VERCEL);

const nextConfig: NextConfig = {
  // Sur Vercel, la plateforme produit elle-même son bundle : `standalone` n'est
  // ni utile ni souhaité (et le traçage des binaires sharp alourdirait la
  // fonction serverless). En auto-hébergement (VPS), on garde la sortie
  // autonome : .next/standalone/server.js (cf. docs/DEPLOIEMENT.md).
  ...(isVercel
    ? {}
    : {
        output: "standalone" as const,
        // Le traçage de fichiers de Next copie `sharp` mais omet les
        // bibliothèques natives (@img/…, dont libvips ~19 Mo). Sans elles,
        // l'optimiseur d'images échoue silencieusement et renvoie les fichiers
        // d'origine non redimensionnés.
        outputFileTracingIncludes: {
          "/*": ["./node_modules/sharp/**/*", "./node_modules/@img/**/*"],
        },
      }),
  poweredByHeader: false,
  devIndicators: false,
  experimental: {
    // Formulaire de devis : 3 pièces jointes x 1 Mo + champs texte.
    // Doit rester sous la limite Vercel de 4,5 Mo par requête.
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    // Formats modernes servis en priorité (contexte réseau contraint).
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Ajouter ici le bucket de stockage (Supabase / CDN) une fois provisionné.
      // { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "Content-Security-Policy", value: csp },
          // HSTS uniquement en production : jamais sur un hôte local en HTTP.
          ...(isDev
            ? []
            : [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]),
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
