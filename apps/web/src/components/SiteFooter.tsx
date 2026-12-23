import Link from "next/link";
import { SITE } from "@/config/site";
import { chrome, type Lang } from "@/content/chrome";
import { LogoMark } from "./LogoMark";
import styles from "./SiteFooter.module.css";

export function SiteFooter({ lang = "en" }: { lang?: Lang }) {
  const text = chrome[lang];
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div>
          <p className={styles.brand}>
            <LogoMark size={28} />
            <span>{SITE.name}</span>
          </p>
          <p className="small muted">{text.madeBy(SITE.legalEntity, SITE.country)}</p>
        </div>
        <nav aria-label={text.footerNav}>
          <ul className={styles.links}>
            <li>
              <Link href="/privacy">{text.privacy}</Link>
            </li>
            <li>
              <Link href="/terms">{text.terms}</Link>
            </li>
            <li>
              <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
            </li>
            <li>
              <Link href={text.other.href} hrefLang={text.other.lang} lang={text.other.lang}>
                {text.other.label}
              </Link>
            </li>
          </ul>
        </nav>
        <p className={`small muted ${styles.note}`}>{text.noCookies}</p>
      </div>
    </footer>
  );
}
