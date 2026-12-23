import { Section } from "./Section";
import styles from "./Steps.module.css";

type StepsContent = { id: string; title: string; items: { name: string; body: string }[] };

/** Numbered steps, one column on phones and one row on wide screens. */
export function Steps({ content }: { content: StepsContent }) {
  return (
    <Section id={content.id} title={content.title}>
      <ol className={styles.list}>
        {content.items.map((item) => (
          <li className={styles.item} key={item.name}>
            <h3>{item.name}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
