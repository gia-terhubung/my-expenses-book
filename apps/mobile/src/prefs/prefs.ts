import { useCallback, useRef, useSyncExternalStore } from "react";

export type Language = "en" | "id" | "es" | "pt-BR" | "de" | "fr";
/** Seconds of background time before re-lock; 0 = lock immediately. */
export type LockTimeout = 0 | 60 | 300 | 900;
/** Values stored by older builds ("language" | "currency" | "lock" | "done") stay valid. */
export type OnboardingStep = "language" | "currency" | "taxYear" | "payCycle" | "lock" | "tour" | "done";

/** FX rate cache (see src/fx). Rates are strings: receipt-currency units per 1 `base` unit. */
export interface FxCache {
  /** Lowercase home currency the tables are quoted against; "" = empty. */
  base: string;
  latestDate: string | null;
  fetchedAt: number | null;
  /** YYYY-MM-DD -> lowercase code -> rate. */
  byDate: Record<string, Record<string, string>>;
  /** Dates the API answered 404 for -> when we asked; not re-requested for 7 days. */
  missingDates?: Record<string, number>;
}

export interface Prefs {
  homeCurrency: string | null;
  language: Language | null;
  lockEnabled: boolean;
  lockTimeout: LockTimeout;
  onboardingStep: OnboardingStep;
  /** The guide was finished, skipped, replayed or its Home bar dismissed. */
  guideSeen: boolean;
  lastBackupAt: number | null;
  receiptsSinceBackup: number;
  /** Epoch ms until which the backup reminder is snoozed. */
  backupReminderSnoozedUntil: number | null;
  /** 1-12 */
  taxYearStartMonth: number;
  /** 1-28: the day a pay period (the "month" on Home and Stats) starts; 1 = calendar month. */
  monthStartDay: number;
  /**
   * Object value. store.get() parses a fresh object per call; usePref is safe (usePrefFrom keeps
   * the previous snapshot while the JSON is unchanged).
   */
  fxTables: FxCache;
}

/** Minimal storage surface; tests use a Map, the app wraps encrypted MMKV. */
export interface KV {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): void;
}

export const PREF_DEFAULTS: Prefs = {
  homeCurrency: null,
  language: null,
  lockEnabled: false,
  lockTimeout: 60,
  onboardingStep: "language",
  guideSeen: false,
  lastBackupAt: null,
  receiptsSinceBackup: 0,
  backupReminderSnoozedUntil: null,
  taxYearStartMonth: 1,
  monthStartDay: 1,
  fxTables: { base: "", latestDate: null, fetchedAt: null, byDate: {} },
};

export interface PrefsStore {
  get<K extends keyof Prefs>(k: K): Prefs[K];
  set<K extends keyof Prefs>(k: K, v: Prefs[K]): void;
  subscribe<K extends keyof Prefs>(k: K, cb: () => void): () => void;
  /** Deletes every pref (back to defaults) and notifies subscribers. */
  reset(): void;
}

const KEYS = Object.keys(PREF_DEFAULTS) as (keyof Prefs)[];

export function createPrefs(storage: KV): PrefsStore {
  const listeners = new Map<keyof Prefs, Set<() => void>>();
  const notify = (k: keyof Prefs) => listeners.get(k)?.forEach((cb) => cb());

  return {
    get(k) {
      const raw = storage.getString(k);
      if (raw === undefined) return PREF_DEFAULTS[k];
      try {
        return JSON.parse(raw) as Prefs[typeof k];
      } catch {
        return PREF_DEFAULTS[k];
      }
    },
    set(k, v) {
      if (v === null) storage.delete(k);
      else storage.set(k, JSON.stringify(v));
      notify(k);
    },
    subscribe(k, cb) {
      let set = listeners.get(k);
      if (!set) listeners.set(k, (set = new Set()));
      set.add(cb);
      return () => void set.delete(cb);
    },
    reset() {
      for (const k of KEYS) {
        storage.delete(k);
        notify(k);
      }
    },
  };
}

/** Reads one pref reactively from a PrefsStore (see PrefsProvider). */
export function usePrefFrom<K extends keyof Prefs>(store: PrefsStore, k: K): Prefs[K] {
  const subscribe = useCallback((cb: () => void) => store.subscribe(k, cb), [store, k]);
  // store.get parses a new object on every call; an object pref (fxTables) must return the same
  // snapshot while its content is unchanged, or useSyncExternalStore re-renders forever.
  const last = useRef<{ json: string; value: Prefs[K] } | null>(null);
  const getSnapshot = useCallback(() => {
    const value = store.get(k);
    if (value === null || typeof value !== "object") return value;
    const json = JSON.stringify(value);
    if (last.current?.json === json) return last.current.value;
    last.current = { json, value };
    return value;
  }, [store, k]);
  return useSyncExternalStore(subscribe, getSnapshot);
}
