# The Fifth Flame — Turning Points

Five original narrative scenes inspired by pivotal events already recorded in The Shattered Crown's session recaps. These are new compositions, using the established website artwork for character identity and costume.

| Character | Scene | Canon source |
| --- | --- | --- |
| Rellim | **The Father in the Pit** — recognizing his dying father among the prisoners, as memories of learning archery return | Part II, Session 10, “Chains Broken,” lines 341–355 |
| Ace | **Into the Fire** — dragging Seralyth Veynar from the burning room | Part III, Session 19.5, “The Heir's Door” / “Fire and Accusation,” lines 1071–1093 |
| Kaelthar | **The Vanishing Message** — copying Veythar's message before it disappears | Part III, Session 13, “The Secret of the Study,” lines 171–205 |
| Elyndor | **A Vision of Light** — waking to his celestial patron's first dawn vision | Part I, Session 2, “A Vision of Light,” lines 39–47 |
| Evander | **The Dragon Bows** — imposing his will on the purple crystal dragon in the Nullite Forge | Part II, Session 10, “The Crystal Dragon,” lines 305–319 |

## Ace's corrected reference

The website component `src/components/CharacterProfiles.astro` resolves the full character image from `ACE.png` and the detail image from `ACE.SOLO.png`. This series uses **`content/character-profiles/main-party/Ace-Irontusk/ACE.png`**, not the separate concept-art image used in the previous portrait set. Ace has the website's olive-green tunic, orange mantle, leather headband, and a **large, bushy orange moustache** as explicitly requested. Seralyth is a young adult black dragonborn, supported by the House Veynar heading and heir entry in `content/world-lore/cities/Ebonmere/npcs.md`.

## Artwork and files

Each character has a native **Pixel Foundry `.pxf` project**, a **3072 × 2048 PNG**, and a **6144 × 4096 PNG**. Each project contains one named raster scene layer at 1536 × 1024. Character, effects, and environment are painted together. Open the `.pxf` in Pixel Foundry to edit its pixels.

`Turning-points-preview.png` presents the set with titles. `source/` contains the original images, exact prompts and source references, and a repeatable native-app import/export script. `verification/` contains editor screenshots. `verification.json` records native save/reopen checks, pixel-buffer roundtrips, dimensions, and exhaustive pixel comparisons of the exports.

The scenes were generated with the built-in image-generation tool, then imported into the real Pixel Foundry desktop application, saved as native projects, closed, reopened, and exported through the app. The larger images are sharp 2× and 4× nearest-neighbor exports; they preserve the source pixels rather than adding new detail.

## Interpretation boundaries

The events are drawn from the existing recaps. Poses, viewpoints, environmental details, lighting, and magical visual effects are artistic interpretations. Rellim's warm memory vignette depicts his recollection, not a literal apparition; Elyndor's patron remains unseen. The father's facial design is illustrative. Evander's violet threads visualize the domination rather than introducing a new named spell. No future campaign event is depicted.

### Rellim revision 2

Per the user's explicit correction, the **dying foreground father** is an elven thrall with markedly gray skin and dark Nullite spikes protruding from his eye sockets. The **younger father in the golden childhood memory** remains a normal, healthy elf. The correction was made with the built-in image-editing tool, followed by a fresh Pixel Foundry native save, reopen, and export. The edit prompt is recorded in `source/rellim-thrall-edit-prompt.txt` and the prompt history. Local originals are retained in `source/revisions/rellim-v1/`.

This is a separate art collection. The existing character-profile assets and prior portrait set remain available.

### Ace revision 2

Per the user's correction, Ace has substantial shoulder burns with the tunic and mantle burned away locally. Both of his arms remain intact and both brown-gloved hands are now clearly visible in separate rescue grips. Seralyth's near-side arm is entirely absent from the shoulder down, and his face and torso have heavier burns with scorched and destroyed clothing. The built-in image editor applied the injury changes, followed by a separate hand-clarity refinement. The exact prompts are recorded in `source/ace-burns-edit-prompt.txt`, `source/ace-hands-edit-prompt.txt`, and the prompt history. Pixel Foundry was used to save, reopen, and verify the replacement native project and exports. Local originals are retained in `source/revisions/ace-v1/`.

### Kaelthar revision 2

Per the user's correction, Rellim is removed entirely, including his hand on Kaelthar's shoulder. The study's bookshelves and Kaelthar's blue robe fill the revealed area. Kaelthar appears alone copying the vanishing message. This requested composition adjustment leaves the campaign recap unchanged. The built-in image editor applied the removal; Pixel Foundry was used to save, reopen, and verify the replacement native project and exports. The exact prompt is recorded in `source/kaelthar-remove-rellim-edit-prompt.txt` and the prompt history. Local originals are retained in `source/revisions/kaelthar-v1/`.

### Evander revision 2 — Left hand correction

Per the user's correction, Evander's outstretched gauntlet is a left hand matching his reaching left arm, with corrected thumb placement and wrist anatomy. The built-in image editor applied the localized correction. Pixel Foundry was used to save, reopen, and verify the replacement project and exports. The exact edit prompt is in `source/evander-left-hand-edit-prompt.txt` and the prompt history. Local originals are retained in `source/revisions/evander-v1/`.
