import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import type { ReceiptPage } from "@/db/types";
import { useTheme } from "@/theme/ThemeProvider";

/**
 * Long side / short side of a page from which its text is likely too small to read. Pages are
 * scaled to PAGE_MAX_EDGE (1600 px) before OCR: measured 2026-12-22 on synthetic 80 mm slips, 35 cm
 * (4.4) read fully, 45 cm (5.6) lost a third of its amounts and 60 cm (7.5) all of them.
 */
const LONG_RATIO = 4.5;

function isLong({ width, height }: ReceiptPage): boolean {
  if (!width || !height) return false;
  return Math.max(width, height) / Math.min(width, height) >= LONG_RATIO;
}

/** Tells the user to scan a very long receipt in parts (scanner pages become one receipt). */
export function LongReceiptHint({ pages }: { pages: ReceiptPage[] }) {
  const { t } = useTranslation();
  const theme = useTheme();
  if (!pages.some(isLong)) return null;
  return (
    <View
      style={{
        gap: theme.spacing.sm,
        padding: theme.spacing.lg,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: theme.colors.warning,
        backgroundColor: theme.colors.background,
      }}
    >
      <Text style={[theme.type.body, { color: theme.colors.text, fontWeight: "700" }]}>{t("review.longTitle")}</Text>
      <Text style={[theme.type.body, { color: theme.colors.textMuted }]}>{t("review.longHint")}</Text>
    </View>
  );
}
