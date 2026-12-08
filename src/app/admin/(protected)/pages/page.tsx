import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllPages } from "@/lib/data/pages";
import { Badge } from "@/components/ui/Badge";

export default async function AdminPagesListPage() {
  const pages = await getAllPages();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">CONTENT MANAGEMENT</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Pages &amp; Sections
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Select a page to edit headlines, body copy, button links, photographs, section
          order, and publish status.
        </p>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-porcelain shadow-soft">
        {pages.map((page) => (
          <div
            key={page.id}
            className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-3">
                <h2 className="font-display text-2xl font-medium text-charcoal">
                  {page.title}
                </h2>
                <Badge tone={page.status === "published" ? "success" : "warning"}>
                  {page.status}
                </Badge>
              </div>
              <p className="mt-0.5 font-mono text-xs text-taupe">
                /{page.slug === "home" ? "" : page.slug}
              </p>
            </div>
            <Link
              href={`/admin/pages/${page.slug}`}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-control border border-border bg-ivory px-4 text-xs font-semibold text-charcoal hover:border-bronze hover:text-bronze-deep"
            >
              <span>Edit Page</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
