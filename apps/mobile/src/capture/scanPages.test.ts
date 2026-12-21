import { isCaptureSource } from "@/images/store";

import { scanPages, type ScanDeps } from "./scanPages";

const CACHE = "file:///var/mobile/App/Library/Caches/";
const DOC = "file:///var/mobile/App/Documents/";

function deps(over: Partial<ScanDeps> = {}) {
  const written = new Map<string, string>();
  const removed: string[] = [];
  let n = 0;
  const calls: unknown[] = [];
  const d: ScanDeps = {
    platform: "ios",
    cacheDir: CACHE,
    scan: async (opts) => {
      calls.push(opts);
      return { status: "success", scannedImages: ["QUJD", "REVG"] };
    },
    writeBase64: async (uri, b64) => void written.set(uri, b64),
    remove: async (uri) => void removed.push(uri),
    newId: () => `id${++n}`,
    ...over,
  };
  return { d, written, removed, calls };
}

describe("scanPages", () => {
  it("iOS: asks for base64 pages and writes them into the store-owned cache/scan/ dir", async () => {
    const { d, written, calls } = deps();
    const uris = await scanPages(d);
    expect(calls).toEqual([{ croppedImageQuality: 90, responseType: "base64" }]);
    expect(uris).toEqual([CACHE + "scan/id1.jpg", CACHE + "scan/id2.jpg"]);
    expect([...written.entries()]).toEqual([
      [CACHE + "scan/id1.jpg", "QUJD"],
      [CACHE + "scan/id2.jpg", "REVG"],
    ]);
    // The pipeline only reads allow-listed capture sources: these must be accepted.
    for (const u of uris) expect(isCaptureSource(u, { cacheDir: CACHE, documentDir: DOC })).toBe(true);
  });

  it("returns [] when the user cancels, and writes nothing", async () => {
    const { d, written } = deps({ scan: async () => ({ status: "cancel" }) });
    expect(await scanPages(d)).toEqual([]);
    expect(written.size).toBe(0);
  });

  it("iOS: a failed write removes the pages already written and rethrows", async () => {
    const { d, removed } = deps({
      writeBase64: async (uri) => {
        if (uri.endsWith("id2.jpg")) throw new Error("disk full");
      },
    });
    await expect(scanPages(d)).rejects.toThrow("disk full");
    expect(removed).toEqual([CACHE + "scan/id1.jpg", CACHE + "scan/id2.jpg"]);
  });

  it("Android: keeps the scanner's own file URIs (ML Kit cache dir, verified on device)", async () => {
    const files = [CACHE + "mlkit_docscan_ui_client/p1.jpg"];
    const { d, written, calls } = deps({
      platform: "android",
      scan: async (opts) => {
        calls.push(opts);
        return { status: "success", scannedImages: files };
      },
    });
    expect(await scanPages(d)).toEqual(files);
    expect(calls).toEqual([{ croppedImageQuality: 90 }]);
    expect(written.size).toBe(0);
  });
});
