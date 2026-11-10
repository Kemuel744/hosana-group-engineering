"use client";

import Script from "next/script";

/**
 * Widget Cloudflare Turnstile (optionnel).
 * Rendu uniquement si NEXT_PUBLIC_TURNSTILE_SITE_KEY est défini ; le widget
 * ajoute lui-même le champ `cf-turnstile-response` au formulaire.
 */
export function Turnstile() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!siteKey) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="lazyOnload"
      />
      <div className="cf-turnstile" data-sitekey={siteKey} />
    </>
  );
}
