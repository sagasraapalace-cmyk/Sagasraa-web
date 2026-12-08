import React from "react";
import { getAdminEnquiries } from "@/lib/data/enquiries";
import { Badge } from "@/components/ui/Badge";

export default async function AdminEnquiriesPage() {
  const enquiries = await getAdminEnquiries();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">PRIVATE RECORDS (RLS PROTECTED)</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          Enquiry Log
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Visible exclusively to approved administrators. Displays all guest queries
          submitted through the room and banquet enquiry sections.
        </p>
      </div>

      {enquiries.length === 0 ? (
        <div className="rounded-card border border-border bg-porcelain p-8 text-center text-sm text-taupe">
          No stored enquiries yet. Queries sent via the Query Section appear here
          immediately.
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-porcelain shadow-soft">
          {enquiries.map((item) => {
            const payload = (item.payload ?? {}) as Record<string, unknown>;
            const entries = Object.entries(payload).filter(
              ([, val]) => val !== undefined && val !== null && String(val).trim() !== ""
            );
            return (
              <div key={item.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <p className="font-sans text-sm font-semibold text-charcoal">
                      {item.guest_name}
                    </p>
                    <Badge tone={item.enquiry_type === "banquet" ? "warning" : "neutral"}>
                      {item.enquiry_type}
                    </Badge>
                  </div>
                  <span className="text-xs text-taupe tabular-figures">
                    {new Date(item.created_at).toLocaleString("en-IN")}
                  </span>
                </div>
                {entries.length > 0 && (
                  <dl className="grid grid-cols-1 gap-x-6 gap-y-2 rounded-control bg-linen/70 p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                    {entries.map(([key, val]) => (
                      <div key={key} className="space-y-0.5">
                        <dt className="font-sans uppercase tracking-wider text-taupe">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </dt>
                        <dd className="font-sans font-medium text-charcoal break-words">
                          {String(val)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
