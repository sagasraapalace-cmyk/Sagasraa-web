"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Invalid administrator email or password.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Check ADMIN_EMAIL and ADMIN_PASSWORD in .env.local."
      );
      setLoading(false);
    }
  };

  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12"
    >
      <div className="w-full max-w-md space-y-6 rounded-card border border-border bg-porcelain p-8 shadow-elevated">
        <div className="space-y-2 text-center">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-brand bg-linen text-bronze-deep">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="eyebrow-label">SAGASRAA CMS</p>
          <h1 className="font-display text-3xl font-medium text-charcoal">
            Administrator Sign In
          </h1>
          <p className="font-sans text-xs text-taupe">
            Restricted to approved Sagasraa administrators.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Administrator Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@sagasraa.com"
          />
          <Input
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <p
              role="alert"
              className="rounded-control bg-status-error/10 p-3 text-sm font-medium text-status-error"
            >
              {error}
            </p>
          )}

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? "Signing in..." : "Sign In to Admin"}
          </Button>
        </form>

        <div className="border-t border-border pt-4 text-center">
          <Link
            href="/"
            className="font-sans text-xs font-medium text-graphite hover:text-bronze-deep"
          >
            &larr; Return to public website
          </Link>
        </div>
      </div>
    </main>
  );
}
