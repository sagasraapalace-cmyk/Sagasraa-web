import React from "react";
import { getEnquirySettings, getSiteSettings } from "@/lib/data/site";
import { WhatsAppSettingsForm } from "@/components/admin/WhatsAppSettingsForm";

export default async function AdminWhatsAppPage() {
  const [site, enquiry] = await Promise.all([
    getSiteSettings(),
    getEnquirySettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">ENQUIRIES &amp; CONTACT</p>
        <h1 className="mt-1 font-display text-4xl font-medium text-charcoal">
          WhatsApp &amp; Contact Settings
        </h1>
        <p className="mt-1 font-sans text-sm text-graphite">
          Configure the official international WhatsApp destination number, fallback phone,
          verified property address, and prefilled room/event message templates.
        </p>
      </div>

      <WhatsAppSettingsForm initialSite={site} initialEnquiry={enquiry} />
    </div>
  );
}
