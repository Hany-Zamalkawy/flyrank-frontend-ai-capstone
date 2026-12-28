import { Suspense } from "react";
import { HomeView } from "@/features/home/HomeView";

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-6 py-10">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        </main>
      }
    >
      <HomeView />
    </Suspense>
  );
}
