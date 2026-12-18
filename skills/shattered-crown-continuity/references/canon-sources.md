# Canon Sources

## Authority Order

Use this order when sources disagree:

1. The user's latest direct instruction or correction in the active thread.
2. Current repo source files in `content`, plus parser/route code in `src/lib` and `src/pages`.
3. Reference notes in this skill.
4. Prior memory or older summaries, clearly marked if not reverified.
5. Inference, clearly labeled as an assumption or proposal.

Do not treat generated prose as canon until the user accepts it or it is saved into the canonical source file.

## Core Repo Sources

- Session recap source markdown:
  - `content/session-recaps/part-1.md`: Part I, "The Lost Scroll", Sessions 1-6.
  - `content/session-recaps/part-2.md`: Part II, "The Pit", Sessions 7-11.
  - `content/session-recaps/part-3.md`: Part III source, Sessions 12-25. Session 23 on 6/1/26, "The Case Against the Iron Aunt", ends as Ace and Rellim begin the heist. The June 7 search of Valera's chambers is Session 24. The June 15 war-room battle is Session 25.
  - `content/session-recaps/part-4.md`: Part IV source, beginning with `Session 26 - 7/15/26`, "Beneath Borrowed Colors". Session 27 dated 9/30/26, "When Time Runs Out", covers Aethon's death, regrouping, and the Ravenshade lead concerning Ace's brother. Session 28 dated 10/14/26, "A Song Before the Reckoning", covers departure for Thalmyre and ends riding toward Reedbank after Evander's money is stolen. Session 29 on 10/20/26, "What the Lake Gave Back", follows the stolen purse to Tess in Reedbank and ends with the destruction of the fused undead creature and the discovery of Nullite on Lake Lethren's eastern island.
    - `Session 30 - 11/26/26`, "Where the Bubbles Led", covers Dirk's return, the spearfish, temporary tax relief, Jett's gang, the Reed and Oar, and the sewer ambush. Ace is taken through the acid and calls for help.
    - `Session 31 - 12/8/26`, "The Professor Beneath the Scales", is the latest completed recap. The party frees Ace, defeats Professor Corven Halst, saves Jett and finds Cedric Sandsmith. The companions take a short rest in the sewer cells after Kaelthar dispels Cedric's scales. Rellim keeps his exchange with the voice private. Session 32 follows.
  - `content/session-recaps/arcs.json`: public recap arc metadata and public redaction ranges.
- Public recap routing and redaction behavior:
  - `content/session-recaps/arcs.json`: controls which recap arcs are exposed publicly and which line ranges are redacted.
  - `src/lib/session-recaps.ts`: parses configured recap arcs and applies configured redactions.
  - `src/pages/session-recaps.astro` and `src/pages/session-recaps/[arc].astro`: rendered recap surfaces.
- World lore source markdown:
  - `content/world-lore/world-today.md`: political structure, major cities, royal houses, propaganda.
  - `content/world-lore/timeline.md`: broad history and current-era arc summaries.
  - `content/world-lore/seraph.md`: Seraph, Nullite, blue crystal, and seven aspects.
  - `content/world-lore/cities/<City>/*.md`: DM-facing city planning dossiers.
  - `content/world-lore/meta.json`: world-lore display asset defaults.
  - `src/lib/world-lore.ts`: parser for world-lore markdown attributes and sections.
- Character profile sources:
  - `content/character-profiles/**/profile.json`: website profile data and equipment, grouped by category folders such as `main-party`.
  - Treat profile stats and placeholder fields cautiously. Some profiles contain generic or stale values; confirm story facts against recap markdown before using them as canon.
- Book/library sources:
  - `content/books/books.json`
  - `content/books/book*/manifest.json`
  - `content/books/book*/synopsis.txt`
  - `public/assets/books/book*/*`: static book images only.

## Public And Private Boundaries

- Part I and Part II are the public recap arcs currently listed in `content/session-recaps/arcs.json`.
- Part III and Part IV can exist as source markdown without being public. Do not add them to `content/session-recaps/arcs.json` or route indexes unless the user explicitly asks to publish or wire them.
- `content/session-recaps/arcs.json` contains selected redaction ranges for public Part I/II recap rendering. Do not remove or weaken redactions without explicit approval.
- World-lore pages are public-facing by default once wired. Before adding secrets there, confirm whether the content is meant for players, public readers, or DM-only planning.
- High-risk spoiler areas include bloodline or true-name reveals, private patron visions, explicit Seraph aspect lore, Nullite/Dominion/Whimsy/Biigs exposition, hidden NPC identities, private bargains, and omniscient statements about what the God-King knows.

## Source Loading Recipes

For recap writing:

1. Read the target recap part file.
2. Read the prior session, the new session notes supplied by the user, and any source file that controls publication if the user mentions the website.
3. Check `references/writing-style.md` for voice and structure.
4. Check `references/continuity-ledger.md` for active hooks and unresolved consequences.

For a table read:

1. Read the most recent completed recap.
2. If the table read is for a next session, include only what players should remember at the table.
3. Return the copy/paste block directly in chat when requested.

For session, quest, city, or dungeon planning:

1. Read the latest recap source.
2. Read the relevant world-lore file(s).
3. Read `references/session-planning.md`.
4. Separate established facts from new DM options.

For website content:

1. Read the target content file and the parser or route file that consumes it.
2. Check `references/website-content.md`.
3. Preserve parser shape, file visibility, and public/private boundary.

## Parser Notes

- Recap sessions are organized with `## Session N - date` headings and `###` scene headings.
- The current public recap parser in `src/lib/session-recaps.ts` matches integer session numbers. Be cautious around special headings such as `Session 19.5`; verify rendered behavior before relying on it publicly.
- World-lore markdown uses heading sections plus simple `Key: value` attribute lines. Preserve those conventions when editing.
