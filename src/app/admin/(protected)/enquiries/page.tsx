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
          Visible exclusively to approved administrators. Enquiries are logged here only
          when <code className="font-mono text-xs">NEXT_PUBLIC_STORE_ENQUIRIES=true</code>.
        </p>
      </div>

      {enquiries.length === 0 ? (
        <div className="rounded-card border border-border bg-porcelain p-8 text-center text-sm text-taupe">
          No stored enquiries yet. Visitor enquiries open directly in WhatsApp by default.
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-porcelain shadow-soft">
          {enquiries.map((item) => (
            <div key={item.id} className="p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <p className="font-sans text-sm font-semibold text-charcoal">
                    {item.guest_name}
                  </p>
                  <Badge tone="neutral">{item.enquiry_type}</Badge>
                </div>
                <span className="text-xs text-taupe tabular-figures">
                  {new Date(item.created_at).toLocaleString("en-IN")}
                </span>
              </div>
              <pre className="overflow-x-auto rounded-control bg-linen/70 p-3 font-mono text-xs text-graphite">
                {JSON.stringify(item.payload, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
