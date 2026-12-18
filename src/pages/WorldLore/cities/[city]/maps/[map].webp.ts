import type { APIRoute } from "astro";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { cityMaps } from "../../../../../lib/cities";
import { hasWorldLoreAccess } from "../../../../../lib/world-lore-access";

export const prerender = false;
export const GET: APIRoute = async context => {
  const isUnlocked = hasWorldLoreAccess(context.cookies);
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff" };
  if (!isUnlocked) return new Response("Open the World Lore archive to view this map.", { status: 401, headers });
  const map = cityMaps.find(item => item.city === context.params.city && item.id === context.params.map);
  if (!map) return new Response("Map not found.", { status: 404, headers });
  // Both path segments come from the manifest, never directly from the request.
  const bytes = await readFile(resolve(".generated/city-maps", map.city, `${map.id}.webp`));
  return new Response(new Uint8Array(bytes), { headers: { ...headers, "Content-Type": "image/webp" } });
};
