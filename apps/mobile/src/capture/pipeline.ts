import type { OcrResult } from "../../modules/receipt-ocr/src/ReceiptOcr.types";
import { createPage } from "@/db/repositories/pages";
import { createReceipt } from "@/db/repositories/receipts";
import type { AppDb } from "@/db/types";
import { convertToHome, type Conversion } from "@/fx/convert";
import { ensureRates, type FxPass } from "@/fx/rates";
import type { ImageStore, SavedPage } from "@/images/store";
import { OCR_LANGUAGES } from "@/ocr/languages";
import { digitsAtSideEdge } from "@/ocr/edges";
import { toLines } from "@/ocr/readingOrder";
import type { parseReceipt } from "@/parsing";
import { splitReceipts } from "@/parsing/heuristics/split";
import type { FieldConfidence, ParsedReceipt } from "@/parsing/types";
import type { FxCache, Language } from "@/prefs/prefs";

import { deviceTimeZone, formatLocal, localToUtc } from "./localTime";
import { CAPTURE_STEP_TIMEOUT_MS, withTimeout } from "./withTimeout";

/** Every native / IO dependency of the capture pipeline (fakes in tests). */
export type CaptureDeps = {
  db: AppDb;
  images: ImageStore;
  ocr: {
    recognizeText(uri: string, languages: string[]): Promise<OcrResult>;
    imageHash(uri: string): Promise<string>;
  };
  parse: typeof parseReceipt;
  /** FX table cache (prefs `fxTables`): read with get, persisted with set when ensureRates changed it. */
  fx: { get(): FxCache; set(cache: FxCache): void; fetchFn?: typeof fetch };
  home: string;
  uiLanguage: Language;
  clock: () => Date;
  /** Capture lease (Ruling I): held across every savePage + OCR call; returns its release. */
  lease: () => () => void;
  /** IANA zone for purchase/scan local times; defaults to the device zone. */
  timeZone?: string;
  /** Bound for each native call (savePage, OCR, dHash); defaults to CAPTURE_STEP_TIMEOUT_MS. */
  stepTimeoutMs?: number;
  /** User cancel: abandons the native call in flight at once (its late result is cleaned up). */
  signal?: AbortSignal;
};

/** An encrypted page saved during analysis (its plaintext is already deleted). */
export type CapturedPage = { imagePath: string; thumbPath: string; width: number; height: number };

export type Analysis = {
  pages: CapturedPage[];
  /** dHash of the first page; null when hashing failed. */
  dhash: string | null;
  lines: string[];
  segments: string[][];
  splitReason: "single" | "repeated-header";
  ocrFailed: boolean;
  /** Text with digits touched a side of a page: the crop may have cut amounts (see digitsAtSideEdge). */
  clipped: boolean;
};

/**
 * Encrypts and OCRs the pages of ONE receipt (scanner pages, or one imported photo).
 * Each source is saved with `savePage`; OCR and the dHash (first page) read the normalized
 * plaintext copy, which is deleted right after, and every source file (picker/scanner output)
 * is deleted at the end, success or not. The capture lease is held for the whole window.
 * OCR failure is not fatal: the result is `ocrFailed` with no lines (manual draft later).
 * A savePage failure deletes the pages already encrypted here and rethrows.
 * Every native call is bounded (`stepTimeoutMs`) and abandoned when `signal` aborts: an OCR
 * timeout counts as an OCR failure (manual draft that keeps the image), a dHash timeout leaves
 * `dhash` null, and a savePage timeout fails the photo; a savePage result that arrives later has
 * its plaintext and encrypted files deleted.
 */
