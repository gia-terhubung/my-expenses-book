import { newId } from "@/db/ids";
import { SCAN_DIR } from "@/images/store";

type ScanResult = { status?: string; scannedImages?: string[] };

export type ScanDeps = {
  platform: string;
  scan(opts: { croppedImageQuality: number; responseType?: "base64" }): Promise<ScanResult>;
  /** Store cache dir (ends with "/"). */
  cacheDir: string;
  writeBase64(uri: string, base64: string): Promise<void>;
  remove(uri: string): Promise<void>;
  newId(): string;
};

const QUALITY = 90;

function defaultDeps(): ScanDeps {
  // Lazy: the TurboModule lookup throws at import time where the native module is absent.
  /* eslint-disable @typescript-eslint/no-require-imports */
  const scanner = require("react-native-document-scanner-plugin").default as typeof import("react-native-document-scanner-plugin").default;
  const { File } = require("expo-file-system") as typeof import("expo-file-system");
  const { expoFs } = require("@/images/expoFs") as typeof import("@/images/expoFs");
  const { Platform } = require("react-native") as typeof import("react-native");
  /* eslint-enable @typescript-eslint/no-require-imports */
  return {
    platform: Platform.OS,
    scan: (opts) => scanner.scanDocument(opts as Parameters<typeof scanner.scanDocument>[0]),
    cacheDir: expoFs.cacheDir,
    async writeBase64(uri, base64) {
      const f = new File(uri);
      if (!f.parentDirectory.exists) f.parentDirectory.create({ intermediates: true, idempotent: true });
      await f.write(base64, { encoding: "base64" });
    },
    remove: (uri) => expoFs.remove(uri),
    newId,
  };
}

/**
 * Opens the document scanner (multi-page -> one receipt). Returns page file URIs, [] when
 * cancelled. Throws when the scanner is unavailable (e.g. iOS simulator, web) or a page can't be
 * written.
 *
 * iOS: the pages come back as base64 and are written to the store-owned `cache/scan/` dir. The
 * plugin's file-path mode wrote `Documents/DOCUMENT_SCAN_*.jpg` files that the capture
 * allow-list rejected on a real iPhone (TestFlight 1.0.0 (1), 2026-12-21: every scan ended in
 * "Couldn't save these photos"), and their names depend on the device locale. Android keeps the
 * ML Kit file URIs, verified on device.
 */
export async function scanPages(deps: ScanDeps = defaultDeps()): Promise<string[]> {
  const ios = deps.platform === "ios";
  const res = await deps.scan(ios ? { croppedImageQuality: QUALITY, responseType: "base64" } : { croppedImageQuality: QUALITY });
  if (res.status === "cancel") return [];
  const pages = res.scannedImages ?? [];
  if (!ios) return pages;
  const uris: string[] = [];
  try {
    for (const page of pages) {
      const uri = `${deps.cacheDir}${SCAN_DIR}${deps.newId()}.jpg`;
      uris.push(uri);
      await deps.writeBase64(uri, page);
    }
  } catch (e) {
    // No plaintext page left behind (the launch sweep would clear it too).
    for (const uri of uris) await deps.remove(uri).catch(() => undefined);
    throw e;
  }
  return uris;
}
