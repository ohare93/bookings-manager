/**
 * Price configuration persistence.
 *
 * Stores/loads the price config from a JSON file. The config holds
 * base DKK prices for each event type and optional per-currency overrides.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";

const DATA_DIR = join(import.meta.dirname ?? process.cwd(), "../../data");
const CONFIG_PATH = join(DATA_DIR, "prices.json");

/** The currencies we manage (beyond base DKK). */
export const TARGET_CURRENCIES = ["eur", "usd", "gbp"] as const;
export type TargetCurrency = (typeof TARGET_CURRENCIES)[number];

/** All currencies including base. */
export const ALL_CURRENCIES = ["dkk", ...TARGET_CURRENCIES] as const;

/** Cal.com event type bases — must match the slug convention {base}-{currency}. */
export const EVENT_BASES = [
  {
    base: "agentic-development-coaching-session-taster",
    label: "Taster Session",
    duration: "20 min",
  },
  {
    base: "agentic-development-coaching-session",
    label: "Normal Session",
    duration: "60 min",
  },
  {
    base: "instant-agentic-development-coaching-session",
    label: "Instant Session",
    duration: "60 min",
  },
] as const;

export type EventBase = (typeof EVENT_BASES)[number]["base"];

/** Per-event pricing config. */
export interface EventPriceConfig {
  /** Base price in DKK (source of truth). */
  baseDkk: number;
  /** Per-currency overrides. If absent, the rounded converted value is used. */
  overrides: Partial<Record<TargetCurrency, number>>;
}

/** Full price config. */
export type PriceConfig = Record<EventBase, EventPriceConfig>;

function defaultConfig(): PriceConfig {
  return {
    "agentic-development-coaching-session-taster": {
      baseDkk: 0,
      overrides: {},
    },
    "agentic-development-coaching-session": {
      baseDkk: 0,
      overrides: {},
    },
    "instant-agentic-development-coaching-session": {
      baseDkk: 0,
      overrides: {},
    },
  };
}

export async function loadConfig(): Promise<PriceConfig> {
  try {
    const raw = await readFile(CONFIG_PATH, "utf-8");
    return JSON.parse(raw) as PriceConfig;
  } catch {
    return defaultConfig();
  }
}

export async function saveConfig(config: PriceConfig): Promise<void> {
  await mkdir(dirname(CONFIG_PATH), { recursive: true });
  await writeFile(CONFIG_PATH, JSON.stringify(config, null, 2) + "\n");
}
