import { createHash, timingSafeEqual } from "node:crypto";
import type { AstroGlobal, AstroCookies } from "astro";

const WORLD_LORE_PASSWORD = "W33pingW1ll0w$";
const WORLD_LORE_COOKIE = "rangers_world_lore_access";
const WORLD_LORE_TOKEN = createHash("sha256")
  .update(WORLD_LORE_PASSWORD)
  .digest("hex");

const safeEquals = (left: string, right: string) => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
};

export function hasWorldLoreAccess(cookies: AstroCookies) {
  return safeEquals(cookies.get(WORLD_LORE_COOKIE)?.value ?? "", WORLD_LORE_TOKEN);
}

/** Share the archive's existing session across its server-rendered pages. */
export async function getWorldLoreAccess(astro: AstroGlobal) {
  astro.response.headers.set("Cache-Control", "private, no-store");
  astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
  let loginError = "";

  if (astro.request.method === "POST") {
    const form = await astro.request.formData();
    if (safeEquals(String(form.get("world-lore-password") ?? ""), WORLD_LORE_PASSWORD)) {
      astro.cookies.set(WORLD_LORE_COOKIE, WORLD_LORE_TOKEN, {
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 30,
        path: "/WorldLore",
        sameSite: "lax",
        secure: astro.url.protocol === "https:"
      });
      return { isUnlocked: true, loginError, redirect: astro.redirect(astro.url.pathname, 303) };
    }
    loginError = "The archive does not open to that phrase.";
  }

  return { isUnlocked: hasWorldLoreAccess(astro.cookies), loginError, redirect: null };
}

