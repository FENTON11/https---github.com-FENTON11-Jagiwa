import { Building2, LoaderCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function WorkspaceLoading() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-background px-4 py-10"
      aria-busy="true"
    >
      <section
        className="w-full max-w-2xl"
        role="status"
        aria-live="polite"
        aria-label="Opening your workspace"
      >
        <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="size-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-primary">
                Jagiwa workspace
              </p>
              <h1 className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
                Getting your workspace ready
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                We&apos;re checking your organization and opening the right
                dashboard. This should only take a moment.
              </p>
            </div>
            <LoaderCircle
              className="mt-1 size-5 shrink-0 animate-spin text-primary"
              aria-hidden="true"
            />
          </div>

          <div
            className="mt-8 grid gap-4 sm:grid-cols-3"
            aria-hidden="true"
          >
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <Skeleton
            className="mt-4 h-40 rounded-xl"
            aria-hidden="true"
          />
        </div>
      </section>
    </main>
  );
}
