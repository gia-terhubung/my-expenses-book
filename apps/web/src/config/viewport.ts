import type { Viewport } from "next";

/** Browser bar colour, the slip green in light and dark. Re-exported by every root layout. */
export const siteViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1F5C4C" },
    { media: "(prefers-color-scheme: dark)", color: "#163F34" },
  ],
};
