import worldLoreMeta from "../../content/world-lore/meta.json";
import seraphMarkdown from "../../content/world-lore/seraph.md?raw";
import timelineMarkdown from "../../content/world-lore/timeline.md?raw";
import worldTodayMarkdown from "../../content/world-lore/world-today.md?raw";

export interface LoreLink {
  label: string;
  href: string;
}

export interface LoreImage {
  src: string;
  alt: string;
  caption: string;
}

export interface LoreTextBlock {
  type: "paragraph" | "list";
  text?: string;
  items?: string[];
}

export interface TimelineEvent {
  id: string;
  title: string;
  era: string;
  group: string;
  summary: string;
  images: LoreImage[];
  links: LoreLink[];
  blocks: LoreTextBlock[];
}

export interface SeraphNode {
  id: string;
  name: string;
  kind: string;
  syllable: string;
  branch: string;
  summary: string;
  color: string;
  image: string;
  blocks: LoreTextBlock[];
  panels: { title: string; blocks: LoreTextBlock[] }[];
}

export interface WorldLoreMeta {
  label: string;
  value: string;
}

export interface WorldLoreItem {
  id: string;
  title: string;
  image: string;
  meta: WorldLoreMeta[];
  blocks: LoreTextBlock[];
}

export interface WorldLoreGroup {
  id: string;
  title: string;
  summary: string;
  blocks: LoreTextBlock[];
  items: WorldLoreItem[];
}

interface HeadingSection {
  title: string;
  lines: string[];
}

interface Attribute {
  label: string;
  value: string;
}

const normalizeKey = (key: string) => key.toLowerCase().replace(/[^a-z0-9]+/g, "");

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stripComments = (markdown: string) =>
  markdown.replace(/<!--[\s\S]*?-->/g, "").replace(/\r\n?/g, "\n");

const trimBlankLines = (lines: string[]) => {
  const nextLines = [...lines];

  while (nextLines[0]?.trim() === "") {
    nextLines.shift();
  }

  while (nextLines[nextLines.length - 1]?.trim() === "") {
    nextLines.pop();
  }

  return nextLines;
};

const splitHeadingSections = (lines: string[], level: 2 | 3) => {
  const marker = "#".repeat(level);
  const sections: HeadingSection[] = [];
  let activeSection: HeadingSection | null = null;

  for (const line of lines) {
    if (line.startsWith(`${marker} `)) {
      if (activeSection) {
        activeSection.lines = trimBlankLines(activeSection.lines);
        sections.push(activeSection);
      }

      activeSection = {
        title: line.slice(marker.length + 1).trim(),
        lines: []
      };
      continue;
    }

    if (activeSection) {
      activeSection.lines.push(line);
    }
  }

  if (activeSection) {
    activeSection.lines = trimBlankLines(activeSection.lines);
    sections.push(activeSection);
  }

  return sections;
};

const splitIntroAndSections = (markdown: string, level: 2 | 3) => {
  const lines = stripComments(markdown).split("\n");
  const marker = "#".repeat(level);
  const firstSectionIndex = lines.findIndex((line) => line.startsWith(`${marker} `));
  const introLines =
    firstSectionIndex === -1 ? lines : lines.slice(0, Math.max(firstSectionIndex, 0));
  const sectionLines = firstSectionIndex === -1 ? [] : lines.slice(firstSectionIndex);

  return {
    intro: parseTextBlocks(
      trimBlankLines(introLines.filter((line) => !line.startsWith("# ")))
    ),
    sections: splitHeadingSections(sectionLines, level)
  };
};

const parseAttributes = (lines: string[]) => {
  const attrs: Record<string, Attribute> = {};
  const body: string[] = [];
  let readingAttributes = true;
  let sawAttribute = false;

  lines.forEach((line) => {
    if (readingAttributes) {
      if (line.trim() === "") {
        if (sawAttribute) {
          readingAttributes = false;
        }

        return;
      }

      const match = line.match(/^([A-Za-z][A-Za-z0-9 /&'-]*):\s*(.*)$/);
      if (match) {
        const label = match[1]?.trim() ?? "";
        attrs[normalizeKey(label)] = {
          label,
          value: match[2]?.trim() ?? ""
        };
        sawAttribute = true;
        return;
      }

      readingAttributes = false;
    }

    body.push(line);
  });

  return {
    attrs,
    body: trimBlankLines(body)
  };
};

const getAttr = (attrs: Record<string, Attribute>, key: string) =>
  attrs[normalizeKey(key)]?.value ?? "";

const encodeImagePath = (value: string) => (value ? encodeURI(value) : "");

const parseLinks = (value: string): LoreLink[] =>
  Array.from(value.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)).map((match) => ({
    label: match[1] ?? "",
    href: match[2] ?? ""
  }));

const parseImages = (value: string): LoreImage[] =>
  value
    .split("|")
    .map((item) => {
      const [src = "", alt = "", caption = ""] = item
        .split("::")
        .map((part) => part.trim());

      return {
        src: encodeImagePath(src),
        alt,
        caption
      };
    })
    .filter((image) => image.src);

export function parseTextBlocks(lines: string[]): LoreTextBlock[] {
  const blocks: LoreTextBlock[] = [];
  let paragraph: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) {
      return;
    }

    blocks.push({
      type: "paragraph",
      text: paragraph.join(" ").replace(/\s+/g, " ").trim()
    });
    paragraph = [];
  };

  const flushList = () => {
    if (listItems.length === 0) {
      return;
    }

    blocks.push({
      type: "list",
      items: listItems
    });
    listItems = [];
  };

  lines.forEach((line) => {
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      flushParagraph();
      flushList();
      return;
    }

    if (trimmedLine.startsWith("- ")) {
      flushParagraph();
      listItems.push(trimmedLine.slice(2).trim());
      return;
    }

    flushList();
    paragraph.push(trimmedLine);
  });

  flushParagraph();
  flushList();

  return blocks.filter(
    (block) => Boolean(block.text) || Boolean(block.items && block.items.length > 0)
  );
}

