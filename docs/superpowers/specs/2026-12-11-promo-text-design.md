# App Store Promotional Text: design

Date: 2026-12-11. Status: approved by owner. Size: small change.

## Intent

Version 1.0.0 is in "Prepare for Submission". Promotional Text is the last listing field still empty in all
six App Store languages. It sits above the description and can change without a new app version.

## Goals, non-goals

- Goal: `promoText` for en-US, id, es-ES, pt-BR, de-DE, fr-FR in `apps/mobile/store.config.json`, pushed with
  `eas metadata:push`.
- Non-goal: App Review Information. The owner typed it in App Store Connect, so the phone number stays out of git.
- Non-goal: Header and Search Results creative assets. Skipped for 1.0 (optional, iOS 27+ only).
- Anti-goal: prices, URLs, or claims the listing does not already make.

## Approaches

1. `promoText` in `store.config.json` (picked): one source of truth; a later `eas metadata:push` cannot
   overwrite hand-typed text.
2. Type it in App Store Connect by hand: drifts from the repo.

## Content

English (141 chars), approved:

> Scan a receipt, confirm, done. Your expenses stay encrypted on your phone: no account, no ads, no tracking.
> Free, with every feature included.

Other five languages: translations of this line in the listing's existing vocabulary, at most 170 characters
each. They join the native-speaker review already on `docs/store/submission-checklist.md`.

## Checks

Every text at most 170 characters; JSON parses; `eas metadata:lint` passes if the CLI has it.
