import type { APIRoute } from "astro";
import {
  loadConfig,
  EVENT_BASES,
  TARGET_CURRENCIES,
  ALL_CURRENCIES,
} from "../../lib/config";
import { fetchRates, convert } from "../../lib/exchange";
import { roundNice } from "../../lib/rounding";
import { findManagedEvents } from "../../lib/calcom";

export interface PriceChange {
  slug: string;
  eventId: number | null;
  label: string;
  currency: string;
  currentPrice: number; // major units
  targetPrice: number; // major units
  changed: boolean;
  missing: boolean; // event doesn't exist in Cal.com
  /** Cal.com event settings URL */
  settingsUrl: string;
}

export const GET: APIRoute = async () => {
  try {
    const config = await loadConfig();
    const { rates } = await fetchRates();
    const events = await findManagedEvents();

    const changes: PriceChange[] = [];

    for (const { base, label } of EVENT_BASES) {
      const eventConfig = config[base];
      if (!eventConfig || eventConfig.baseDkk <= 0) continue;

      for (const cur of ALL_CURRENCIES) {
        const slug = `${base}-${cur}`;
        const event = events.get(slug);

        let targetPrice: number;
        if (cur === "dkk") {
          targetPrice = eventConfig.baseDkk;
        } else {
          targetPrice =
            eventConfig.overrides[cur as (typeof TARGET_CURRENCIES)[number]] ??
            roundNice(convert(eventConfig.baseDkk, cur, rates));
        }

        // Current price from Cal.com (convert from minor to major units)
        const currentPrice = event
          ? Math.round(event.price / 100)
          : 0;

        changes.push({
          slug,
          eventId: event?.id ?? null,
          label: `${label} (${cur.toUpperCase()})`,
          currency: cur.toUpperCase(),
          currentPrice,
          targetPrice,
          changed: event ? currentPrice !== targetPrice : false,
          missing: !event,
          settingsUrl: event
            ? `https://app.cal.com/event-types/${event.id}?tabName=apps`
            : "",
        });
      }
    }

    return new Response(JSON.stringify({ changes }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Failed to compute diff",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};
