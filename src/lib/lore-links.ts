import { nobleFamilies } from "./noble-families";
import { cities } from "./cities";

// Keep the spelling of the source text, including older surname variants.
const familyAliases: Record<string, string[]> = {
  "house-caelthorne": ["Caelthorn", "Kaelthorn", "Kaelthorne"],
  "house-ardyne": ["Ardyn"]
};
const entities = new Map<string, string>();
for (const family of nobleFamilies) {
  const surname = family.name.replace(/^House /, "");
  for (const alias of [surname, ...(familyAliases[family.id] ?? [])]) {
    entities.set(alias.toLowerCase(), family.href);
    entities.set(`house ${alias}`.toLowerCase(), family.href);
    entities.set(`${alias}s`.toLowerCase(), family.href);
  }
}
for (const city of cities) entities.set(city.name.toLowerCase(), city.href);
entities.set("reedbank", "/WorldLore/cities/thalmyre#general-info-reedbank--northern-slum-town");
entities.set("cinderwash", "/WorldLore/cities/thalmyre#general-info-cinderwash--southern-slum-town");
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = new RegExp(`\\b(${[...entities.keys()].sort((a, b) => b.length - a.length).map(escape).join("|")})\\b`, "gi");
export interface LoreTextPart { text: string; href?: string }
export function linkLoreText(text: string): LoreTextPart[] {
  const parts: LoreTextPart[] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index!;
    if (index > cursor) parts.push({ text: text.slice(cursor, index) });
    parts.push({ text: match[0], href: entities.get(match[0].toLowerCase()) });
    cursor = index + match[0].length;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) });
  return parts;
}
