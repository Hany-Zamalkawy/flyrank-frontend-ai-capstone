import { publicEnv } from "@/lib/env";

export interface HealthReport {
  status: "ok" | "degraded";
  appName: string;
  environment: string;
  timestamp: string;
  upstream: {
    name: string;
    endpoint: string;
    reachable: boolean;
    httpStatus: number | null;
    latencyMs: number;
    sampleTitle: string | null;
    numFound: number | null;
    error: string | null;
  };
  routes: Array<{
    path: string;
    label: string;
    renderMode: "Server Component" | "Client Interactive";
  }>;
}

const APP_ROUTES: HealthReport["routes"] = [
  { path: "/", label: "Capstone Hub", renderMode: "Server Component" },
  { path: "/chat", label: "Streaming AI Chat", renderMode: "Client Interactive" },
  { path: "/playground", label: "A11y Playground", renderMode: "Client Interactive" },
  { path: "/buttons", label: "Buttons with a Brain", renderMode: "Client Interactive" },
  { path: "/3d", label: "3D Book Configurator", renderMode: "Client Interactive" },
  { path: "/books", label: "BookShelf Discovery", renderMode: "Client Interactive" },
  { path: "/books/clean-code", label: "Book Detail (Placeholder)", renderMode: "Server Component" },
  { path: "/favorites", label: "Reading List (Protected)", renderMode: "Client Interactive" },
  { path: "/auth", label: "Sign In / Register", renderMode: "Client Interactive" },
  { path: "/settings", label: "Settings (Skeleton)", renderMode: "Server Component" },
  { path: "/health", label: "Health Check", renderMode: "Server Component" },
];

export async function getHealthReport(): Promise<HealthReport> {
  const endpoint = `${publicEnv.booksApiUrl}/search.json?q=clean+code&limit=1&fields=title`;
  const startedAt = Date.now();

  let reachable = false;
  let httpStatus: number | null = null;
  let sampleTitle: string | null = null;
  let numFound: number | null = null;
  let error: string | null = null;

  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    httpStatus = response.status;

    if (!response.ok) {
      error = `Upstream responded with HTTP ${response.status}`;
    } else {
      const payload = (await response.json()) as {
        numFound?: number;
        docs?: Array<{ title?: string }>;
      };
      reachable = true;
      numFound = typeof payload.numFound === "number" ? payload.numFound : null;
      sampleTitle = payload.docs?.[0]?.title ?? null;
    }
  } catch (err) {
    error =
      err instanceof Error
        ? err.message
        : "Unable to reach upstream Open Library API.";
  }

  const latencyMs = Date.now() - startedAt;

  return {
    status: reachable ? "ok" : "degraded",
    appName: publicEnv.appName,
    environment: publicEnv.appEnv,
    timestamp: new Date().toISOString(),
    upstream: {
      name: "Open Library Search API",
      endpoint: publicEnv.booksApiUrl,
      reachable,
      httpStatus,
      latencyMs,
      sampleTitle,
      numFound,
      error,
    },
    routes: APP_ROUTES,
  };
}
