"use client";

import { useTranslations } from "next-intl";

import type { FormState } from "@/lib/forms/schemas";

/** Message de résultat (succès avec référence, ou erreur globale). */
export function FormFeedback({ state }: { state: FormState }) {
  const t = useTranslations("forms");

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="rounded-sm border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
      >
        <p className="font-semibold">{t("successTitle")}</p>
        <p className="mt-1">{t("successText", { reference: state.reference })}</p>
      </div>
    );
  }

  if (state.status === "error" && state.code && state.code !== "invalid") {
    return (
      <p
        role="alert"
        className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        {t(`error.${state.code}`)}
      </p>
    );
  }

  if (state.status === "error" && state.code === "invalid") {
    return (
      <p
        role="alert"
        className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        {t("error.invalid")}
      </p>
    );
  }

  return null;
}
