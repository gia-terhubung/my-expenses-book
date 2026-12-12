This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Pinned dependencies

- **`expo-router` is pinned to exactly `58.0.33`** (pinned 2026-12-12). From 58.0.35 (and in 58.1),
  expo-router sorts the copies of a shared-group route alphabetically (`sortGroupedRouteCopies`).
  Our tabs are the shared group `(receipts,search,folders,settings)`, so `/` and every shared page
  (e.g. `/tip-jar`) resolve in `(folders)` instead of `(receipts)`: Android opens on Folders with no
  tab bar. `src/layout/tabsLayout.test.tsx` fails (5 tests, "tab-bar" missing) when this happens.
- Expo Doctor reports `expo-router` as out of date until then; that warning is the reminder, not a bug.
- **Remove the pin only together with the next Expo SDK upgrade**, and in the same change rename the
  tab groups so their alphabetical order puts Receipts first (or otherwise make `/` resolve in the
  Receipts tab), then check the tab tests and the app on the Redmi, Duo and iPhone.
- Never leave this pin in place across an SDK upgrade: an SDK 59 app with expo-router 58 will not build.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
