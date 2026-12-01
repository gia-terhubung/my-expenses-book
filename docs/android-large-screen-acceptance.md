# Android large-screen acceptance (Samsung Remote Test Lab)

Date: 2026-12-01. Build: EAS development build `1f91fed5` (native config at 2e16d56; the native diff to main is manifest-only) with JavaScript from main via Metro. Devices are real Galaxy hardware on Samsung Remote Test Lab (RTL), all Android 17, driven over adb through RTL's Remote Debug Bridge. Data: synthetic store-shot receipts (`myexpensesbook://dev/store-shots`). Spec: `docs/superpowers/specs/2026-11-17-foldable-readiness-design.md` §5 (layout rules) and §8 (verification list).

Postures were set with `cmd device_state state 0|2|3` (closed, half open, open), not by hand. The expected layout per row is whatever `layoutFor` gives for the measured width; no device is special-cased.

Evidence: `docs/android-rtl-evidence/`.

## Measured windows

| Device | Screen | px @ dpi | dp | Expected by `layoutFor` | Result |
|---|---|---|---|---|---|
| Galaxy Z Fold8 Ultra (SM-F976U) | cover | 1080x2520 @480 | 360x840 | bar, one pane | PASS |
| | inner upright | 2256x2504 @480 | 752x835 | icon rail, split, list 285 | PASS |
| | inner sideways | 2504x2256 @480 | 835x752 | icon rail, split, list 319 | PASS |
| Galaxy Tab S12 Ultra (SM-X940) | landscape | 2960x1848 @280 | 1691x1056 | wide rail, split, list 420 | PASS |
| | portrait | 1848x2960 @280 | 1056x1691 | wide rail, split, list 360 | PASS |
| Galaxy Z Fold8 (SM-F971N) | cover | 1248x1972 @420 | 475x751 | bar, one pane | PASS |
| | inner (landscape-native) | 2448x1848 @420 | 932x704 | wide rail, split, list 307 | PASS |
| | inner rotated | 1848x2448 @420 | 704x932 | icon rail, split, list 280 | PASS |
| Galaxy Z Flip8 (SM-F776B) | main | 1080x2520 @480 | 360x840 | bar, one pane | PASS |
| | outer (cover) | 948x1048 @380 | 399x441 | bar, one pane, short window | layout PASS, text FAIL (A3) |

## Checks

| Check | Result |
|---|---|
| Fold or unfold with a receipt selected (Fold8 Ultra) | Split adopts the pushed detail on unfold; fold shows the detail with a back control. PASS, see A1 |
| Fold restarts the activity? (spec P1-9) | No. Same process id, open page and typed text kept. `density` in `configChanges` is not needed for fold/unfold |
| Review form with typed text across fold and unfold (Fold8 Ultra, Fold8) | Text kept; on the Fold8 the keyboard stays up. PASS |
| Add sheet open across unfold and rotation (Fold8 Ultra, Tab) | Sheet stays, becomes the centred card. PASS |
| Keyboard over the focused field | FAIL before `36d3ac8`/`9478d9b` (all Android 16+, Redmi included); PASS after on the Redmi, Tab, Fold8 and Flip8 (A2) |
| Half open, Flex panel off (Fold8 Ultra, Fold8, Flip8) | Layout unchanged. PASS. Fold8 inner: the sheet card straddles the hinge (Phase 2 polish, F8) |
| Freeform pop-up window 333x533 and 567x400 (Fold8 Ultra) | Bar, usable. PASS |
| Statistics, Settings, Backup, Search split, dark mode | PASS |
| Samsung taskbar (Tab) | List and Statistics scroll clear of it. PASS. Colour after a live dark-mode switch: A4 |
| Multi-app split screen | Not run (could not be started over adb) |

## Findings

| # | Finding | Status |
|---|---|---|
| A1 | A detail adopted from the split and then folded to the cover keeps the bottom bar; a detail opened on the cover hides it (Google phone pattern). Fold8 Ultra and Fold8. `fold8ultra-03`, `fold8ultra-04` | fixed in JS (tab bar also hides when the tab's page shows a `selected` receipt in place; `tabsLayout.test.tsx`); re-check on a Galaxy Fold |
| A2 | Android 16+ enforces edge-to-edge, so `adjustResize` no longer shrinks the window and the keyboard covered the focused field (review form Merchant, Notes). The Redmi 14C (Android 16) had it too; its earlier pass only typed in Total, which sits above the keyboard. `fold8ultra-05`, `redmi-01` | fixed `36d3ac8`, `9478d9b`; `redmi-02`, `fold8-02`, `tabs12ultra-03` |
| A3 | Flip outer screen: not allowed by default (cover apps are Labs only; users need Good Lock MultiStar). Forced there with `am start --display 1`, text is mis-measured: amounts cut to "$9…", categories to "Utili…", tiny header total and tab labels. Same on a cold start on the outer screen, so not caused by the move between displays. Likely React Native measuring text with the default display's density (480) on a 380 dpi display. `flip8-02` | deferred: niche (MultiStar only), native; not a v1 blocker |
| A4 | Switching to dark mode while the app is open leaves the Samsung taskbar light: the window keeps `APPEARANCE_LIGHT_NAVIGATION_BARS` from launch (`uiMode` is in `configChanges`, so no recreate). A cold start in dark mode is correct. `tabs12ultra-04`, `tabs12ultra-05` | fixed: `ThemedNavigationBar` sets the bar style from the theme through `expo-navigation-bar` (new native module, needs the next build); re-check on a Galaxy Tab or the Redmi by switching dark mode with the app open |