export async function analyzeCapture(uris: string[], deps: CaptureDeps): Promise<Analysis> {
  const release = deps.lease();
  const pages: CapturedPage[] = [];
  const lines: string[] = [];
  let dhash: string | null = null;
  let ocrFailed = false;
  let clipped = false;
  const ms = deps.stepTimeoutMs ?? CAPTURE_STEP_TIMEOUT_MS;
  const bound = <T>(task: Promise<T>, onLate?: (v: T) => void) =>
    withTimeout(task, ms, { signal: deps.signal, onLate });
  const dropLateSave = (s: SavedPage) => {
    void deps.images.discardPlaintext(s.normalizedUri).catch(() => undefined);
    void deps.images.deleteFiles([s.imagePath, s.thumbPath]).catch(() => undefined);
  };
  try {
    // Inside the try: anything that throws here still releases the lease and drops sources.
    const languages = OCR_LANGUAGES(deps.uiLanguage);
    for (const [i, uri] of uris.entries()) {
      const saved = await bound(deps.images.savePage(uri), dropLateSave);
      pages.push({ imagePath: saved.imagePath, thumbPath: saved.thumbPath, width: saved.width, height: saved.height });
      try {
        if (!ocrFailed) {
          try {
            const { observations } = await bound(deps.ocr.recognizeText(saved.normalizedUri, languages));
            lines.push(...toLines(observations));
            clipped ||= digitsAtSideEdge(observations);
          } catch {
            ocrFailed = true;
          }
        }
        if (i === 0) {
          try {
            dhash = await bound(deps.ocr.imageHash(saved.normalizedUri));
          } catch {
            dhash = null;
          }
        }
      } finally {
        await deps.images.discardPlaintext(saved.normalizedUri).catch(() => undefined);
      }
    }
  } catch (e) {
    await deps.images.deleteFiles(pages.flatMap((p) => [p.imagePath, p.thumbPath])).catch(() => undefined);
    throw e;
  } finally {
    for (const uri of uris) await deps.images.discardPlaintext(uri).catch(() => undefined);
    release();
  }

  if (ocrFailed) {
    return { pages, dhash, lines: [], segments: [[]], splitReason: "single", ocrFailed: true, clipped: false };
  }
  const split = splitReceipts(lines, { today: deps.clock() });
  return { pages, dhash, lines, segments: split.segments, splitReason: split.reason, ocrFailed: false, clipped };
}

/** Deletes the encrypted files of an analysis that never became drafts (user cancelled). */
export async function discardAnalysis(analysis: Analysis, deps: Pick<CaptureDeps, "images">): Promise<void> {
  await deps.images.deleteFiles(analysis.pages.flatMap((p) => [p.imagePath, p.thumbPath]));
}

const ZERO_CONFIDENCE: FieldConfidence = { merchant: 0, date: 0, total: 0, tax: 0, currency: 0, category: 0 };

type DraftFields = { parsed: ParsedReceipt; rawOcrText: string | null };

function manualParsed(currency: string): ParsedReceipt {
  return {
    merchant: null,
    purchasedDate: null,
    purchasedTime: null,
    currency,
    totalMinor: null,
    taxMinor: null,
    categoryId: null,
    refNo: null,
    confidence: { ...ZERO_CONFIDENCE },
    source: "manual",
  };
}

const minConfidence = (all: FieldConfidence[]): FieldConfidence =>
  Object.fromEntries(
    (Object.keys(ZERO_CONFIDENCE) as (keyof FieldConfidence)[]).map((k) => [k, Math.min(...all.map((c) => c[k]))]),
  ) as FieldConfidence;

/**
 * "Keep as one": totals (and taxes, when every segment has one) are summed when every segment
 * has a total in the same currency; otherwise the first segment's values are kept. Other fields
 * come from the first segment; each confidence is the lowest across segments.
 */
function combine(parts: ParsedReceipt[]): ParsedReceipt {
  const [first] = parts;
  const confidence = minConfidence(parts.map((p) => p.confidence));
  const summable = parts.every((p) => p.currency === first.currency && p.totalMinor !== null);
  if (!summable) return { ...first, confidence };
  const taxes = parts.map((p) => p.taxMinor);
  return {
    ...first,
    totalMinor: parts.reduce((s, p) => s + (p.totalMinor as number), 0),
    taxMinor: taxes.every((t) => t !== null) ? (taxes as number[]).reduce((s, t) => s + t, 0) : null,
    confidence,
  };
}

/** Below the review's "Check this" threshold (LOW_CONFIDENCE 0.6). */
const CLIPPED_CONFIDENCE = 0.5;

