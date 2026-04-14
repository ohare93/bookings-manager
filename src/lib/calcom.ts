/**
 * Cal.com API client (read-only).
 *
 * Uses the v2 team event-types endpoint to read event pricing.
 * Price writes are not supported by the Cal.com v2 API — the manual
 * apply flow in /apply handles that via the browser UI.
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

