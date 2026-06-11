import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { BookOpen, PlusCircle } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Digital Roznamcha — Daily Shop Ledger" },
      { name: "description", content: "A simple digital ledger to record daily Wasooli and Adagi transactions." },
      { property: "og:title", content: "Digital Roznamcha" },
      { property: "og:description", content: "A simple digital ledger for shopkeepers." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen bg-background px-5 py-10 flex flex-col">
      <div className="mx-auto w-full max-w-md flex-1 flex flex-col">
        <header className="text-center pt-8 pb-12">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Digital Roznamcha
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your daily shop ledger — fast and simple.
          </p>
        </header>

        <div className="flex flex-col gap-4 mt-auto mb-auto">
          <Link
            to="/add"
            className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:shadow-md active:scale-[0.98] flex items-center gap-4 min-h-[88px]"
          >
            <div className="size-14 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
              <PlusCircle className="size-7" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-semibold text-foreground">Add Entry</div>
              <div className="text-sm text-muted-foreground">Record a new transaction</div>
            </div>
          </Link>

          <Link
            to="/view"
            className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:shadow-md active:scale-[0.98] flex items-center gap-4 min-h-[88px]"
          >
            <div className="size-14 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center">
              <BookOpen className="size-7" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-semibold text-foreground">View Roznamcha</div>
              <div className="text-sm text-muted-foreground">Search entries by date</div>
            </div>
          </Link>
        </div>

        <footer className="pt-10 text-center text-xs text-muted-foreground">
          Data is saved on this device only.
        </footer>
      </div>
    </main>
  );
}
