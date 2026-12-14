"use client";

import { useLocale, useTranslations } from "next-intl";

import { submitContact } from "@/app/actions/forms";
import { buttonClasses } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { Field, FieldRow, Input, Textarea } from "./Field";
import { FormFeedback } from "./FormFeedback";
import { Turnstile } from "./Turnstile";
import { useServerForm } from "./useServerForm";

export function ContactForm() {
  const t = useTranslations("contact");
  const f = useTranslations("forms");
  const locale = useLocale();
  const { state, pending, action, values, errors } = useServerForm(submitContact);

  const err = (k: string) => (errors[k] ? f(`field.${errors[k]}`) : undefined);
  const bad = (k: string) => (errors[k] ? true : undefined);

  return (
    <form action={action} className="space-y-4" noValidate={false}>
      <input type="hidden" name="locale" value={locale} />

      <FieldRow>
        <Field id="c-name" label={t("name")} required error={err("name")}>
          <Input
            id="c-name"
            name="name"
            autoComplete="organization"
            required
            maxLength={120}
            defaultValue={values.name}
            aria-invalid={bad("name")}
          />
        </Field>
        <Field id="c-manager" label={t("manager")} error={err("manager")}>
          <Input
            id="c-manager"
            name="manager"
            autoComplete="name"
            maxLength={120}
            defaultValue={values.manager}
          />
        </Field>
      </FieldRow>
      <FieldRow>
        <Field id="c-email" label={t("email")} required error={err("email")}>
          <Input
            id="c-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={200}
            defaultValue={values.email}
            aria-invalid={bad("email")}
          />
        </Field>
        <Field id="c-phone" label={t("phone")} error={err("phone")}>
          <Input
            id="c-phone"
            type="tel"
            name="phone"
            autoComplete="tel"
            maxLength={30}
            defaultValue={values.phone}
            aria-invalid={bad("phone")}
          />
        </Field>
      </FieldRow>
      <Field id="c-location" label={t("location")}>
        <Input
          id="c-location"
          name="location"
          maxLength={120}
          defaultValue={values.location}
        />
      </Field>
      <Field id="c-message" label={t("message")} required error={err("message")}>
        <Textarea
          id="c-message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          defaultValue={values.message}
          aria-invalid={bad("message")}
        />
      </Field>

      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-600">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1"
            aria-invalid={bad("consent")}
          />
          <span>
            {t.rich("consent", {
              privacyLink: (chunks) => (
                <Link
                  href="/confidentialite"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-brand-500 underline-offset-2 hover:text-navy-900"
                >
                  {chunks}
                </Link>
              ),
            })}
          </span>
        </label>
        {err("consent") ? (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {err("consent")}
          </p>
        ) : null}
      </div>

      {/* Anti-spam : honeypot (les humains ne voient pas ce champ) */}
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <Turnstile />

      <button
        type="submit"
        disabled={pending}
        className={buttonClasses("primary", "lg")}
      >
        {pending ? f("sending") : t("send")}
      </button>

      <FormFeedback state={state} />
    </form>
  );
}