const timelineSource = splitIntroAndSections(timelineMarkdown, 2);
const seraphSource = splitIntroAndSections(seraphMarkdown, 2);
const worldTodaySource = splitIntroAndSections(worldTodayMarkdown, 2);

export const timelineIntro = timelineSource.intro;
export const seraphIntro = seraphSource.intro;
export const worldTodayIntro = worldTodaySource.intro;

export const worldLoreSigilArt = encodeURI(worldLoreMeta.sigilArt);
export const worldLoreSeraphArt = encodeURI(worldLoreMeta.seraphArt);

export const timelineEvents: TimelineEvent[] = timelineSource.sections.map(
  (section) => {
    const { attrs, body } = parseAttributes(section.lines);

    return {
      id: slugify(section.title),
      title: section.title,
      era: getAttr(attrs, "Era"),
      group: getAttr(attrs, "Group"),
      summary: getAttr(attrs, "Summary"),
      images: parseImages(getAttr(attrs, "Images") || getAttr(attrs, "Image")),
      links: parseLinks(getAttr(attrs, "Links")),
      blocks: parseTextBlocks(body)
    };
  }
);

// Consecutive entries with a group share one disclosure in the navigator.
export const timelineNavigation: { label: string; events: TimelineEvent[] }[] = [];
for (const event of timelineEvents) {
  const previous = timelineNavigation.at(-1);
  if (event.group && previous?.label === event.group) {
    previous.events.push(event);
  } else {
    timelineNavigation.push({ label: event.group, events: [event] });
  }
}

export const seraphNodes: SeraphNode[] = seraphSource.sections.map((section) => {
  const { attrs, body } = parseAttributes(section.lines);
  const { intro, sections } = splitIntroAndSections(body.join("\n"), 3);

  return {
    id: slugify(section.title),
    name: section.title,
    kind: getAttr(attrs, "Kind"),
    syllable: getAttr(attrs, "Syllable"),
    branch: getAttr(attrs, "Branch"),
    summary: getAttr(attrs, "Summary"),
    color: getAttr(attrs, "Color") || "#f2c14e",
    image: encodeImagePath(getAttr(attrs, "Image")),
    blocks: intro,
    panels: sections.map(({ title, lines }) => ({ title, blocks: parseTextBlocks(lines) }))
  };
});

export const seraphPhysicalNodes = seraphNodes.filter(
  (node) => normalizeKey(node.branch) === "physicalelements"
);

export const seraphAspectNodes = seraphNodes.filter(
  (node) => normalizeKey(node.branch) === "syllables"
);

export const worldTodayGroups: WorldLoreGroup[] = worldTodaySource.sections.map(
  (section) => {
    const childSections = splitHeadingSections(section.lines, 3);
    const firstChildIndex = section.lines.findIndex((line) => line.startsWith("### "));
    const groupLines =
      firstChildIndex === -1 ? section.lines : section.lines.slice(0, firstChildIndex);
    const { attrs, body } = parseAttributes(groupLines);

    return {
      id: slugify(section.title),
      title: section.title,
      summary: getAttr(attrs, "Summary"),
      blocks: parseTextBlocks(body),
      items: childSections.map((childSection) => {
        const parsedChild = parseAttributes(childSection.lines);
        const image = encodeImagePath(getAttr(parsedChild.attrs, "Image"));
        const meta = Object.entries(parsedChild.attrs)
          .filter(([key, attr]) => key !== "image" && attr.value)
          .map(([, attr]) => ({
            label: attr.label,
            value: attr.value
          }));

        return {
          id: slugify(childSection.title),
          title: childSection.title,
          image,
          meta,
          blocks: parseTextBlocks(parsedChild.body)
        };
      })
    };
  }
);