/** A cut slip may have lost digits of right-aligned amounts: ask the user to check them. */
function capClipped(p: ParsedReceipt): ParsedReceipt {
  const c = p.confidence;
  return {
    ...p,
    confidence: { ...c, total: Math.min(c.total, CLIPPED_CONFIDENCE), tax: Math.min(c.tax, CLIPPED_CONFIDENCE) },
  };
}

/** Parse result with nothing usable (no total, no date) becomes a manual draft. */
function orManual(p: ParsedReceipt, home: string): ParsedReceipt {
  return p.totalMinor === null && p.purchasedDate === null ? manualParsed(p.currency || home) : p;
}

async function parseSegment(lines: string[], deps: CaptureDeps, today: Date): Promise<ParsedReceipt> {
  try {
    const p = await deps.parse(lines, { homeCurrency: deps.home, locale: deps.uiLanguage, today });
    return orManual(p, deps.home);
  } catch {
    return manualParsed(deps.home);
  }
}

/**
 * Creates `status: 'draft'` receipts from an analysis: one per segment with "split", else one
 * (segments combined). Every draft gets its own page rows pointing at the same encrypted files
 * (dHash on page 0). Purchase time = parsed date + time (00:00 without a time) or the scan time,
 * in the device zone. Foreign totals are converted at the purchase-date rate after a best-effort
 * `ensureRates` (offline leaves FX fields null); the cache is persisted only when it changed.
 */
export async function createDrafts(
  analysis: Analysis,
  choice: "split" | "single",
  deps: CaptureDeps,
): Promise<string[]> {
  const scanned = deps.clock();
  const tz = deps.timeZone ?? deviceTimeZone();
  const scanLocal = formatLocal(scanned, tz);

  let drafts: DraftFields[];
  if (analysis.ocrFailed) {
    drafts = [{ parsed: manualParsed(deps.home), rawOcrText: null }];
  } else if (analysis.segments.length > 1 && choice === "split") {
    drafts = [];
    for (const seg of analysis.segments) {
      drafts.push({ parsed: await parseSegment(seg, deps, scanned), rawOcrText: seg.join("\n") });
    }
  } else if (analysis.segments.length > 1) {
    const parts: ParsedReceipt[] = [];
    for (const seg of analysis.segments) parts.push(await parseSegment(seg, deps, scanned));
    const parsedSource = parts.find((p) => p.source !== "manual")?.source ?? "manual";
    drafts = [{ parsed: { ...combine(parts), source: parsedSource }, rawOcrText: analysis.lines.join("\n") }];
  } else {
    drafts = [{ parsed: await parseSegment(analysis.lines, deps, scanned), rawOcrText: analysis.lines.join("\n") }];
  }

  if (analysis.clipped) drafts = drafts.map((d) => ({ ...d, parsed: capClipped(d.parsed) }));

  const rows = drafts.map(({ parsed, rawOcrText }) => {
    const purchasedAtLocal = parsed.purchasedDate
      ? `${parsed.purchasedDate}T${parsed.purchasedTime ?? "00:00"}:00`
      : scanLocal;
    return { parsed, rawOcrText, purchasedAtLocal };
  });

  // FX: one sync pass for all drafts; the network is touched only for foreign totals.
  const initialFx = deps.fx.get();
  let fx = initialFx;
  const pass: FxPass = {};
  const conversions: (Conversion | null)[] = [];
  for (const { parsed, purchasedAtLocal } of rows) {
    if (parsed.totalMinor === null) {
      conversions.push(null);
      continue;
    }
    const date = purchasedAtLocal.slice(0, 10);
    if (parsed.currency.toUpperCase() !== deps.home.toUpperCase()) {
      try {
        fx = await ensureRates(fx, deps.home, date, scanned.getTime(), deps.fx.fetchFn, pass);
      } catch {
        // best effort: offline / malformed table leaves the draft unconverted
      }
    }
    try {
      conversions.push(convertToHome(parsed.totalMinor, parsed.currency, deps.home, date, fx));
    } catch {
      conversions.push(null); // unknown currency or non-integer amount
    }
  }
  if (fx !== initialFx) deps.fx.set(fx);

  const ids: string[] = [];
  deps.db.transaction((tx) => {
    const db = tx as unknown as AppDb;
    rows.forEach(({ parsed, rawOcrText, purchasedAtLocal }, i) => {
      const c = conversions[i];
      const receipt = createReceipt(db, {
        status: "draft",
        merchant: parsed.merchant,
        purchasedAtLocal,
        purchasedTz: tz,
        purchasedAtUtc: localToUtc(purchasedAtLocal, tz),
        scannedAtUtc: scanned.getTime(),
        scannedTz: tz,
        currency: parsed.currency,
        // Column is NOT NULL: 0 at confidence 0 means "unknown" (review requires a real total).
        totalMinor: parsed.totalMinor ?? 0,
        taxMinor: parsed.taxMinor,
        fxRate: c?.fxRate ?? null,
        fxRateDate: c?.fxRateDate ?? null,
        homeCurrencyAtSave: deps.home,
        amountHomeMinor: c?.amountHomeMinor ?? null,
        fxApproximate: c?.approximate ?? false,
        categoryId: parsed.categoryId,
        refNo: parsed.refNo,
        rawOcrText,
        parseSource: parsed.source,
        parseConfidence: JSON.stringify(parsed.confidence),
      });
      analysis.pages.forEach((p, pageIndex) =>
        createPage(db, {
          receiptId: receipt.id,
          pageIndex,
          imagePath: p.imagePath,
          thumbPath: p.thumbPath,
          width: p.width,
          height: p.height,
          dhash: pageIndex === 0 ? analysis.dhash : null,
        }),
      );
      ids.push(receipt.id);
    });
  });
  return ids;
}

