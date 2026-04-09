/**
 * Cal.com API client.
 *
 * Uses the v2 team event-types endpoint to read and update pricing.
 * Prices are written via the metadata.apps.stripe object.
 */

const API_BASE = "https://api.cal.com";
const API_KEY = import.meta.env.CAL_COM_API_KEY ?? process.env.CAL_COM_API_KEY;
const TEAM_ID = 241655;

interface StripeMetadata {
  price: number;
  currency: string;
  enabled: boolean;
  credentialId?: number;
  refundPolicy?: string;
  appCategories?: string[];
  paymentOption?: string;
}

interface CalMetadata {
  apps?: {
    stripe?: StripeMetadata;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface CalEventType {
  id: number;
  slug: string;
  title: string;
  lengthInMinutes: number;
  price: number;
  currency: string;
  metadata: CalMetadata | null;
}

interface CalApiResponse<T> {
  status: string;
  data: T;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "cal-api-version": "2024-06-14",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Cal.com ${res.status}: ${body}`);
  }
  return res.json() as Promise<T>;
}

/** List all team event types. */
export async function listEventTypes(): Promise<CalEventType[]> {
  const data = await apiFetch<CalApiResponse<CalEventType[]>>(
    `/v2/teams/${TEAM_ID}/event-types`,
  );
  return data.data;
}

/** Find team event types keyed by slug. */
export async function findManagedEvents(): Promise<Map<string, CalEventType>> {
  const all = await listEventTypes();
  const map = new Map<string, CalEventType>();
  for (const et of all) {
    map.set(et.slug, et);
  }
  return map;
}

/** Result of a sync attempt for one event. */
export interface SyncResult {
  slug: string;
  success: boolean;
  error?: string;
  previousPrice?: number;
  newPrice?: number;
}

/**
 * Update the price of a Cal.com team event type via metadata.apps.stripe.
 *
 * Preserves existing stripe metadata (credentialId, refundPolicy, etc.)
 * and only updates price + currency.
 */
export async function updateEventPrice(
  event: CalEventType,
  priceMinorUnits: number,
  currency: string,
): Promise<SyncResult> {
  const existing = event.metadata?.apps?.stripe;

  try {
    await apiFetch(`/v2/teams/${TEAM_ID}/event-types/${event.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        metadata: {
          ...event.metadata,
          apps: {
            ...event.metadata?.apps,
            stripe: {
              ...existing,
              price: priceMinorUnits,
              currency: currency.toLowerCase(),
              enabled: true,
              paymentOption: existing?.paymentOption ?? "ON_BOOKING",
            },
          },
        },
      }),
    });
    return {
      slug: event.slug,
      success: true,
      previousPrice: existing?.price,
      newPrice: priceMinorUnits,
    };
  } catch (err) {
    return {
      slug: event.slug,
      success: false,
      error: err instanceof Error ? err.message : String(err),
      previousPrice: existing?.price,
      newPrice: priceMinorUnits,
    };
  }
}
