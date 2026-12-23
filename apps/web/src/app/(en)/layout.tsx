import "@/app/globals.css";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { SHARE_IMAGE, SITE } from "@/config/site";
import { siteViewport } from "@/config/viewport";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: receipts into expenses, on your phone`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, locale: "en", url: "/", images: [SHARE_IMAGE] },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport = siteViewport;

export default function EnglishLayout({ children }: LayoutProps<"/">) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
