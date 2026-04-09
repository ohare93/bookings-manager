import type { APIRoute } from "astro";
import { loadConfig, saveConfig } from "../../lib/config";
import type { PriceConfig } from "../../lib/config";

export const GET: APIRoute = async () => {
  const config = await loadConfig();
  return new Response(JSON.stringify(config), {
    headers: { "Content-Type": "application/json" },
  });
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as PriceConfig;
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
