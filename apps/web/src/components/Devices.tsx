import type { CSSProperties } from "react";
import { devices } from "@/content/landing";
import { SHOTS } from "@/content/screenshots";
import { PhoneShot } from "./PhoneShot";
import { Section } from "./Section";
import styles from "./Devices.module.css";

/**
 * The iPhone Duo folded and unfolded (held sideways). Both shots are at one scale, so sizing each column by
 * its screenshot width keeps the two screens at their true size against each other. On a narrow phone they
 * stack, and `--share` keeps the same proportion: the widest screen fills the row.
 */
export function Devices() {
  const columns = devices.shots.map((s) => `${SHOTS[s.shot].width}fr`).join(" ");
  const widest = Math.max(...devices.shots.map((s) => SHOTS[s.shot].width));
  return (
    <Section id={devices.id} title={devices.title} band>
      <p className={`lead ${styles.body}`}>{devices.body}</p>
      <div className={styles.pair} style={{ gridTemplateColumns: columns }}>
        {devices.shots.map((s) => (
          <figure
            className={styles.figure}
            key={s.shot}
            style={{ "--share": SHOTS[s.shot].width / widest } as CSSProperties}
          >
            <PhoneShot id={s.shot} fluid />
            <figcaption>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
