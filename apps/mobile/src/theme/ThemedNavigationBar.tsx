import { requireOptionalNativeModule } from "expo";
import { useEffect } from "react";
import { Platform } from "react-native";

import { useTheme } from "./ThemeProvider";

type SetStyle = (style: "light" | "dark") => void;

// Development builds made before expo-navigation-bar was added have no native module, and its JS
// throws on import there; load it only when the module is in the binary.
function loadSetStyle(): SetStyle | null {
  if (Platform.OS !== "android" || !requireOptionalNativeModule("ExpoNavigationBar")) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require("expo-navigation-bar") as { setStyle: SetStyle }).setStyle;
}

/**
 * Navigation-bar buttons that contrast with the app theme (Android). Edge-to-edge picks the bar style
 * once at launch and `uiMode` is in configChanges (no recreate), so switching to dark mode with the
 * app open left the Samsung taskbar light (Galaxy Tab S12 Ultra, RTL 2026-12-01). Same convention as
 * the status bar: "dark" buttons on the light theme, "light" on the dark one.
 */
export function ThemedNavigationBar() {
  const { scheme } = useTheme();
  useEffect(() => {
    loadSetStyle()?.(scheme === "dark" ? "light" : "dark");
  }, [scheme]);
  return null;
}
