import type { APIRoute } from "astro";
import { hasWorldLoreAccess } from "../../lib/world-lore-access";
import { getCitySearchEntries } from "../../lib/city-markdown";

export const prerender = false;
export const GET: APIRoute = async ({ cookies }) => {
  const headers = { "Content-Type": "application/json", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
  if (!hasWorldLoreAccess(cookies)) return new Response(JSON.stringify({ error: "Open the archive to search city notes." }), { status: 401, headers });
  return new Response(JSON.stringify(await getCitySearchEntries()), { headers });
};
