/** Facts about the site and its publisher. One place, used by pages, metadata and legal text. */
export const SITE = {
  name: "My Expenses Book",
  url: "https://meb.terhubung.app",
  description:
    "Scan receipts into searchable expense records. Private and offline: everything stays on your phone, with no account, no ads and no tracking.",
  contactEmail: "halo@terhubung.app",
  legalEntity: "PT Terhubung Lebih Lagi",
  country: "Indonesia",
} as const;

/**
 * Share image (`src/app/opengraph-image.png`). Every layout or page that sets `openGraph` must list it: its own
 * `openGraph` replaces the image that Next.js adds from the file.
 */
export const SHARE_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, type: "image/png" } as const;

/**
 * Registered office of PT Terhubung Lebih Lagi (from its NIB); the Terms append ", Indonesia".
 * COMPANY_CITY names the District Court for disputes.
 */
export const COMPANY_ADDRESS =
  "Jl. Antapani City Mas IV No. 40, Antapani Kidul, Antapani, Bandung, West Java 40291";
export const COMPANY_CITY = "Bandung";

/**
 * Store listing URLs. `null` means "not launched yet": the site then shows a
 * plain "Coming soon" text line and no badge (the official badges may not be
 * greyed out or altered). At launch, replace each `null` with the listing URL
 * and add the official badge files below to `public/badges/`.
 */
export const STORE_LINKS: { appStore: string | null; googlePlay: string | null } = {
  appStore: null,
  googlePlay: "https://play.google.com/store/apps/details?id=com.terhubung.myexpensesbook",
};

/** Official badge artwork, supplied by the owner. Required once the matching STORE_LINKS entry is set. */
export const STORE_BADGE_FILES = {
  appStore: "/badges/app-store.svg",
  googlePlay: "/badges/google-play.png",
} as const;

/** Google Play URL with a campaign name. Play Console then counts installs per page; it identifies no visitor. */
export function playLink(url: string | null, campaign: string): string | null {
  if (!url) return null;
  return `${url}&referrer=${encodeURIComponent(`utm_source=website&utm_campaign=${campaign}`)}`;
}
