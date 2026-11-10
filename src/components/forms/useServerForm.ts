"use client";

import { useActionState, useState } from "react";

import { initialFormState, type FormState } from "@/lib/forms/schemas";

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

/**
 * Enveloppe `useActionState` pour un formulaire à action serveur.
 * React 19 réinitialise le formulaire après l'action : on mémorise donc les
 * valeurs texte saisies pour les réinjecter (`defaultValue`) en cas d'erreur.
 */
export function useServerForm(action: Action) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const [values, setValues] = useState<Record<string, string>>({});

  const wrapped = (fd: FormData) => {
    const next: Record<string, string> = {};
    fd.forEach((v, k) => {
      if (typeof v === "string") next[k] = v;
    });
    setValues(next);
    formAction(fd);
  };

  const errors = state.status === "error" ? (state.fields ?? {}) : {};

  // Après un succès, le formulaire repart vide.
  const kept = state.status === "error" ? values : {};

  return { state, pending, action: wrapped, values: kept, errors };
}
