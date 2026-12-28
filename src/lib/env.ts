/**
 * Typed accessors for non-secret public environment variables.
 * Never add private API keys or credentials to this module.
 */
export const publicEnv = {
  appName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "BookShelf",
  appEnv:
    process.env.NEXT_PUBLIC_APP_ENV?.trim() ||
    process.env.VERCEL_ENV?.trim() ||
    process.env.NODE_ENV ||
    "development",
  booksApiUrl: (
    process.env.NEXT_PUBLIC_BOOKS_API_URL?.trim() || "https://openlibrary.org"
  ).replace(/\/+$/, ""),
} as const;
