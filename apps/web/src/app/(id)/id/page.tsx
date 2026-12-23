import type { Metadata } from "next";
import { PageSlip } from "@/components/PageSlip";
import { PhoneShot } from "@/components/PhoneShot";
import { PrivacyReceipt } from "@/components/PrivacyReceipt";
import { Section } from "@/components/Section";
import { Steps } from "@/components/Steps";
import { StoreBadges } from "@/components/StoreBadges";
import { playLink, SHARE_IMAGE, SITE, STORE_LINKS } from "@/config/site";
import { abroad, badges, closing, hero, local, meta, privacyPromise, steps } from "@/content/landing-id";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `${meta.title} | ${SITE.name}`,
  description: meta.description,
  alternates: { canonical: "/id" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "id_ID",
    url: "/id",
    title: meta.title,
    description: meta.description,
    images: [SHARE_IMAGE],
  },
};

const links = { ...STORE_LINKS, googlePlay: playLink(STORE_LINKS.googlePlay, "id-claim") };

export default function IndonesianClaimPage() {
  return (
    <>
      <PageSlip title={hero.title} lead={hero.lead} overhang aside={<PhoneShot id={hero.shot} eager />}>
        <StoreBadges links={links} text={badges} />
        <p className={`small slip-muted ${styles.note}`}>{hero.note}</p>
      </PageSlip>
      <Steps content={steps} />
      <Section id={local.id} title={local.title} band>
        <p className={`lead ${styles.text}`}>{local.body}</p>
      </Section>
      <Section id={abroad.id} title={abroad.title}>
        <div className={styles.split}>
          <p className={`lead ${styles.text}`}>{abroad.body}</p>
          <div className={styles.shot}>
            <PhoneShot id={abroad.shot} />
          </div>
        </div>
      </Section>
      <PrivacyReceipt content={privacyPromise} />
      <Section id={closing.id} title={closing.title} band>
        <p className={`lead ${styles.text}`}>{closing.body}</p>
        <StoreBadges links={links} text={badges} showSoon={false} />
      </Section>
    </>
  );
}
