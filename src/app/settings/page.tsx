import { SettingsForm } from "@/components/SettingsForm";

const DEFAULT_SETTINGS = {
  name: "Moustafa Hany",
  email: "moustfahhany5@gmail.com",
  website: "",
  bio: "",
  notifications: true,
};

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile details and email notification preferences.
        </p>
      </header>

      <SettingsForm initialValues={DEFAULT_SETTINGS} />
    </main>
  );
}
