# German and French Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the app UI, OCR language pinning and both store listings in German (`de`) and French (`fr`).

**Architecture:** Two new bundled i18next JSON files next to the existing four; the `Language` union and every per-language table gain `de`/`fr`. The store side reuses the existing pipeline (dev store-shot data → simulator/adb captures → `render-html.sh` → `check.sh`) with two more languages.

**Tech Stack:** Expo SDK 58, i18next/react-i18next, Jest, bash + Swift store tools, iOS simulators, adb.

**Spec:** `docs/superpowers/specs/2026-12-02-german-french-design.md`

## Global Constraints

- Language codes `de`, `fr`; store locales `de-DE`, `fr-FR` only.
- Picker names "Deutsch", "Français".
- English stays the fallback; the four existing languages and their screenshots must not change.
- Screenshot data: invented shops only, no real brands, no real receipts. Home currency EUR for both; the trip folder uses a non-EUR currency.
- Translations flagged for native review (add to `docs/store/submission-checklist.md`).

## Review Focus

1. German compounds overflowing buttons, tab labels, side rail, Duo layouts → text wraps or fits, never clips. Pinned by Task 5 visual pass on every captured screen.
2. Device locale `de-AT`, `de-CH`, `fr-CA`, `fr-BE`, Android legacy `fr_FR` underscore → resolves to `de`/`fr`. Test in Task 2.
3. Placeholders `{{x}}` dropped or renamed in translation → runtime shows raw key text. Covered by the existing placeholder test, extended in Task 1.
4. Amount entry in de/fr uses comma decimals ("12,50") → parsed to 1250 minor units. Test in Task 2.
5. A capture script language table missing `de`/`fr` (search query, simulator locale) → script aborts or searches an empty term. Covered by `capture-ios.sh --self-test` in Task 3.

---

### Task 1: German and French strings

**Files:**
- Create: `apps/mobile/src/i18n/locales/de.json`, `apps/mobile/src/i18n/locales/fr.json`
- Modify: `apps/mobile/src/i18n/locales.test.ts`

**Interfaces:**
- Produces: `de.json`, `fr.json` with exactly `en.json`'s key set (576 keys), same `{{placeholders}}`.

- [ ] **Step 1:** Add `de` and `fr` to the three `it.each` tables and the placeholder loop in `locales.test.ts`.
- [ ] **Step 2:** Run `npx jest src/i18n/locales.test.ts` → FAIL (cannot find `./locales/de.json`).
- [ ] **Step 3:** Write both files, translated from `en.json`. Formal register: German "Sie", French "vous". Keep brand "My Expenses Book" untranslated.
- [ ] **Step 4:** Run the same command → PASS.
- [ ] **Step 5:** Commit `feat(i18n): German and French strings`.

### Task 2: Wire de/fr into the app

**Files:**
- Modify: `apps/mobile/src/prefs/prefs.ts:3`, `src/i18n/resolve.ts`, `src/i18n/index.ts`, `src/components/LanguagePicker.tsx`, `src/ocr/languages.ts`, `src/review/form.ts:81` (comment)
- Test: `src/i18n/resolve.test.ts`, `src/ocr/*.test.ts` (existing OCR languages test, or create `src/ocr/languages.test.ts`), `src/review/form.test.ts`

**Interfaces:**
- Produces: `type Language = "en" | "id" | "es" | "pt-BR" | "de" | "fr"`; `SUPPORTED_LANGUAGES` = `["en","id","es","pt-BR","de","fr"]`; `VISION_CODE.de = "de-DE"`, `VISION_CODE.fr = "fr-FR"`.

- [ ] **Step 1: Failing tests:**
  - `resolveLanguage([{languageTag:"de-AT",languageCode:"de"}]) === "de"`; `de-CH` → `de`; `fr-CA` → `fr`; `fr_BE` with `languageCode:null` → `fr`; `[{languageTag:"it-IT",languageCode:"it"}]` → `en`.
  - `OCR_LANGUAGES("de")` equals `["id-ID","en-US","de-DE"]`; `OCR_LANGUAGES("fr")` equals `["id-ID","en-US","fr-FR"]`.
  - Amount parsing: the form's parse of `"12,50"` with currency `EUR` in locale `de` gives `1250`; `amountText(1250,"EUR","fr")` is `"12,5"` per existing zero-trim rule (match whatever the es test asserts for the same input).
- [ ] **Step 2:** Run `npx jest src/i18n src/ocr src/review` → FAIL.
- [ ] **Step 3:** Implement: union, list, `matchLocale` (`de` → `de`, `fr` → `fr`), resources in `initI18n`, `LANGUAGE_NAMES`, `VISION_CODE`.
- [ ] **Step 4:** Run `npx jest` (whole suite) and `npx tsc --noEmit` → PASS, no type errors (every `Record<Language, …>` now needs de/fr, which `tsc` surfaces).
- [ ] **Step 5:** Commit `feat(i18n): German and French in the app`.

### Task 3: Store-shot data and tools for de/fr

