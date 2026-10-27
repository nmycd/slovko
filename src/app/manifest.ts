import type { MetadataRoute } from "next";

// The web app manifest: lets phones and desktop browsers install Slovko as an app
// (Add to Home Screen). It opens on the learning path, which also works offline once
// visited (public/sw.js); the landing page would only redirect a signed-in learner
// there. Icons and launch screens: `npm run app:assets`.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Slovko",
    short_name: "Slovko",
    description: "Learn Slovak with short, playful lessons, real voice audio and speaking practice.",
    start_url: "/learn",
    scope: "/",
    display: "standalone",
    background_color: "#fbf8f1",
    theme_color: "#fbf8f1",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // The S sits inside Android's safe zone, so the same picture can be cut to any shape.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