export type CaptureRunHooks = {
  /** Asked when one capture holds several receipts; null = user cancelled the whole run. */
  chooseSplit(count: number): Promise<"split" | "single" | null>;
  onProgress?(index: number, total: number): void;
  isCancelled?(): boolean;
  /**
   * Called once per failed capture with the step that failed and the error (for the local error
   * log). A rejected source is reported without its URI.
   */
  onFailure?(scope: "capture.source" | "capture.analyze" | "capture.drafts", e: unknown): void;
};

/**
 * Runs captures one after another (never in parallel: low-RAM devices). Each group is one
 * receipt's pages (scanner) or one imported photo. A failed group is counted and skipped. A group
 * with any URI outside the capture allow-list (`images.isCaptureSource`) counts as failed and is
 * never read or deleted. On cancel, the current analysis' encrypted files and every remaining
 * source file are deleted.
 */
export async function runCaptures(
  groups: string[][],
  deps: CaptureDeps,
  hooks: CaptureRunHooks,
): Promise<{ ids: string[]; failed: number; cancelled: boolean }> {
  const ids: string[] = [];
  let failed = 0;
  const dropRemaining = async (from: number) => {
    for (const uri of groups.slice(from).flat()) {
      if (deps.images.isCaptureSource(uri)) await deps.images.discardPlaintext(uri).catch(() => undefined);
    }
  };
  for (const [i, group] of groups.entries()) {
    if (hooks.isCancelled?.()) {
      await dropRemaining(i);
      return { ids, failed, cancelled: true };
    }
    hooks.onProgress?.(i, groups.length);
    if (group.length === 0 || !group.every((uri) => deps.images.isCaptureSource(uri))) {
      hooks.onFailure?.("capture.source", new Error(`Not a capture source (${group.length} page(s))`));
      failed++;
      continue;
    }
    let analysis: Analysis;
    try {
      analysis = await analyzeCapture(group, deps);
    } catch (e) {
      hooks.onFailure?.("capture.analyze", e);
      failed++;
      continue;
    }
    const choice = analysis.segments.length > 1 ? await hooks.chooseSplit(analysis.segments.length) : "split";
    if (choice === null || hooks.isCancelled?.()) {
      await discardAnalysis(analysis, deps).catch(() => undefined);
      await dropRemaining(i + 1);
      return { ids, failed, cancelled: true };
    }
    try {
      ids.push(...(await createDrafts(analysis, choice, deps)));
    } catch (e) {
      hooks.onFailure?.("capture.drafts", e);
      await discardAnalysis(analysis, deps).catch(() => undefined);
      failed++;
    }
  }
  return { ids, failed, cancelled: false };
}
