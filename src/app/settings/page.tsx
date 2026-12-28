import { SettingsForm } from "@/components/SettingsForm";

const DEFAULT_SETTINGS = {
  name: "Moustafa Hany",
  email: "moustfahhany5@gmail.com",
  website: "https://github.com/Hany-Zamalkawy",
  bio: "Frontend AI Engineering intern building BookShelf.",
  notifications: true,
};

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Profile &amp; Preferences · Zod Validated
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Manage your BookShelf profile details and notification preferences.
          Changes are validated with Zod and persisted locally in your browser.
        </p>
      </header>

      <SettingsForm initialValues={DEFAULT_SETTINGS} persistToStorage />
    </main>
  );
}
