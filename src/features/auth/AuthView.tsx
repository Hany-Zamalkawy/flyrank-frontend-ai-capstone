"use client";

import { useAuthViewModel } from "./useAuthViewModel";

export function AuthView() {
  const { mode, values, errors, loading, updateField, toggleMode, handleSubmit } =
    useAuthViewModel();

  const isRegister = mode === "register";

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-6 py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          BookShelf Account
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {isRegister ? "Create an account" : "Sign in"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isRegister
            ? "Accounts are stored locally in your browser for this demo."
            : "Sign in to save books and manage your personal reading list."}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-slate-800">
                Name <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="auth-name"
                type="text"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "auth-name-error" : undefined}
                disabled={loading}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.name && (
                <p id="auth-name-error" role="alert" className="mt-1 text-sm text-red-600">
                  {errors.name}
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-slate-800">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "auth-email-error" : undefined}
              disabled={loading}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            {errors.email && (
              <p id="auth-email-error" role="alert" className="mt-1 text-sm text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-slate-800">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "auth-password-error" : undefined}
              disabled={loading}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            {errors.password && (
              <p id="auth-password-error" role="alert" className="mt-1 text-sm text-red-600">
                {errors.password}
              </p>
            )}
          </div>

          {errors.form && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {errors.form}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:bg-indigo-300"
          >
            {loading
              ? "Please wait..."
              : isRegister
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
          {isRegister ? "Already have an account?" : "New to BookShelf?"}{" "}
          <button
            type="button"
            onClick={toggleMode}
            className="font-semibold text-indigo-600 hover:underline"
          >
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </div>
      </div>
    </main>
  );
}
