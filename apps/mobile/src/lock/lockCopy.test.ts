import { i18n, initI18n } from "@/i18n";
import type { Language } from "@/prefs/prefs";

import { lockCopyContext } from "./lockCopy";

const LANGS: Language[] = ["en", "id", "es", "pt-BR", "de", "fr"];
const KEYS = ["onboarding.lockHint", "settings.lockReason.not_enrolled"];

describe("lock copy", () => {
  it.each(LANGS)("%s: Android names no Apple feature and has its own wording", (lang) => {
    initI18n(lang);
    for (const key of KEYS) {
      const android = i18n.t(key, { context: lockCopyContext("android") });
      expect(android).not.toMatch(/Face ID|Touch ID/);
      expect(android).not.toBe(i18n.t(key));
      expect(android).not.toBe(key);
    }
  });

  it("iOS keeps Face ID", () => {
    initI18n("en");
    expect(lockCopyContext("ios")).toBeUndefined();
    expect(i18n.t("onboarding.lockHint", { context: lockCopyContext("ios") })).toContain("Face ID");
  });
});
