import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Dr. Zrinka K. Fidermuc Maler",
    short_name: "Dr. Zrinka",
    description:
      "Executive & Organizational Advisory, Author of The Hat & The Hill, and Keynote Speaker.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone", "minimal-ui"],
    orientation: "portrait-primary",
    background_color: "#f8f6f3",
    theme_color: "#f8f6f3",
    lang: "en",
    categories: ["business", "books", "education"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Strategic Conversation",
        short_name: "Book Call",
        description: "Request a private or organizational strategic conversation",
        url: "/strategic-conversation",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "The Journal",
        short_name: "Journal",
        description: "Read essays and reflections by Dr. Zrinka",
        url: "/journal",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Executive Advisory",
        short_name: "Advisory",
        description: "Explore private and organizational leadership advisory",
        url: "/advisory",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Events & Keynotes",
        short_name: "Events",
        description: "View upcoming talks, readings, and keynotes",
        url: "/events",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
