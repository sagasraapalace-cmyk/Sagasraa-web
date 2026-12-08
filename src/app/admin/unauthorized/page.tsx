import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function AdminUnauthorizedPage() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-ivory px-4"
    >
      <div className="max-w-md rounded-card border border-border bg-porcelain p-8 text-center shadow-soft space-y-4">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-brand bg-status-error/10 text-status-error">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-medium text-charcoal">
          Administrator Access Required
        </h1>
        <p className="font-sans text-sm text-graphite">
          Your account is signed in, but it does not have an active role in the
          Sagasraa <code className="font-mono text-xs">admin_profiles</code> allowlist.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-control bg-bronze px-5 text-sm font-semibold text-porcelain hover:bg-bronze-deep"
          >
            Return to Website
          </Link>
        </div>
      </div>
    </main>
  );
}
