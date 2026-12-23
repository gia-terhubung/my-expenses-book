import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";
import { chrome, type Lang } from "@/content/chrome";
import styles from "./SiteHeader.module.css";

/** Top bar. It is slip green so that it joins the page's `PageSlip` directly below it. */
export function SiteHeader({ lang = "en" }: { lang?: Lang }) {
  const text = chrome[lang];
  return (
    <header className={`slip ${styles.header}`}>
      <div className={`container ${styles.row}`}>
        <Link href={text.home} className={styles.brand}>
          <Image src="/logo/meb-long-page.svg" alt="" width={36} height={36} className={styles.icon} loading="eager" />
          <span className={styles.name}>{SITE.name}</span>
        </Link>
        <nav aria-label={text.legalNav}>
          <ul className={styles.nav}>
            <li>
              <Link href="/privacy">{text.privacyShort}</Link>
            </li>
            <li>
              <Link href="/terms">{text.termsShort}</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
