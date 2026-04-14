import type { APIRoute } from "astro";
import { loadConfig, saveConfig, EVENT_BASES, TARGET_CURRENCIES } from "../../lib/config";
import type { PriceConfig } from "../../lib/config";

const VALID_BASES = new Set(EVENT_BASES.map((e) => e.base));
const VALID_CURRENCIES = new Set<string>(TARGET_CURRENCIES);

function validateConfig(body: unknown): body is PriceConfig {
  if (!body || typeof body !== "object") return false;
  const obj = body as Record<string, unknown>;

  for (const base of VALID_BASES) {
    const entry = obj[base];
    if (!entry || typeof entry !== "object") return false;
    const e = entry as Record<string, unknown>;
    if (typeof e.baseDkk !== "number" || e.baseDkk < 0) return false;
    if (!e.overrides || typeof e.overrides !== "object") return false;
    for (const [cur, val] of Object.entries(e.overrides as Record<string, unknown>)) {
      if (!VALID_CURRENCIES.has(cur)) return false;
      if (typeof val !== "number" || val < 0) return false;
    }
  }

  // Reject unknown keys
  for (const key of Object.keys(obj)) {
    if (!VALID_BASES.has(key as any)) return false;
  }

  return true;
}

export const GET: APIRoute = async () => {
  const config = await loadConfig();
  return new Response(JSON.stringify(config), {
    headers: { "Content-Type": "application/json" },
  });
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    if (!validateConfig(body)) {
      return new Response(
        JSON.stringify({ error: "Invalid config: must include all event bases with baseDkk (number >= 0) and valid overrides" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }
    await saveConfig(body);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Invalid request",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }
};
