/**
 * ECB exchange rate fetcher.
 *
 * Fetches daily reference rates from the European Central Bank.
 * DKK is pegged to EUR (~7.46), so we convert everything relative to DKK.
 */

/** Rates keyed by lowercase ISO 4217 currency code, value = 1 DKK in that currency. */
export type Rates = Record<string, number>;

const ECB_DAILY_URL =
  "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-daily.xml";

/**
 * Fetch rates from ECB and return as "1 DKK = X of each currency".
 * ECB publishes rates as "1 EUR = X", so we convert via the DKK/EUR rate.
 */
export async function fetchRates(): Promise<{ rates: Rates; date: string }> {
  const res = await fetch(ECB_DAILY_URL);
  if (!res.ok) throw new Error(`ECB returned ${res.status}`);
  const xml = await res.text();

  // Parse rates from XML: <Cube currency="USD" rate="1.0845"/>
  const rateMap: Record<string, number> = {};
  const re = /currency='([A-Z]{3})'\s+rate='([\d.]+)'/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    rateMap[m[1].toLowerCase()] = parseFloat(m[2]);
  }

  // Also try double-quote variant
  const re2 = /currency="([A-Z]{3})"\s+rate="([\d.]+)"/g;
  while ((m = re2.exec(xml))) {
    rateMap[m[1].toLowerCase()] = parseFloat(m[2]);
  }

  // EUR itself is always 1
  rateMap["eur"] = 1;

  const dkkPerEur = rateMap["dkk"];
  if (!dkkPerEur) throw new Error("DKK rate not found in ECB data");

  // Convert: 1 DKK = (eurRate / dkkRate)
  // e.g. if 1 EUR = 1.08 USD and 1 EUR = 7.46 DKK, then 1 DKK = 1.08/7.46 USD
  const rates: Rates = { dkk: 1 };
  for (const [cur, eurRate] of Object.entries(rateMap)) {
    if (cur === "dkk") continue;
    rates[cur] = eurRate / dkkPerEur;
  }

  // Extract date
  const dateMatch = /<Cube\s+time='(\d{4}-\d{2}-\d{2})'/.exec(xml) ??
    /<Cube\s+time="(\d{4}-\d{2}-\d{2})"/.exec(xml);
  const date = dateMatch?.[1] ?? new Date().toISOString().slice(0, 10);

  return { rates, date };
}

/** Convert a DKK amount to another currency using the given rates. */
export function convert(dkkAmount: number, currency: string, rates: Rates): number {
  const rate = rates[currency.toLowerCase()];
  if (rate === undefined) throw new Error(`No rate for ${currency}`);
  return dkkAmount * rate;
}
