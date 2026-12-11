# App Store Promotional Text Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `promoText` to all six App Store locales so `eas metadata:push` fills Promotional Text.

**Architecture:** One data change in `apps/mobile/store.config.json` (EAS metadata config). No app code.

**Tech Stack:** EAS metadata (`store.config.json`, `apple.info.<locale>.promoText`).

**Spec:** `docs/superpowers/specs/2026-12-11-promo-text-design.md`

## Global Constraints

- At most 170 characters per locale (App Store limit).
- No prices, URLs, or claims the listing does not already make.
- English copy is fixed by the spec; the other five follow the listing's existing vocabulary.
- French uses a no-break space (U+00A0) before `:`, as the French description does.

## Review Focus

- Key name: EAS reads `promoText`; a typo (`promotionalText`) is ignored silently. Check with `eas metadata:lint` or a dry read.
- JSON escaping of `’` and U+00A0 must survive (write with Python `json.dump(..., ensure_ascii=False, indent=2)` matching current formatting, or edit by hand).
- Push overwrites: `eas metadata:push` sends every field in the file; nothing else in the file changes in this task.

---

### Task 1: promoText in six locales

**Files:**
- Modify: `apps/mobile/store.config.json` (`apple.info.<locale>`, add `promoText` after `subtitle`)

- [ ] **Step 1: Add the six values**

| Locale | `promoText` |
|---|---|
| en-US | `Scan a receipt, confirm, done. Your expenses stay encrypted on your phone: no account, no ads, no tracking. Free, with every feature included.` |
| id | `Pindai struk, konfirmasi, selesai. Pengeluaran Anda tetap terenkripsi di ponsel Anda: tanpa akun, tanpa iklan, tanpa pelacakan. Gratis, dengan semua fitur.` |
| es-ES | `Escanea un ticket, confirma y listo. Tus gastos se quedan cifrados en tu móvil: sin cuenta, sin anuncios, sin rastreo. Gratis, con todas las funciones.` |
| pt-BR | `Fotografe um cupom, confirme e pronto. Suas despesas ficam criptografadas no seu celular: sem conta, sem anúncios, sem rastreamento. Grátis, com todos os recursos.` |
| de-DE | `Beleg scannen, bestätigen, fertig. Ihre Ausgaben bleiben verschlüsselt auf Ihrem iPhone: kein Konto, keine Werbung, kein Tracking. Kostenlos, mit allen Funktionen.` |
| fr-FR | `Scannez un reçu, confirmez, c’est fait. Vos dépenses restent chiffrées sur votre téléphone : pas de compte, pas de publicité, aucun pistage. Gratuit, tout est inclus.` |

- [ ] **Step 2: Verify**

Run:
```bash
cd apps/mobile && python3 -c "
import json; d=json.load(open('store.config.json'))
for k,v in d['apple']['info'].items(): n=len(v['promoText']); print(k,n); assert 0<n<=170
"
```
Expected: six lines, every count at most 170, no assertion error. Then `git diff` shows only six added lines.
If the EAS CLI offers it: `npx eas-cli metadata:lint` (from `apps/mobile`) reports no error.

- [ ] **Step 3: Commit and push**

```bash
git add apps/mobile/store.config.json docs/superpowers/specs/2026-12-11-promo-text-design.md docs/superpowers/plans/2026-12-11-promo-text.md
git commit -m "feat(store): App Store promotional text in six languages"
git push origin main
```
Then the owner runs `eas metadata:push` from `apps/mobile` and checks Promotional Text in App Store Connect for one language.
