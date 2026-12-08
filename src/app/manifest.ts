import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sagasraa — Stay & Banquet",
    short_name: "Sagasraa",
    description:
      "Boutique hospitality destination with 10 guest rooms and an architectural banquet hall.",
    start_url: "/",
    display: "standalone",
    background_color: "#F9F6F0",
    theme_color: "#F9F6F0",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
