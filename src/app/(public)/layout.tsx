import React from "react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { FloatingConcierge } from "@/components/public/FloatingConcierge";
import { MobileQuickActionBar } from "@/components/public/MobileQuickActionBar";
import { EditorialCurtain } from "@/components/public/EditorialCurtain";
import { GoldCursorHalo } from "@/components/public/GoldCursorHalo";
import { getSiteSettings } from "@/lib/data/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Hello Sagasraa Team, I would like to make an enquiry."
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-ivory">
      <EditorialCurtain brandName={settings.brand_name} />
      {/* Subtle tactile limestone paper-grain overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-50 opacity-[0.028] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
        aria-hidden="true"
      />
      <SiteHeader
        brandName={settings.brand_name}
        navItems={settings.navigation_items}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <div className="h-20 md:hidden" aria-hidden="true" />
      <FloatingConcierge whatsappUrl={whatsappUrl} />
      <MobileQuickActionBar whatsappUrl={whatsappUrl} />
      <GoldCursorHalo />
    </div>
  );
}
