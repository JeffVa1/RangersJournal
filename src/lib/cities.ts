import { worldTodayGroups } from "./world-lore";
import { nobleFamilies } from "./noble-families";
import mapManifest from "../../content/world-lore/city-maps.json";
import ebonmereLandmarks from "../../content/world-lore/cities/Ebonmere/Ebonmere-landmarks.json";

const sourceDocuments = import.meta.glob<string>("../../content/world-lore/cities/*/*.md", {
  query: "?raw", import: "default", eager: true
});
const moduleSources = import.meta.glob<string>("../../content/world-lore/cities/*/Modules/**/*.md", {
  query: "?raw", import: "default", eager: true
});
const documentOrder = ["general-info", "college", "library", "political-structure", "guilds", "npcs", "shops", "current-events", "bulletin-boards", "news-articles", "underground", "map-notes"];
const documentTitles: Record<string, string> = {
  "general-info": "General information", "political-structure": "Politics & government",
  college: "The College", library: "Library",
  guilds: "Guilds & factions", npcs: "People & NPCs", shops: "Shops & services",
  "current-events": "Current events", "bulletin-boards": "Bulletin boards",
  "news-articles": "News articles", underground: "Underground · DM Only", "map-notes": "Map notes"
};
export interface CityDocument { id: string; title: string; source: string; sourcePath: string; markdown: string; isEmpty: boolean }
export interface CityModule { id: string; title: string; summary: string; documents: CityDocument[] }
const readable = (value: string) => value.replace(/-/g, " ").replace(/^./, char => char.toUpperCase());
export const cityMaps = mapManifest.map(map => ({ ...map, href: `/WorldLore/cities/${map.city}/maps/${map.id}.webp` }));

const cityNames = [...new Set(Object.keys(sourceDocuments).map(path => path.split("/").at(-2)!))];
export const cities = cityNames.map(name => {
  const id = name.toLowerCase();
  const capital = worldTodayGroups.find(group => group.id === "drakensport")!;
  const overview = worldTodayGroups.flatMap(group => group.items).find(item => item.title === name);
  const kind = id === "drakensport" ? "Imperial capital" : id === "irillis" ? "Ruined city" : "Great city";
  const documents: CityDocument[] = Object.entries(sourceDocuments)
    .filter(([path]) => path.split("/").at(-2) === name)
    .map(([path, markdown]) => {
      const source = path.split("/").at(-1)!;
      const id = source.replace(/\.md$/, "");
      const body = markdown.replace(/^#{1,6} .*$/gm, "").replace(/<!--[\s\S]*?-->/g, "")
        .replace(/^\s*- \*\*[^*]+:\*\*\s*$/gm, "").trim();
      return { id, title: documentTitles[id] ?? readable(id), source, sourcePath: path, markdown, isEmpty: !body };
    }).sort((a, b) => {
      const rank = (id: string) => documentOrder.includes(id) ? documentOrder.indexOf(id) : documentOrder.length;
      return rank(a.id) - rank(b.id) || a.title.localeCompare(b.title);
    });
  const modulePaths = Object.entries(moduleSources).filter(([path]) => path.split("/").at(-4) === name);
  const modules: CityModule[] = [...new Set(modulePaths.map(([path]) => path.split("/").at(-2)!))].map(folder => {
    const moduleId = `module-${folder.toLowerCase()}`;
    const files = modulePaths.filter(([path]) => path.split("/").at(-2) === folder);
    const overview = files.find(([path]) => path.endsWith("/README.md"))?.[1] ?? "";
    return {
      id: moduleId,
      title: overview.match(/^# (.+)/m)?.[1] ?? readable(folder),
      summary: overview.match(/^\*\*(.+?)\*\*/m)?.[1].replace(/^DM ONLY\s*·\s*/, "").replace(/\.$/, "") ?? "DM session module",
      documents: files.map(([path, markdown]) => {
        const source = path.split("/").at(-1)!;
        const stem = source.replace(/\.md$/, "");
        return { id: `${moduleId}-${stem.toLowerCase()}`, source, sourcePath: path, markdown, isEmpty: false,
          title: stem === "README" ? "Overview" : readable(stem) };
      }).sort((a, b) => {
        const rank = (doc: CityDocument) => doc.source === "run-guide.md" ? 0 : doc.source === "README.md" ? 1 : 2;
        return rank(a) - rank(b) || a.title.localeCompare(b.title);
      })
    };
  }).sort((a, b) => a.title.localeCompare(b.title));
  const moduleIndex = moduleSources[`../../content/world-lore/cities/${name}/Modules/README.md`];
  return {
    id, name, kind, href: `/WorldLore/cities/${id}`, documents,
    modules,
    moduleBriefing: moduleIndex ? { id: "module-briefing", title: "Continuity & session briefing", source: "README.md",
      sourcePath: `../../content/world-lore/cities/${name}/Modules/README.md`, markdown: moduleIndex, isEmpty: false } satisfies CityDocument : null,
    summary: overview?.blocks.find(block => block.type === "paragraph")?.text ?? (id === "drakensport" ? capital.summary : `The recorded history and people of ${name}.`),
    specialty: overview?.meta.find(meta => meta.label === "Specialty" || meta.label === "Role")?.value ?? (id === "drakensport" ? "Imperial capital · Seven rings" : "City archive"),
    families: nobleFamilies.filter(family => family.seat === name),
    capitalRings: id === "drakensport" ? capital.items : [],
    maps: cityMaps.filter(map => map.city === id),
    landmarks: id === "ebonmere" ? ebonmereLandmarks : null
  };
}).sort((a, b) => a.id === "drakensport" ? -1 : b.id === "drakensport" ? 1 : a.name.localeCompare(b.name));

export type City = typeof cities[number];
