import Link from "next/link";
import { privacyPromise } from "@/content/landing";
import { Section } from "./Section";
import styles from "./PrivacyReceipt.module.css";

/** The privacy promise, with the zero-total till receipt. */
export function PrivacyReceipt({ content = privacyPromise }: { content?: typeof privacyPromise }) {
  const { receipt } = content;
  return (
    <Section id={content.id} title={content.title}>
      <div className={styles.split}>
        <div className={styles.text}>
          <p className="lead">{content.body}</p>
          <h3>{content.networkTitle}</h3>
          <ol>
            {content.network.map((item) => (
              <li key={item.name}>
                <strong>{item.name}</strong> {item.body}
              </li>
            ))}
          </ol>
          <p>
            <Link href={content.linkHref}>{content.linkLabel}</Link>
          </p>
        </div>
        <aside className={styles.paper} aria-label={receipt.heading}>
          <h3>{receipt.heading}</h3>
          <dl className={`${styles.rows} figures`}>
            {receipt.rows.map((row) => (
              <div className={styles.row} key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
            <div className={`${styles.row} ${styles.total}`}>
              <dt>{receipt.totalLabel}</dt>
              <dd>{receipt.totalValue}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </Section>
  );
}
