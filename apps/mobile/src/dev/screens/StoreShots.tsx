// Dev-only: myexpensesbook://dev/store-shots?lang=<en|id|es|pt-BR|de|fr>&photo=<url>&w=<px>&h=<px>&then=<home|review|stats|trip>
// Seeds the store-screenshot data for one language (refuses on a database with real receipts),
// sets language, home currency and a finished onboarding, attaches the review draft's photo
// (fetched from `photo`, e.g. a local http server), pins the dev clock to `today`, then opens Home.
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { setDevClock } from "@/dates/clock";
import { useDb } from "@/db/DatabaseProvider";
import { createPage } from "@/db/repositories/pages";
import { SHOT_LANGS, seedStoreShots, shotClock, STORE_SHOTS, type ShotLang } from "@/dev/storeShots";
import { useImageStore } from "@/images/ImageStoreProvider";
import { usePrefs } from "@/prefs/PrefsProvider";

export default function StoreShots() {
  const { lang, photo, w, h, today, then } = useLocalSearchParams<{
    lang?: string;
    photo?: string;
    w?: string;
    h?: string;
    today?: string;
    then?: string;
  }>();
  const db = useDb();
  const images = useImageStore();
  const prefs = usePrefs();
  const [error, setError] = useState<string | null>(null);
  const l = (SHOT_LANGS as readonly string[]).includes(lang ?? "") ? (lang as ShotLang) : null;

  useEffect(() => {
    if (!l) return;
    (async () => {
      const set = STORE_SHOTS[l];
      const day = today ?? new Date().toISOString().slice(0, 10);
      // Pin the app clock to the seeded day, so Home and Stats show that month on any capture date.
      if (today) setDevClock(shotClock(l, today, Date.now()));
      const { draftId, tripId } = seedStoreShots(db, l, day);
      if (photo) {
        const bytes = new Uint8Array(await (await fetch(photo)).arrayBuffer());
        const path = await images.importPage(bytes);
        createPage(db, { receiptId: draftId, pageIndex: 0, imagePath: path, thumbPath: null, width: Number(w) || 1080, height: Number(h) || 1600, dhash: null });
      }
      prefs.set("language", set.language);
      prefs.set("homeCurrency", set.home);
      prefs.set("onboardingStep", "done");
      prefs.set("guideSeen", true);
      prefs.set("lockEnabled", false);
      prefs.set("receiptsSinceBackup", 0);
      console.log("STORE_SHOTS_DONE " + l);
      router.replace("/");
      // The screen to capture next, opened directly: taps on a slow simulator are unreliable.
      const next: Record<string, Href> = {
        review: { pathname: "/review/[id]", params: { id: draftId } } as unknown as Href,
        stats: "/stats" as Href,
        trip: { pathname: "/folder/[id]", params: { id: tripId } } as unknown as Href,
      };
      if (then && next[then]) setTimeout(() => router.push(next[then]!), 400);
    })().catch((e: unknown) => {
      console.log("STORE_SHOTS_FAILED " + String(e));
      setError(String(e));
    });
  }, [db, images, prefs, l, photo, w, h, today, then]);

  return (
    <View style={{ padding: 24, paddingTop: 80 }}>
      <Text>{`Store shots: ${!l ? `unknown lang: ${lang}` : (error ?? "seeding…")}`}</Text>
    </View>
  );
}
