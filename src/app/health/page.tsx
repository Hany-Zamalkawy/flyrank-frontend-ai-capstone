import Link from "next/link";
import { getHealthReport } from "@/lib/health";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  const report = await getHealthReport();
  const isHealthy = report.status === "ok";

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            FE-04 · Server Component Health Check
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            System Health
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live server-fetched status for {report.appName} and its public API dependency.
          </p>
        </div>

        <span
          role="status"
          className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
            isHealthy
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              isHealthy ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          {isHealthy ? "All systems operational" : "Upstream degraded (fallback active)"}
        </span>
      </header>

      <section
        aria-label="Runtime status summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            App Status
          </p>
          <p className="mt-2 text-xl font-bold uppercase text-slate-900">
            {report.status}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Environment
          </p>
          <p className="mt-2 text-xl font-bold text-slate-900">
            {report.environment}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            API Latency
          </p>
          <p className="mt-2 text-xl font-bold text-slate-900">
            {report.upstream.latencyMs} ms
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Upstream HTTP
          </p>
          <p className="mt-2 text-xl font-bold text-slate-900">
            {report.upstream.httpStatus ?? "Unavailable"}
          </p>
        </div>
      </section>

      <section
        aria-label="Fetched upstream data"
        className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Upstream Data Check: {report.upstream.name}
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-500">Configured Base URL</dt>
            <dd className="mt-1 break-all font-mono text-xs text-slate-800 sm:text-sm">
              {report.upstream.endpoint}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Checked At (UTC)</dt>
            <dd className="mt-1 font-mono text-xs text-slate-800 sm:text-sm">
              {report.timestamp}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Sample Fetched Title</dt>
            <dd className="mt-1 text-slate-800">
              {report.upstream.sampleTitle ?? "Using local fallback catalog"}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Matching Records</dt>
            <dd className="mt-1 text-slate-800">
              {report.upstream.numFound !== null
                ? report.upstream.numFound.toLocaleString("en-US")
                : "N/A"}
            </dd>
          </div>
        </dl>

        {report.upstream.error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            {report.upstream.error} — the app stays functional using the curated fallback catalog.
          </p>
        )}

        <p className="mt-4 text-xs text-slate-500">
          JSON endpoint:{" "}
          <Link href="/api/health" className="font-medium text-brand-600 hover:underline">
            /api/health
          </Link>
        </p>
      </section>

      <section
        aria-label="Routed application screens"
        className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Spec Routes Inventory
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="pb-2 pr-4 font-medium">Route</th>
                <th className="pb-2 pr-4 font-medium">Screen</th>
                <th className="pb-2 font-medium">Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.routes.map((route) => (
                <tr key={route.path}>
                  <td className="py-2.5 pr-4">
                    <Link
                      href={route.path}
                      className="font-mono text-xs font-medium text-brand-600 hover:underline sm:text-sm"
                    >
                      {route.path}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-700">{route.label}</td>
                  <td className="py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        route.renderMode === "Server Component"
                          ? "bg-brand-50 text-brand-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {route.renderMode}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
