# German and French — design

Date: 2026-12-02. Status: approved by the owner ("ok A … just continue", 2026-12-02).

## Why

Market research (2026-12-02 conversation) showed the four current languages (en, id, es, pt-BR)
already cover the biggest download markets (India via English, Brazil, US, Indonesia, Latin
America, Spain). The app is free with a tip jar, so the next languages should reach people who
pay for budgeting apps: Germany (Finanzguru ~$175–241K/week) and France (Bankin' ~1.19M weekly
users, Finary up to $89K/week). Japanese is third but needs a second OCR model on Android, so it
is a separate project. Hindi is out (owner: "no need hindi").

## Goals

- The app UI fully in German (`de`) and French (`fr`), picked automatically from the device
  language and selectable in onboarding and Settings.
- Receipts read with the device language pinned for OCR (iOS Vision `de-DE`, `fr-FR`; Android's
  bundled Latin ML Kit model already reads both).
- Store listings in `de-DE` and `fr-FR`: App Store text (`store.config.json`), Play text
  (`docs/store/play-listing.md`), 8 screenshots per device set, Play feature graphic.
- The web landing's language sentence lists six languages.

## Non-goals

- Japanese, Hindi, French (Canada) or Swiss/Austrian German store locales.
- Native-speaker review (tracked as an open item, like id/es/pt-BR).
- Parser changes: `src/parsing/heuristics/keywords.ts` already knows `summe`, `gesamtbetrag`,
  `zwischensumme`, `mwst`, `betrag`, `ttc`, `à payer`, `montant`, `tva`, `rendu`, `ht`.

## Anti-goals

- Text that overflows or truncates in German (long compounds) on buttons, tab labels, the side
  rail or the Duo layouts.
- Real brands or real receipts in the screenshot data.
- Breaking the existing four languages or their screenshots.

## Approaches

- **A. Claude translates everything, all screenshots captured now (picked).** Same method as
  id/es/pt-BR; flagged for native review. iOS sets (iPhone, iPad, Duo inner/outer simulators)
  captured unattended; Redmi (Play phone/tablet) captured when the owner plugs it in.
- B. Same, Android slides later: Play shows English screenshots under German/French text for a while.
- C. Professional translation first: best quality, costs money and days, and holds de/fr to a
  higher bar than the other three.

Picked A: consistent with the existing languages, one pass keeps the store pages uniform.

## Decided

- Language codes: `de`, `fr`. Resolution: `de*` → `de`, `fr*` → `fr` (covers de-AT, de-CH,
  fr-CA, fr-BE). Store locales `de-DE`, `fr-FR` only.
- Picker names: "Deutsch", "Français".
- Screenshot data is local and invented: German set in EUR (Berlin-style shops, trip abroad in a
  non-EUR currency, a home project); French set in EUR (Paris-style shops, trip abroad in a
  non-EUR currency, a home project). Receipt slip text in local format (comma decimals, MwSt/TVA).
- Store screenshot search queries per language in the capture scripts (like `kopi`, `padaria`).

## Left to the builder

- Exact wording of the translations, store texts and shop names.
- Which foreign trip currency each set uses (must differ from the home currency so the FX story shows).
- Fixes for any German/French overflow found while capturing.
