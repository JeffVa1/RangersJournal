import { parseTextBlocks, type LoreTextBlock } from "./world-lore";

export interface FamilySection {
  id: string;
  title: string;
  blocks: LoreTextBlock[];
  entries: { title: string; blocks: LoreTextBlock[] }[];
}

export interface NobleFamily {
  id: string;
  name: string;
  order: number;
  standing: "Great Six" | "Lesser Six";
  lineage: string;
  seat: string;
  image: string;
  summary: string;
  status: string;
  href: string;
  sections: FamilySection[];
}

// Imported only by server frontmatter. The private documents are not public assets.
const documents = import.meta.glob<string>("../../content/world-lore/noble-families/*.md", {
  query: "?raw",
  import: "default",
  eager: true
});

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const nobleFamilies: NobleFamily[] = Object.entries(documents).map(([path, raw]): NobleFamily => {
  const text = raw.replace(/\r\n?/g, "\n").replace(/<!--[\s\S]*?-->/g, "");
  const [header, ...sections] = text.split(/^## /m);
  const headerLines = header.trim().split("\n");
  const name = headerLines.shift()?.replace(/^# /, "").trim() ?? "";
  const attributes = new Map(headerLines.filter(line => line.includes(":")).map(line => {
    const separator = line.indexOf(":");
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }));
  const required = (key: string) => {
    const value = attributes.get(key);
    if (!value) throw new Error(`Missing ${key} in noble-family document ${path}`);
    return value;
  };
  const id = path.split("/").pop()!.replace(/\.md$/, "");
  const standing = required("Standing");
  if (standing !== "Great Six" && standing !== "Lesser Six") throw new Error(`Invalid standing in ${path}`);
  const order = Number(required("Order"));
  if (!name || !Number.isInteger(order) || order < 1) throw new Error(`Invalid family identity in ${path}`);

  return {
    id, name, order, standing,
    lineage: required("Lineage"), seat: required("Seat"), image: required("Image"),
    summary: required("Summary"), status: required("Status"),
    href: `/WorldLore/noble-families/${id}`,
    sections: sections.map((section, index) => {
      const [title, ...lines] = section.trim().split("\n");
      const [intro, ...entries] = lines.join("\n").split(/^### /m);
      return {
        id: `${index + 1}-${slugify(title)}`,
        title,
        blocks: parseTextBlocks(intro.split("\n")),
        entries: entries.map(entry => {
          const [title, ...body] = entry.trim().split("\n");
          return { title, blocks: parseTextBlocks(body) };
        })
      };
    })
  };
}).sort((a, b) => a.order - b.order);

if (nobleFamilies.length !== 12 || new Set(nobleFamilies.map(family => family.order)).size !== 12) {
  throw new Error("The noble-family archive requires twelve uniquely ordered family documents.");
}

export const familyGroups = [
  { name: "Great Six", description: "The houses ruling Elandros's six great cities." },
  { name: "Lesser Six", description: "The houses holding power in the imperial capital, Drakensport." }
].map(group => ({ ...group, families: nobleFamilies.filter(family => family.standing === group.name) }));
