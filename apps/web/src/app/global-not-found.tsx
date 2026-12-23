import "@/app/globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { PageSlip } from "@/components/PageSlip";
import { SiteShell } from "@/components/SiteShell";
import { SITE } from "@/config/site";
import { siteViewport } from "@/config/viewport";
import { notFound } from "@/content/landing";
import styles from "./global-not-found.module.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: `Page not found | ${SITE.name}`,
  applicationName: SITE.name,
};

export const viewport = siteViewport;

/** The site has one root layout per language, so the 404 page brings its own document. */
export default function GlobalNotFound() {
  return (
    <SiteShell lang="en">
      <PageSlip title={notFound.title} lead={notFound.lead}>
        <p className={styles.link}>
          <Link href="/">{notFound.linkLabel}</Link>
        </p>
      </PageSlip>
    </SiteShell>
  );
}
