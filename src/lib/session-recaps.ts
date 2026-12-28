import recapConfig from "../../content/session-recaps/arcs.json";
import part1Markdown from "../../content/session-recaps/part-1.md?raw";
import part2Markdown from "../../content/session-recaps/part-2.md?raw";
import part3Markdown from "../../content/session-recaps/part-3.md?raw";
import part4Markdown from "../../content/session-recaps/part-4.md?raw";

export interface RecapParagraph {
  text: string;
  redacted?: boolean;
}

export interface RecapSection {
  id: string;
  title: string;
  paragraphs: RecapParagraph[];
}

export interface RecapSession {
  number: number | null;
  date: string;
  title: string;
  subtitle?: string;
  anchor: string;
  sections: RecapSection[];
}

export interface RecapArc {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  volumeLabel: string;
  description: string;
  sourceFile: string;
  bookId: string;
  journalHref: string;
  cover: string;
  background: string;
  color: string;
  sessions: RecapSession[];
  sessionRange: string;
}

interface RecapArcSource {
  slug: string;
  title: string;
  shortTitle: string;
  volumeLabel: string;
  description: string;
  sourceFile: string;
  bookId: string;
  cover: string;
  background: string;
  color: string;
  markdown: string;
}

interface RecapArcConfig {
  slug: string;
  title: string;
  shortTitle: string;
  volumeLabel: string;
  description: string;
  sourceFile: string;
  bookId: string;
  cover: string;
  background: string;
  color: string;
}

interface DraftSection {
  title: string;
  lines: string[];
}

interface ParsedSectionDraft {
  title: string;
  paragraphs: RecapParagraph[];
}

type DraftSession = Omit<RecapSession, "sections">;

interface RedactionRange {
  sourceFile: string;
  startLine: number;
  endLine: number;
  label: string;
}

interface RecapConfig {
  arcs: RecapArcConfig[];
  redactions: RedactionRange[];
}

const markdownBySourceFile: Record<string, string> = {
  "content/session-recaps/part-1.md": part1Markdown,
  "content/session-recaps/part-2.md": part2Markdown,
  "content/session-recaps/part-3.md": part3Markdown,
  "content/session-recaps/part-4.md": part4Markdown
};

const { arcs, redactions } = recapConfig as RecapConfig;

const arcSources: RecapArcSource[] = arcs.map((source) => {
  const markdown = markdownBySourceFile[source.sourceFile];

  if (!markdown) {
    throw new Error(`No recap markdown registered for ${source.sourceFile}`);
  }

  return {
    ...source,
    markdown
  };
});

const redactionNotice = (label: string) =>
  `[Redacted for player-facing publication: ${label}.]`;

const selectedRedactions = redactions;

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toParagraphs = (lines: string[]) =>
  lines
    .join("\n")
    .split(/\n{2,}/)
    .map((paragraph) =>
      paragraph
        .replace(/\s*\n\s*/g, " ")
        .trim()
        .replace(/^\*(.+)\*$/u, "$1")
    )
    .filter(Boolean);

const toRecapParagraphs = (lines: string[]): RecapParagraph[] =>
  toParagraphs(lines).map((text) => ({
    text,
    redacted: text.startsWith("[Redacted for player-facing publication:")
  }));

const applyRedactions = (source: RecapArcSource) => {
  const ranges = selectedRedactions.filter(
    (redaction) => redaction.sourceFile === source.sourceFile
  );

  if (ranges.length === 0) {
    return source.markdown;
  }

  const lines = source.markdown.replace(/\r\n?/g, "\n").split("\n");

  ranges.forEach((range) => {
    lines[range.startLine - 1] = redactionNotice(range.label);

    for (let index = range.startLine; index < range.endLine; index += 1) {
      lines[index] = "";
    }
  });

  return lines.join("\n");
};

const getSessionRange = (sessions: RecapSession[]) => {
  const first = sessions[0]?.number;
  const last = sessions[sessions.length - 1]?.number;

  if (!first || !last) {
    return "No sessions";
  }

  return first === last ? `Session ${first}` : `Sessions ${first}–${last}`;
};

export const parseRecapSessions = (markdown: string): RecapSession[] => {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const sessions: RecapSession[] = [];

  let activeSession: DraftSession | null = null;
  let activeSection: DraftSection | null = null;
  let draftSections: ParsedSectionDraft[] = [];

  const flushSection = () => {
    if (!activeSection) {
      return;
    }

    const paragraphs = toRecapParagraphs(activeSection.lines);
    if (paragraphs.length > 0) {
      draftSections.push({
        title: activeSection.title,
        paragraphs
      });
    } else if (
      activeSession &&
      activeSection.title !== "Recap" &&
      draftSections.every((section) => section.title === "Recap")
    ) {
      // A standalone heading before the first scene names the whole session.
      activeSession.subtitle ??= activeSection.title;
    }

    activeSection = null;
  };

  const flushSession = () => {
    flushSection();

    if (!activeSession || draftSections.length === 0) {
      activeSession = null;
      draftSections = [];
      return;
    }

    const anchor = activeSession.anchor;
    const sections = draftSections.map((section, index) => ({
      id: `${anchor}-${slugify(section.title) || index + 1}`,
      title: section.title,
      paragraphs: section.paragraphs
    }));

    sessions.push({
      ...activeSession,
      sections
    });

    activeSession = null;
    draftSections = [];
  };

  lines.forEach((line) => {
    const sessionMatch = line.match(/^##\s+Session\s+(\d+(?:\.\d+)?)\s+-\s+(.+)$/);
    if (sessionMatch) {
      flushSession();
      const number = Number(sessionMatch[1]);
      activeSession = {
        number,
        anchor: `session-${number}`,
        date: sessionMatch[2]?.trim() ?? "",
        title: `Session ${number}`
      };
      return;
    }

    if (/^## (?:Epilogue|Ending Notes)\s*$/i.test(line)) {
      flushSession();
      activeSession = { number: null, date: "", title: "Epilogue", anchor: "epilogue" };
      return;
    }

    const sectionMatch = line.match(/^###\s+(.+)$/);
    if (sectionMatch && activeSession) {
      flushSection();
      activeSection = {
        title: sectionMatch[1]?.trim() ?? "Recap",
        lines: []
      };
      return;
    }

    if (!activeSession) {
      return;
    }

    if (!activeSection) {
      activeSection = {
        title: "Recap",
        lines: []
      };
    }

    activeSection.lines.push(line);
  });

  flushSession();
  return sessions;
};

const parseArc = (source: RecapArcSource): RecapArc => {
  const sessions = parseRecapSessions(applyRedactions(source));
  return {
    slug: source.slug,
    href: `/session-recaps/${source.slug}`,
    title: source.title,
    shortTitle: source.shortTitle,
    volumeLabel: source.volumeLabel,
    description: source.description,
    sourceFile: source.sourceFile,
    bookId: source.bookId,
    journalHref: `/library#${source.bookId}/read`,
    cover: source.cover,
    background: source.background,
    color: source.color,
    sessions,
    sessionRange: getSessionRange(sessions)
  };
};

export const recapArcs = arcSources.map(parseArc);

export const getRecapArc = (slug: string | undefined) =>
  recapArcs.find((arc) => arc.slug === slug);
