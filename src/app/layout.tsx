import type { Metadata, Viewport } from "next";
import { getSiteSettings } from "@/lib/data/site";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F9F6F0",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl =
    settings.canonical_base_url ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://sagasraa.example.com";
  const isStagingNoIndex = process.env.NEXT_PUBLIC_STAGING_NOINDEX === "true";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.default_seo_title,
      template: `%s | ${settings.brand_name}`,
    },
    description: settings.default_seo_description,
    icons: {
      icon: "/favicon.svg",
    },
    robots: isStagingNoIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: settings.brand_name,
      title: settings.default_seo_title,
      description: settings.default_seo_description,
      images: [
        {
          url: "/images/sagasraa/banquet-hall-wide-stage.webp",
          width: 1280,
          height: 960,
          alt: "Sagasraa Main Banquet Hall interior view",
        },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const tokens = settings.theme_tokens;

  const customVars: React.CSSProperties = {
    ...(tokens.ivory ? { ["--bg" as string]: tokens.ivory } : {}),
    ...(tokens.porcelain ? { ["--bg-raised" as string]: tokens.porcelain } : {}),
    ...(tokens.linen ? { ["--bg-alt" as string]: tokens.linen } : {}),
    ...(tokens.charcoal ? { ["--ink" as string]: tokens.charcoal } : {}),
  };

  return (
    <html lang="en" style={customVars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400..700;1,400..700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-ivory font-sans text-charcoal antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-champagne-mist"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
