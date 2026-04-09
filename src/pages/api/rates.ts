import type { APIRoute } from "astro";
import { fetchRates } from "../../lib/exchange";
import { TARGET_CURRENCIES } from "../../lib/config";

export const GET: APIRoute = async () => {
  try {
    const { rates, date } = await fetchRates();
    // Only return currencies we care about
    const filtered: Record<string, number> = {};
    for (const cur of TARGET_CURRENCIES) {
      if (rates[cur] !== undefined) filtered[cur] = rates[cur];
    }
    return new Response(JSON.stringify({ rates: filtered, date }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Failed to fetch rates",
      }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }
};
