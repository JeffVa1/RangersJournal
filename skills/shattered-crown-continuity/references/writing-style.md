# Writing Style

## Campaign Voice

Write in polished DM chronicle prose: clear, dramatic, and grounded in concrete actions. Use past tense for completed recaps. Keep the camera close to what the party did, saw, heard, chose, and caused.

Prefer:

- Specific character actions over abstract summary.
- Consequences that connect scenes to the wider campaign.
- Short scene headings that sound like chapter beats.
- One to three focused paragraphs per scene unless the user asks for more.
- Earned dramatic phrasing, not constant grandeur.

Avoid:

- Inventing motives, dialogue, or unseen facts not present in notes.
- Compressing scene order so tightly that character movement or cause/effect becomes wrong.
- Overpromoting ordinary sentences into headings.
- Explaining hidden lore to players unless it was revealed in play or the user asks for DM-private text.

## Recap Shape

Use the existing recap markdown structure:

```markdown
## Session N - date

### Session Title

### Scene Heading

Paragraphs...
```

When revising an existing recap, preserve the surrounding structure and only change the requested session unless a continuity fix requires a narrow adjacent edit.

When the user supplies a correction, rebuild the affected passage around the exact corrected sequence. Do not merely add a sentence if the old ordering remains misleading.

## Table Reads

For a table read, produce a spoken recap the DM can paste directly into the session. The usual shape is:

```markdown
Last time on The Shattered Crown...

[Two to six paragraphs that recall the key events, emotional stakes, and immediate next decision.]
```

Keep table reads player-safe unless the user asks for DM-only narration. Emphasize what the characters know and what matters at the opening moment. If the user asks for the full copy/paste version, provide the full text in chat rather than a summary or file-only note.

## Session Planning Prose

For prep, use direct headings and practical bullets. Separate playable material from background lore. A strong session plan should include:

- Opening state.
- Primary tension.
- Key NPC agendas.
- Likely player choices.
- Scenes or locations.
- Clues and reveals.
- Consequences if the party ignores, delays, or escalates the problem.
- A table read or opening narration if useful.

## Website Copy

Public website copy should be more restrained than DM notes. It can be evocative, but it should not expose secrets that players have not earned. Use source markdown as the canonical place for long recap prose and route/parser files only for visibility and rendering behavior.
