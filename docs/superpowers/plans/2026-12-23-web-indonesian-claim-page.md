# Indonesian claim page (`/id`) Implementation Plan

> **For agentic workers:** the owner approved building this in the current session (native execution).

**Goal:** Publish-ready `/id` page that takes an Indonesian reader from a paper slip to an expense report.

**Architecture:** Two root layouts in route groups, `(en)` and `(id)`, share one `SiteShell`. Components with fixed
English text take it as props with English defaults. Copy for `/id` lives in `src/content/landing-id.ts`.

**Tech Stack:** Next.js 16.4.6 static export, React 19.3, Vitest, sharp.

**Spec:** `docs/superpowers/specs/2026-12-23-web-indonesian-claim-page-design.md`

## Global Constraints

- Static export, no client components, no third-party runtime request, no raw colours outside the token files.
- Every claim is true of 1.0.2. No promise that an office accepts the report or that data cannot be lost.
- Existing URLs and pages stay as they are, except the new footer link.
- Nothing is pushed before the owner approves the local preview: a push to `main` deploys.

## Review Focus

- Unknown URL: still a styled 404 with a way home (Task 1, `check-out.mjs` requires `404.html`).
- Screen reader or translator on `/id`: `<html lang="id">`, no English chrome text (Task 1 and 3 checks).
- App Store goes live: `/id` drops "Segera hadir" and shows both badges (Task 2 test).
- The Play link is `null`: no broken tagged link (Task 2 test).
- Narrow phone (360 px): no sideways scroll (Task 4, browser).

### Task 1: Two root layouts and the 404 page

**Files:** move `page*`, `privacy/`, `terms/` to `src/app/(en)/`; create `src/app/(en)/layout.tsx`,
`src/app/(id)/layout.tsx`, `src/components/SiteShell.tsx`, `src/app/global-not-found.tsx`; delete `src/app/layout.tsx`
and `src/app/not-found.tsx`; set `experimental.globalNotFound` in `next.config.ts`.

**Produces:** `SiteShell({ lang: "en" | "id"; children })` renders `<html>` to `</html>`; `chrome: Record<Lang, ...>` in
`src/content/chrome.ts` with the header, footer and skip-link text.

- [ ] Prove the static export still writes a styled `404.html`. If not, use the spec's fallback.
- [ ] Extend `SiteFooter.test.tsx`: `lang="id"` shows Indonesian text and links to `/`; the English footer links to `/id`.
- [ ] `npm test` and `npm run build` pass; `out/index.html` has `lang="en"`, `out/id.html` has `lang="id"`.

### Task 2: Store badges in Indonesian with a campaign tag

**Files:** `src/components/StoreBadges.tsx`, its test, `src/config/site.ts`.

**Produces:** `playLink(url: string | null, campaign: string): string | null` in `site.ts`;
`StoreBadges({ links?, text? })`.

- [ ] Tests: `playLink` returns `null` for `null`, else the URL with
  `&referrer=utm_source%3Dwebsite%26utm_campaign%3Did-claim`; with both links live no "Segera hadir" text is shown.

### Task 3: The page

**Files:** `src/content/landing-id.ts`, `src/app/(id)/id/page.tsx` and its test, `src/content/screenshots.ts`,
`scripts/prepare-screenshots.mjs`, `PhoneShot.module.css`, `sitemap.ts`, `scripts/check-out.mjs`.

- [ ] Add device `android` (720 x 1640) and shots `id-review`, `id-trip` from `raw/redmi/id`.
- [ ] Test: one `h1`, the `h2` order of the spec, the ML Kit line present, two Play links.
- [ ] Add `/id` to the sitemap and `id.html` to the required pages; the launch check also looks for "Segera hadir".

### Task 4: Folder screenshot and browser check

- [ ] Retake the folder screen as "Dinas Singapura" with work receipts, for the website only.
- [ ] `npm run check` passes. Check `/id`, `/`, `/privacy` and a wrong URL at phone and desktop width, light and dark.
- [ ] Show the owner the preview.
