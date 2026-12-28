"use client";

import { useEffect, useState } from "react";
import {
  BIO_MAX_LENGTH,
  type SettingsFieldErrors,
  type SettingsFormValues,
  validateSettings,
} from "@/lib/settings-schema";

const SETTINGS_STORAGE_KEY = "bookshelf_profile_settings_v1";

interface SettingsFormProps {
  initialValues: SettingsFormValues;
  persistToStorage?: boolean;
  onSave?: (values: SettingsFormValues) => Promise<void> | void;
}

export function SettingsForm({
  initialValues,
  persistToStorage = false,
  onSave,
}: SettingsFormProps) {
  const [savedValues, setSavedValues] =
    useState<SettingsFormValues>(initialValues);
  const [values, setValues] = useState<SettingsFormValues>(initialValues);
  const [errors, setErrors] = useState<SettingsFieldErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!persistToStorage || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SettingsFormValues;
      const validated = validateSettings(parsed);
      if (validated.success) {
        setSavedValues(validated.data);
        setValues(validated.data);
      }
    } catch {
      // Ignore malformed stored values
    }
  }, [persistToStorage]);

  const isDirty =
    values.name !== savedValues.name ||
    values.email !== savedValues.email ||
    values.website !== savedValues.website ||
    values.bio !== savedValues.bio ||
    values.notifications !== savedValues.notifications;

  function updateField<K extends keyof SettingsFormValues>(
    field: K,
    value: SettingsFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setStatusMessage(null);
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleReset() {
    setValues(savedValues);
    setErrors({});
    setStatusMessage(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const validation = validateSettings(values);
    if (!validation.success) {
      setErrors(validation.errors);
      setStatusMessage(null);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await onSave?.(validation.data);
      if (persistToStorage && typeof window !== "undefined") {
        window.localStorage.setItem(
          SETTINGS_STORAGE_KEY,
          JSON.stringify(validation.data)
        );
      }
      setSavedValues(validation.data);
      setValues(validation.data);
      setStatusMessage("Settings saved successfully.");
    } catch {
      setStatusMessage(null);
      setErrors({ name: "Unable to save settings. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Profile and notification settings"
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label
          htmlFor="settings-name"
          className="block text-sm font-medium text-slate-800"
        >
          Display Name
        </label>
        <input
          id="settings-name"
          name="name"
          type="text"
          value={values.name}
          onChange={(event) => updateField("name", event.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "settings-name-error" : undefined}
          disabled={isSubmitting}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100"
        />
        {errors.name && (
          <p
            id="settings-name-error"
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="settings-email"
          className="block text-sm font-medium text-slate-800"
        >
          Email Address
        </label>
        <input
          id="settings-email"
          name="email"
          type="email"
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "settings-email-error" : undefined}
          disabled={isSubmitting}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100"
        />
        {errors.email && (
          <p
            id="settings-email-error"
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="settings-website"
          className="block text-sm font-medium text-slate-800"
        >
          Website <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="settings-website"
          name="website"
          type="url"
          placeholder="https://example.com"
          value={values.website}
          onChange={(event) => updateField("website", event.target.value)}
          aria-invalid={Boolean(errors.website)}
          aria-describedby={
            errors.website ? "settings-website-error" : undefined
          }
          disabled={isSubmitting}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100"
        />
        {errors.website && (
          <p
            id="settings-website-error"
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {errors.website}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="settings-bio"
            className="block text-sm font-medium text-slate-800"
          >
            Bio
          </label>
          <span
            id="settings-bio-count"
            className={`text-xs ${
              values.bio.length > BIO_MAX_LENGTH
                ? "font-semibold text-red-600"
                : "text-slate-600"
            }`}
          >
            {values.bio.length}/{BIO_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id="settings-bio"
          name="bio"
          rows={3}
          value={values.bio}
          onChange={(event) => updateField("bio", event.target.value)}
          aria-invalid={Boolean(errors.bio)}
          aria-describedby={
            errors.bio
              ? "settings-bio-count settings-bio-error"
              : "settings-bio-count"
          }
          disabled={isSubmitting}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100"
        />
        {errors.bio && (
          <p
            id="settings-bio-error"
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {errors.bio}
          </p>
        )}
      </div>

      <div className="flex items-start gap-2.5">
        <input
          id="settings-notifications"
          name="notifications"
          type="checkbox"
          checked={values.notifications}
          onChange={(event) => updateField("notifications", event.target.checked)}
          disabled={isSubmitting}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        <label
          htmlFor="settings-notifications"
          className="text-sm text-slate-700"
        >
          Enable email notifications for project updates
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={isSubmitting || !isDirty}
          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-medium text-emerald-700"
        >
          {statusMessage}
        </p>
      )}
    </form>
  );
}