**Files:**
- Modify: `apps/mobile/src/dev/storeShots.ts` (`SHOT_LANGS`, two new `ShotSet`s, `OFFSET` for new zones), `src/dev/storeShotSlips.json`, `src/dev/screens/StoreShots.tsx:1` (comment)
- Modify: `store/screenshots/captions.json`, `private-receipt.json`, `zero-receipt.json`
- Modify: `store/screenshots/tools/capture-ios.sh:56-58`, `capture-android.sh:42`, `check.sh:11`, `render-html.sh:14`, `test-render.sh` (language loops)
- Create: `store/screenshots/out/photos/de.jpg`, `fr.jpg` (not in git; built by `receipt-photo.swift`)

**Interfaces:**
- Consumes: `Language` from Task 2.
- Produces: store-shot deep link accepts `lang=de|fr`; `captions.json[slide].de/fr` for all 9 keys.

- [ ] **Step 1:** Add `de`/`fr` to `SHOT_LANGS` and write both `ShotSet`s: 10 month receipts, a trip folder (non-EUR, 7 receipts incl. one `lodging`), a home project, a groceries draft. Slip lines in local format (comma decimals; German `MwSt`/`Summe`, French `TVA`/`TOTAL TTC`) so the parser reads the draft total.
- [ ] **Step 2:** Run `npx jest src/dev src/parsing` and `npx tsc --noEmit` → PASS. If a store-shot parse test exists, the de/fr slips must parse to the draft total.
- [ ] **Step 3:** Add de/fr to the three JSONs and every tool language table. Search queries: `de` → `bäckerei`-style term matching a seeded merchant, `fr` → `boulangerie`-style term matching a seeded merchant. Simulator locale: `de) LOC=de_DE; L1=de-DE`, `fr) LOC=fr_FR; L1=fr-FR`.
- [ ] **Step 4:** Run `tools/capture-ios.sh --self-test`, `tools/capture-android.sh --self-test`, `tools/test-render.sh` → all pass.
- [ ] **Step 5:** Build photos: `swift tools/receipt-photo.swift ../../apps/mobile/src/dev/storeShotSlips.json de out/photos/de.jpg` (and `fr`).
- [ ] **Step 6:** Commit `feat(store): German and French screenshot data and tools`.

### Task 4: Store and web text

**Files:**
- Modify: `apps/mobile/store.config.json` (add `de-DE`, `fr-FR` under `apple.info`), `docs/store/play-listing.md` (two sections), `docs/store/submit-screenshots-and-languages.md` (six languages), `docs/store/submission-checklist.md` (native review item for de/fr)
- Modify: the web landing languages sentence (in `apps/web/src/content/`) and its test if it asserts the text

- [ ] **Step 1:** Write App Store text per locale: title, subtitle ≤30 chars, description, keywords (total ≤100 chars joined with commas), same URLs as `en-US`.
- [ ] **Step 2:** Write Play text: app name ≤30, short description ≤80, full description ≤4000.
- [ ] **Step 3:** Verify lengths with a one-off `python3` check; run `npm test` in `apps/web` → PASS.
- [ ] **Step 4:** Commit `docs(store): German and French listings`.

### Task 5: iOS captures (iPhone, iPad, Duo outer, Duo inner)

**Files:**
- Create: `store/screenshots/raw/{iphone,ipad,duo-outer,duo-inner}/{de,fr}/*.png`
- Modify: `store/screenshots/marks.json` (8 new keys)

- [ ] **Step 1:** Start Metro (`npx expo start --dev-client`, log to a file) and the photo server on :8099.
- [ ] **Step 2:** For each simulator (iPhone 18 Pro Max, iPad Pro 13-inch (M5), iPhone Duo outer, iPhone Duo inner): boot, `status_bar override --time "9:41"`, source its `.env`, run `capture-ios.sh <udid> de raw/<dev>/de <log>`, then `fr`.
- [ ] **Step 3:** Look at every raw: German/French text fits, no clipping, no dev overlay, totals and dates in local format. Fix overflow in app code (wrap or shrink) and re-shoot only the affected screens with `SHOTS=`.
- [ ] **Step 4:** Add marks with `tools/find-marks.swift` (header has usage) for each `<dev>/de` and `<dev>/fr` that has a scan slide.
- [ ] **Step 5:** `tools/render-html.sh de fr`, feature graphics per Rebuilding step 7, then `tools/check.sh` → `ok` for all iOS targets (Play phone missing until Task 6 is expected).
- [ ] **Step 6:** Commit raws, `marks.json` and any overflow fixes: `feat(store): German and French iOS screenshots`.

### Task 6: Redmi captures (needs the owner's phone)

- [ ] **Step 1:** Owner plugs in the Redmi; run `capture-android.sh <serial> de raw/redmi/de <log>`, then `fr`.
- [ ] **Step 2:** Review raws as in Task 5 Step 3.
- [ ] **Step 3:** `ONLY=play/phone tools/render-html.sh de fr`, `tools/check.sh` → `ok`.
- [ ] **Step 4:** Commit `feat(store): German and French Play phone screenshots`; push to main.
