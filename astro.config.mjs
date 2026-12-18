import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import { readFileSync } from "node:fs";

const cityMaps = JSON.parse(readFileSync(new URL("./content/world-lore/city-maps.json", import.meta.url), "utf8"));

export default defineConfig({
  output: "static",
  security: {
    checkOrigin: false
  },
  adapter: vercel({ includeFiles: cityMaps.map(map => `.generated/city-maps/${map.city}/${map.id}.webp`) })
});
