import type { APIRoute } from "astro";
import { loadConfig, EVENT_BASES, TARGET_CURRENCIES } from "../../lib/config";
import { fetchRates, convert } from "../../lib/exchange";
import { roundNice } from "../../lib/rounding";
import {
  findManagedEvents,
  updateEventPrice,
  type SyncResult,
} from "../../lib/calcom";

export const POST: APIRoute = async () => {
  try {
    const config = await loadConfig();
    const { rates } = await fetchRates();
    const events = await findManagedEvents();

    const results: SyncResult[] = [];

    for (const { base } of EVENT_BASES) {
      const eventConfig = config[base];
      if (!eventConfig || eventConfig.baseDkk <= 0) continue;

      // Sync DKK event
      const dkkSlug = `${base}-dkk`;
      const dkkEvent = events.get(dkkSlug);
      if (dkkEvent) {
        results.push(
          await updateEventPrice(dkkEvent, eventConfig.baseDkk * 100, "dkk"),
        );
      } else {
        results.push({
          slug: dkkSlug,
          success: false,
          error: "Event not found in Cal.com",
        });
      }

      // Sync each target currency
      for (const cur of TARGET_CURRENCIES) {
        const slug = `${base}-${cur}`;
        const event = events.get(slug);
        if (!event) {
          results.push({
            slug,
            success: false,
            error: "Event not found in Cal.com",
          });
          continue;
        }

        const price =
          eventConfig.overrides[cur] ??
          roundNice(convert(eventConfig.baseDkk, cur, rates));

        results.push(await updateEventPrice(event, price * 100, cur));
      }
    }

    return new Response(JSON.stringify({ results }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Sync failed",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};
