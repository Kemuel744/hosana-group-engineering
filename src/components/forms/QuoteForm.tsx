"use client";

import { useLocale, useTranslations } from "next-intl";

import { submitQuote } from "@/app/actions/forms";
import { buttonClasses } from "@/components/ui/Button";
import { ALLOWED_EXTENSIONS, MAX_FILES, MAX_FILE_BYTES } from "@/lib/forms/schemas";
import { Field, FieldRow, Input, Textarea } from "./Field";
import { FormFeedback } from "./FormFeedback";
import { Turnstile } from "./Turnstile";
import { useServerForm } from "./useServerForm";

export function QuoteForm() {
  const t = useTranslations("quote");
  const f = useTranslations("forms");
  const locale = useLocale();
  const { state, pending, action, values, errors } = useServerForm(submitQuote);

  const err = (k: string) => (errors[k] ? f(`field.${errors[k]}`) : undefined);
  const bad = (k: string) => (errors[k] ? true : undefined);

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="locale" value={locale} />

      <fieldset className="space-y-4">
        <legend className="font-display text-lg uppercase text-navy-900">
          {t("sectionCompany")}
        </legend>
        <FieldRow>
          <Field id="q-company" label={t("company")} required error={err("company")}>
            <Input
              id="q-company"
              name="company"
              autoComplete="organization"
              required
              maxLength={120}
              defaultValue={values.company}
              aria-invalid={bad("company")}
            />
          </Field>
          <Field id="q-manager" label={t("manager")} required error={err("manager")}>
            <Input
              id="q-manager"
              name="manager"
              autoComplete="name"
              required
              maxLength={120}
              defaultValue={values.manager}
              aria-invalid={bad("manager")}
            />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field id="q-role" label={t("role")}>
            <Input
              id="q-role"
              name="role"
              autoComplete="organization-title"
              maxLength={120}
              defaultValue={values.role}
            />
          </Field>
          <Field id="q-email" label={t("email")} required error={err("email")}>
            <Input
              id="q-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={200}
              defaultValue={values.email}
              aria-invalid={bad("email")}
            />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field id="q-phone" label={t("phone")} required error={err("phone")}>
            <Input
              id="q-phone"
              type="tel"
              name="phone"
              autoComplete="tel"
              required
              maxLength={30}
              defaultValue={values.phone}
              aria-invalid={bad("phone")}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field id="q-country" label={t("country")}>
              <Input
                id="q-country"
                name="country"
                autoComplete="country-name"
                maxLength={80}
                defaultValue={values.country}
              />
            </Field>
            <Field id="q-city" label={t("city")}>
              <Input
                id="q-city"
                name="city"
                autoComplete="address-level2"
                maxLength={80}
                defaultValue={values.city}
              />
            </Field>
          </div>
        </FieldRow>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-lg uppercase text-navy-900">
          {t("sectionProject")}
        </legend>
        <Field id="q-type" label={t("projectType")} required error={err("projectType")}>
          <Input
            id="q-type"
            name="projectType"
            placeholder={t("projectTypePlaceholder")}
            required
            maxLength={160}
            defaultValue={values.projectType}
            aria-invalid={bad("projectType")}
          />
        </Field>
        <Field
          id="q-description"
          label={t("description")}
          required
          error={err("description")}
        >
          <Textarea
            id="q-description"
            name="description"
            required
            minLength={20}
            maxLength={6000}
            defaultValue={values.description}
            aria-invalid={bad("description")}
          />
        </Field>
        <FieldRow>
          <Field id="q-volume" label={t("volume")}>
            <Input
              id="q-volume"
              name="volume"
              placeholder="m³"
              maxLength={60}
              defaultValue={values.volume}
            />
          </Field>
          <Field id="q-depth" label={t("depth")}>
            <Input
              id="q-depth"
              name="depth"
              placeholder="m"
              maxLength={60}
              defaultValue={values.depth}
            />
          </Field>
        </FieldRow>
        <Field id="q-start" label={t("startDate")} error={err("startDate")}>
          <Input
            id="q-start"
            type="date"
            name="startDate"
            defaultValue={values.startDate}
          />
        </Field>
        <Field id="q-files" label={t("attachments")} error={err("attachments")}>
          <Input
            id="q-files"
            type="file"
            name="attachments"
            multiple
            accept={ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",")}
            aria-invalid={bad("attachments")}
            className="file:mr-3 file:rounded-sm file:border-0 file:bg-navy-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:uppercase file:text-white"
          />
          <p className="mt-1 text-xs text-ink-400">
            {f("filesHint", {
              count: MAX_FILES,
              size: MAX_FILE_BYTES / (1024 * 1024),
            })}
          </p>
        </Field>
      </fieldset>

      {/* Anti-spam : honeypot */}
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <Turnstile />

      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-600">
          <input type="checkbox" name="consent" required className="mt-1" />
          {t("consent")}
        </label>
        {err("consent") ? (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {err("consent")}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className={buttonClasses("primary", "lg")}
      >
        {pending ? f("sending") : t("submit")}
      </button>

      <FormFeedback state={state} />
    </form>
  );
}
