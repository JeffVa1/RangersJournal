---
name: shattered-crown-continuity
description: Story, recap, session-planning, quest, city, dungeon, lore, character, spoiler, and website-content continuity guidance for the RangersJournal / The Shattered Crown D&D campaign. Use when writing or revising campaign recaps, drafting "Last time on The Shattered Crown" table reads, planning future sessions, designing locations or adventures, checking canon, deciding player-facing versus private knowledge, or generating content for this repo's RangersJournal website.
---

# Shattered Crown Continuity

## Core Rule

Ground campaign work in the current repo sources before writing. Do not invent connective canon to cover gaps. If a fact is absent, conflicting, or based only on inference, label it clearly or ask the DM for the missing decision.

## Load Order

Read only the references needed for the request, then read the current source files they point to:

- `references/canon-sources.md`: use for authority order, source locations, recap/publication boundaries, and source-loading recipes.
- `references/writing-style.md`: use for recaps, table reads, campaign prose, and player-facing voice.
- `references/continuity-ledger.md`: use for party state, major arcs, open hooks, active threats, and spoiler risks.
- `references/session-planning.md`: use for future sessions, quests, cities, dungeons, factions, and encounter structures.
- `references/website-content.md`: use for Astro content work, route visibility, redactions, parser expectations, and build checks.

Always treat the user's latest direct correction as higher authority than these reference notes.

## Workflow

1. Classify the request: recap, table read, session plan, quest/city/dungeon design, lore/content writing, spoiler audit, or website edit.
2. Load the relevant reference file(s), then inspect the current repo files named there.
3. Identify the audience: DM-private, player-facing, or public website. Keep secrets out of player-facing/public copy unless the user explicitly approves disclosure.
4. Build a short continuity checklist before drafting: active characters, exact recent sequence, unresolved consequences, location status, and private knowledge.
5. Draft in the repo's established campaign voice: concrete action, named consequences, restrained lyricism, no omniscient reveals unless requested.
6. Re-check names, sequence, public/private boundaries, and route visibility before finalizing.
7. If editing repo content or code, preserve existing markdown/JSON/parser shapes and run the relevant validation, usually `npm run build` for website changes.

## Recaps

For new or revised recaps, read the target part file plus the immediately preceding session. Preserve exact scene order, character movement, and causal sequence, especially after user corrections.

Write recap markdown using the established shape:

```markdown
## Session N - date

### Session Title

### Scene Heading

Story paragraphs...
```

If the session is unpublished, keep the work in the source markdown only. Do not wire a new route or publish a new recap part unless the user explicitly asks.

## Planning

For session, quest, city, or dungeon planning, produce usable DM prep instead of vague lore. Anchor every new element to at least one existing campaign pressure: the God-King's empire, the Seraph aspects, House politics, the resistance, unresolved character arcs, or consequences from recent sessions.

Separate canon from proposals:

- `Established`: facts supported by repo sources or user-provided notes.
- `Likely`: cautious extrapolation from established facts.
- `New Option`: fresh content the DM can accept, reject, or revise.

## Website Content

Before writing public website content, check `references/website-content.md` and the current route/parser files. The repo currently separates source markdown from public visibility; do not assume a source file is published just because it exists.
