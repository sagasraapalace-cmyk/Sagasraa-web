import React from "react";
import type { MediaAsset, PageSection, SiteSettings } from "@/types/database";
import { buildMediaLookup } from "@/lib/data/media";
import { HeroSection } from "./HeroSection";
import { EditorialIntroSection } from "./EditorialIntroSection";
import { BanquetPreviewSection } from "./BanquetPreviewSection";
import { RoomsPreviewSection } from "./RoomsPreviewSection";
import { VipLoungeSection } from "./VipLoungeSection";
import { AtmosphericInterlude } from "./AtmosphericInterlude";
import { GalleryPreviewSection } from "./GalleryPreviewSection";
import { DualEnquiryCtaSection } from "./DualEnquiryCtaSection";

interface SectionRendererProps {
  sections: PageSection[];
  assets: MediaAsset[];
  settings: SiteSettings;
  useDraft?: boolean;
}

export function SectionRenderer({
  sections,
  assets,
  settings,
  useDraft = false,
}: SectionRendererProps) {
  const { byId, bySlug } = buildMediaLookup(assets);

  const resolveMedia = (id?: string | null, slug?: string | null) => {
    if (id && byId.has(id)) return byId.get(id);
    if (slug && bySlug.has(slug)) return bySlug.get(slug);
    return undefined;
  };

  return (
    <>
      {sections.map((section) => {
        if (!useDraft && !section.is_visible) return null;
        const content = useDraft
          ? section.draft_content
          : (section.published_content ?? section.draft_content);

        const primaryMedia = resolveMedia(
          section.primary_media_id,
          content.primaryMediaSlug
        );
        const secondaryMedia = resolveMedia(
          section.secondary_media_id,
          content.secondaryMediaSlug
        );

        switch (section.section_type) {
          case "hero":
            return (
              <HeroSection
                key={section.id}
                content={content}
                media={primaryMedia}
              />
            );
          case "editorial_intro":
            return (
              <EditorialIntroSection
                key={section.id}
                content={content}
                primaryMedia={primaryMedia}
                secondaryMedia={secondaryMedia}
              />
            );
          case "banquet_preview":
            return (
              <BanquetPreviewSection
                key={section.id}
                content={content}
                primaryMedia={primaryMedia}
                secondaryMedia={secondaryMedia}
                assets={assets}
              />
            );
          case "rooms_preview":
            return (
              <RoomsPreviewSection
                key={section.id}
                content={content}
                primaryMedia={primaryMedia}
                totalGuestRooms={settings.total_guest_rooms}
              />
            );
          case "vip_lounge":
            return (
              <React.Fragment key={section.id}>
                <VipLoungeSection
                  content={content}
                  primaryMedia={primaryMedia}
                  secondaryMedia={secondaryMedia}
                />
                <AtmosphericInterlude
                  media={bySlug.get("banquet-doors-closed")}
                />
              </React.Fragment>
            );
          case "gallery_preview":
            return (
              <GalleryPreviewSection
                key={section.id}
                content={content}
                assets={assets}
              />
            );
          case "dual_enquiry_cta":
            return (
              <DualEnquiryCtaSection
                key={section.id}
                content={content}
                totalGuestRooms={settings.total_guest_rooms}
              />
            );
          case "rich_text":
            return (
              <section key={section.id} className="section-padding bg-ivory">
                <div className="editorial-container max-w-3xl space-y-4">
                  {content.eyebrow && <p className="eyebrow-label">{content.eyebrow}</p>}
                  {content.heading && (
                    <h2 className="font-display text-4xl font-medium text-charcoal">
                      {content.heading}
                    </h2>
                  )}
                  {content.body && (
                    <p className="prose-measure whitespace-pre-line font-sans text-base leading-relaxed text-graphite">
                      {content.body}
                    </p>
                  )}
                </div>
              </section>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
