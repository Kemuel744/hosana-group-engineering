import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  experimental: {
    // Formulaire de devis : 3 pièces jointes x 4 Mo + champs texte.
    serverActions: { bodySizeLimit: "14mb" },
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
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
