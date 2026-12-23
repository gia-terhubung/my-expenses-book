import "@/app/globals.css";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { SITE } from "@/config/site";
import { siteViewport } from "@/config/viewport";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport = siteViewport;

export default function IndonesianLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="id">{children}</SiteShell>;
}
