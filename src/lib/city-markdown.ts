import { createMarkdownProcessor, rehypeHeadingIds, type RemarkPlugin, type RehypePlugin } from "@astrojs/markdown-remark";
import { posix } from "node:path";
import { linkLoreText } from "./lore-links";
import { cities, type City, type CityDocument } from "./cities";
import type { Root, Element, RootContent } from "hast";

interface MarkdownNode { type: string; value?: string; url?: string; children?: MarkdownNode[] }
export interface CityHeading { id: string; title: string; level: number; scene: boolean; group?: boolean }
export interface CitySearchEntry { city: string; cityName: string; title: string; context: string; text: string; href: string }
export interface RenderedCityDocument { html: string; headings: CityHeading[]; entries: CitySearchEntry[] }
export const allCityDocuments = (city: City) => [...city.documents, ...(city.moduleBriefing ? [city.moduleBriefing] : []), ...city.modules.flatMap(module => module.documents)];

const remarkLoreLinks: RemarkPlugin<[{ city: City; document: CityDocument }]> = ({ city, document }) => tree => {
  const visit = (node: MarkdownNode) => {
    if (["code", "inlineCode", "html"].includes(node.type)) return;
    if (node.type === "link" || node.type === "definition") {
      if (node.url?.startsWith("#")) node.url = `${city.href}#${document.id}-${node.url.slice(1)}`;
      else if (node.url && /\.md(?:#.*)?$/.test(node.url)) {
        const [file, hash] = node.url.split("#");
        const targetPath = posix.normalize(posix.join(posix.dirname(document.sourcePath), file));
        const targetCity = cities.find(item => allCityDocuments(item).some(doc => posix.normalize(doc.sourcePath) === targetPath));
        const target = targetCity && allCityDocuments(targetCity).find(doc => posix.normalize(doc.sourcePath) === targetPath);
        if (target) node.url = `${targetCity!.href}#${target.id}${hash ? `-${hash}` : ""}`;
        else { node.type = "emphasis"; delete node.url; }
      }
      return;
    }
    if (!node.children) return;
    node.children = node.children.flatMap(child => {
      if (child.type === "text") return linkLoreText(child.value ?? "").map(part => part.href
        ? { type: "link", url: part.href, children: [{ type: "text", value: part.text }] }
        : { type: "text", value: part.text });
      visit(child);
      return [child];
    });
  };
  visit(tree);
};

const plain = (node: Root | RootContent): string => node.type === "text" ? node.value : "children" in node ? node.children.map(plain).join(" ").replace(/\s+/g, " ").trim() : "";
const rendered = new Map<string, Promise<RenderedCityDocument>>();

export function getRenderedCityDocument(city: City, document: CityDocument): Promise<RenderedCityDocument> {
  const key = `${city.id}/${document.id}`;
  if (!rendered.has(key)) rendered.set(key, (async () => {
    const headings: CityHeading[] = [];
    const entries: CitySearchEntry[] = [];
    const module = city.modules.find(item => item.documents.some(doc => doc.id === document.id));
    const context = [city.name, module?.title, document.title].filter(Boolean).join(" / ");
    const structure: RehypePlugin = () => tree => {
      let current: CitySearchEntry = { city: city.id, cityName: city.name, title: document.title, context, text: "", href: `${city.href}#${document.id}` };
      entries.push(current);
      const ancestors: string[] = [];
      for (const node of tree.children) {
        if (node.type === "element" && /^h[1-6]$/.test(node.tagName)) {
          const level = Number(node.tagName[1]);
          const title = plain(node);
          const id = `${document.id}-${node.properties.id}`;
          node.properties.id = id;
          const scene = document.source === "run-guide.md" && level === 2 && /^[A-Z]\d+[A-Z]?\s*[—–-]/.test(title);
          headings.push({ id, title, level, scene });
          ancestors.length = level - 1;
          current = { city: city.id, cityName: city.name, title, context: [context, ...ancestors.filter(Boolean)].join(" / "), text: "", href: `${city.href}#${id}` };
          entries.push(current);
          ancestors[level - 1] = title;
          node.tagName = `h${Math.min(6, level + 2)}`;
        } else current.text += ` ${plain(node)}`;
      }
      const visit = (parent: Root | Element) => {
        for (let index = 0; index < parent.children.length; index++) {
          const node = parent.children[index];
          if (node.type !== "element") continue;
          visit(node);
          if (node.tagName === "table") parent.children[index] = {
            type: "element", tagName: "div", properties: { className: ["city-table-scroll"], tabIndex: 0, role: "region", ariaLabel: "Scrollable reference table" }, children: [node]
          };
        }
      };
      visit(tree);
      // Use a text-presentation fist so its gold color is consistent across platforms.
      const badge = (parent: Root | Element) => {
        parent.children = parent.children.flatMap(node => {
          if (node.type === "text" && node.value.includes("✊")) {
            return node.value.split(/✊\uFE0E?/).flatMap((value, index): RootContent[] => [
              ...(index ? [{ type: "element", tagName: "span", properties: { className: ["gilded-hand-mark"], role: "img", ariaLabel: "Confirmed Gilded Hand member", title: "Confirmed Gilded Hand member · DM only" }, children: [{ type: "text", value: "✊\uFE0E" }] } as Element] : []),
              { type: "text", value }
            ]);
          }
          if (node.type === "element") badge(node);
          return [node];
        });
      };
      badge(tree);
      if (document.id === "shops") {
        const groups: RootContent[] = [];
        let shop: Element | null = null;
        for (const node of tree.children) {
          const heading = node.type === "element" && headings.find(item => item.id === node.properties.id && item.level === 2);
          if (heading) {
            shop = { type: "element", tagName: "details", properties: { className: ["city-shop"], id: heading.id, "data-city-shop": heading.title }, children: [
              { type: "element", tagName: "summary", properties: {}, children: [{ type: "element", tagName: city.id === "thalmyre" ? "h4" : "h3", properties: {}, children: [{ type: "text", value: heading.title }] }] }
            ] };
            groups.push(shop);
          } else if (shop && node.type !== "doctype") shop.children.push(node);
          else groups.push(node);
        }
        const emptyShopIds = new Set(groups.filter(node => node.type === "element" && node.tagName === "details" && !node.children.some((child, index) => index > 0 && plain(child).trim().length > 0)).map(node => (node as Element).properties.id));
        tree.children = groups.filter(node => node.type !== "element" || !emptyShopIds.has(node.properties.id));
        for (let index = headings.length - 1; index >= 0; index--) if (emptyShopIds.has(headings[index].id)) headings.splice(index, 1);
        for (let index = entries.length - 1; index >= 0; index--) if (emptyShopIds.has(entries[index].href.split("#")[1])) entries.splice(index, 1);
        if (city.id === "thalmyre") {
          const introduction: RootContent[] = [];
          const towns = ["Thalmyre", "Reedbank", "Cinderwash"].map(town => {
            const id = `shops-town-${town.toLowerCase()}`;
            const shops = tree.children.filter(node => node.type === "element" && node.properties["data-city-shop"] && (
              town === "Thalmyre" ? !/Reedbank|Cinderwash/.test(String(node.properties["data-city-shop"])) : String(node.properties["data-city-shop"]).includes(town)
            ));
            headings.push({ id, title: town, level: 2, scene: false, group: true });
            entries.push({ city: city.id, cityName: city.name, title: `${town} shops & services`, context, text: shops.map(plain).join(" "), href: `${city.href}#${id}` });
            return { type: "element", tagName: "details", properties: { id, className: ["city-shop-town"], open: true, "data-shop-town": town }, children: [
              { type: "element", tagName: "summary", properties: {}, children: [{ type: "element", tagName: "h3", properties: {}, children: [{ type: "text", value: `${town} · ${shops.length} shops & services` }] }] },
              ...shops
            ] } as Element;
          });
          tree.children.forEach(node => { if (node.type !== "element" || !node.properties["data-city-shop"]) introduction.push(node); });
          tree.children = [...introduction, ...towns];
        }
      }
      if (document.id === "college" || document.id === "library") {
        const grouped: RootContent[] = [];
        let section: Element | null = null;
        let category: Element | null = null;
        let books = false;
        for (const node of tree.children) {
          const heading = node.type === "element" ? headings.find(item => item.id === node.properties.id) : undefined;
          if (heading?.level === 2 && node.type === "element") {
            section = { type: "element", tagName: "details", properties: { id: heading.id, className: ["city-reference-panel"], "data-reference-panel": heading.title }, children: [
              { type: "element", tagName: "summary", properties: {}, children: [{ type: "element", tagName: "h3", properties: {}, children: [{ type: "text", value: heading.title }] }] }
            ] };
            grouped.push(section);
            category = null;
            books = document.id === "library" && heading.title === "Books";
          } else if (books && section && heading?.level === 3 && node.type === "element") {
            category = { type: "element", tagName: "details", properties: { id: heading.id, className: ["city-reference-subpanel"], "data-book-category": heading.title }, children: [
              { type: "element", tagName: "summary", properties: {}, children: [{ type: "element", tagName: "h4", properties: {}, children: [{ type: "text", value: heading.title }] }] }
            ] };
            section.children.push(category);
          } else if (category && node.type !== "doctype") category.children.push(node);
          else if (section && node.type !== "doctype") section.children.push(node);
          else grouped.push(node);
        }
        tree.children = grouped;
      }
    };
    const processor = await createMarkdownProcessor({
      syntaxHighlight: false, smartypants: false, gfm: true,
      remarkRehype: { allowDangerousHtml: false },
      remarkPlugins: [[remarkLoreLinks, { city, document }]],
      rehypePlugins: [rehypeHeadingIds, structure]
    });
    const html = (await processor.render(document.markdown)).code;
    return { html, headings, entries };
  })());
  return rendered.get(key)!;
}

export async function renderCityDocument(city: City, document: CityDocument) { return (await getRenderedCityDocument(city, document)).html; }
export async function getCitySearchEntries() {
  return (await Promise.all(cities.flatMap(city => allCityDocuments(city).filter(doc => !doc.isEmpty).map(doc => getRenderedCityDocument(city, doc)))))
    .flatMap(doc => doc.entries).filter(entry => entry.text.trim() || entry.title);
}
