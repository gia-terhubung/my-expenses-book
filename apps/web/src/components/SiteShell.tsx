import { Bricolage_Grotesque } from "next/font/google";
import type { ReactNode } from "react";
import { chrome, type Lang } from "@/content/chrome";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Downloaded at build time and served from this site; no request goes to Google at runtime. */
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
  variable: "--font-display",
});

/**
 * The whole document around a page. Shared by the root layout of each language and the 404 page.
 * Each of those files imports `globals.css` as its first line: component styles must come after it to win.
 */
export function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={display.variable}>
      <body>
        <a className="skip-link" href="#content">
          {chrome[lang].skip}
        </a>
        <SiteHeader lang={lang} />
        <main id="content">{children}</main>
        <SiteFooter lang={lang} />
      </body>
    </html>
  );
}
