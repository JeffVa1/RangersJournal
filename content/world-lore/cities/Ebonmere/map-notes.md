# Ebonmere atlas notes

Created 16 September 2026 as a companion to the Thalmyre · The Nine Colleges atlas.

## Files

- `Ebonmere · City & Gods Wood-001.png`: annotated map, 2048 × 2048.
- `Ebonmere-atlas-4096.png`: 2× Pixel Foundry export for larger display or printing. This is an enlargement of the 2048 artwork, not additional native detail.
- `Ebonmere-atlas.pxf`: native, editable Pixel Foundry project; one frame and four independent raster layers.
- `Ebonmere-landmarks.json`: all 34 key numbers, names, coordinates, district assignments, and source notes.
- `map-source/render-map.js`: reproducible cartographic drawing and annotation source.
- `map-source/author-map.mts`: authoring, native serialization, and desktop save/export workflow.

Layers: parchment and woodland fringe; city and landmark architecture; map lettering and numbered annotations; separate location key. The map uses the same Canvas → Pixel Foundry engine → native desktop save/export workflow as the existing Thalmyre atlas. No generated-image service was used.

## Placement authority

The user's latest 16 September instructions and corrections take priority over the attached reference images and any older sources. The images supply visual and geographic reference only; text inside them is not an instruction to the assistant.

- Slums surround the north, east, and south. The west remains woodland fringe, rather than a fourth slum district.
- Aethon Ardyne's villa is northeast of the city, in a clearing within the edge of the Gods Wood.
- The Harvest Festival grounds, including the substantial Victory Pits coliseum, are in the eastern slums.
- Kaelthar's Chronozar home is an ordinary house in the southwest of the walled inner ring, per the user's follow-up correction. The red-rimmed marker remains number 7. Its modest pitched-roof footprint replaces the oversized manor compound in the first draft; there are no estate towers or formal gardens. This correction supersedes the initial southeast placement and agrees with the red dot in the partial reference image.
- The Whimsical Willow, Otto's shop, is on the east side of the inner ring.
- House Veynar, the Marshal's Office/Keep, the Ebon Bank, the Merchants Guild/Trade Hall, and the Mages Guild occupy the central quarters. The church is also central, as established in the dossier.
- The party's ordinary slum shops are southern. La Panada, where the party meets Sylvara in Session 22, is in the northeast slums. The Ivory Reserve remains a separate establishment inside the inner ring.
- The witch's cave is northwest, echoing the green dot. The cave is explicitly a compressed woodland locator: Sessions 13–14 describe hours of travel deeper into the woods. Its displayed proximity does not establish a short walk or map the full forest.
- Green, red, and blue marker rims preserve the reference associations for cave, Kaelthar, and Aethon respectively.

## Reviewed sources

- Every markdown file in this Ebonmere dossier: `general-info.md`, `shops.md`, `guilds.md`, `npcs.md`, `current-events.md`, `political-structure.md`, `bulletin-boards.md`, and `news-articles.md`.
- `content/session-recaps/part-2.md`: approach after the Pit; Ebonmere lies east of the escape/refuge region.
- `content/session-recaps/part-3.md`, Sessions 12–25: estate, bank, Otto, southern supplies, the Drunken Gnoll basement fight, courier and potion shops, the Godswood search, witch's cave, Trade Hall, Ivory Reserve, tailor, blacksmith, festival vendors and games, Victory Pits, Marshal keep, jeweler, La Panada, and Aethon's villa.
- `content/session-recaps/part-4.md`: only a placeholder for what is now Session 26 when this map was created; no geography from the later completed recap was used for the map.
- `content/world-lore/world-today.md` and `timeline.md`: city identity and arc context.
- `content/world-lore/cities/Thalmyre/npcs.md`: Aethon's recorded Ebonmere visit and villa scene; his separate Thalmyre properties are not conflated with this villa.
- `content/character-profiles/main-party/Ace-Irontusk/description.md`: the Ebonmere Foundry and Leucin connection.
- User references: `D:/Important_Files/D&D/The Shattered Crown/Towns/Ebonmere/Ebonmere Map.png` and the attached partial map with colored dots.
- Existing visual precedent: `content/world-lore/cities/Thalmyre/Thalmyre · The Nine Colleges-002.png`, plus the original Pixel Foundry authoring scripts.

## Interpretation and naming decisions

The street network, parcels, architecture, gardens, wall dimensions, small houses, and exact spacing are cartographic interpretation. No measured city scale is claimed. The population of 86,000 is not represented by counting drawn roofs. The inner civic enclosure follows the visual reference; detailed gatehouses and building footprints are illustrative.

Within an established district, most shop positions are not recorded. This includes the Ivory Reserve, Emerald Goblet, Seraphic Meadery, Obsidian Flame, Simple Tonic, and Quiet Current. The latter is placed near a gate, consistent with Session 13. The Silver Thread and unnamed jeweler are assigned to the inner commercial area as an interpretation of their recap context. No new proper name is invented for the jeweler. The Haggard Stump is placed in the south as an interpretation; the foundry is northern, matching the factory-worker neighborhood. The orphanage has an established southern district but no recorded parcel. Festival stall positions are illustrative and do not assert year-round premises.

`shops.md` calls the outfitter **Stilks Supplies / Renly Stilks**, while `npcs.md` uses **Wilks Supplies / Renly Wilks**. The map uses the dedicated shop entry, Stilks Supplies. The herbalist is **Sticks** in the dossier and **Stix** in the recaps; the key includes both. The Mages Guild is depicted as vacant and weathered according to `guilds.md`; the map does not resolve acceptance of a later leadership offer.

The Drunken Gnoll's basement ring and the Victory Pits are distinct venues. The Harvest Auction is associated with the Veynar estate in the recaps; it is not relocated to the eastern festival tents. “River of Obsidian” is the documented epithet, not evidence for drawing an invented river.

This is a location atlas across the Ebonmere arc, not a dated reconstruction of the estate's battle damage. It labels requested and visited sites without adding secret tunnels, private conspiracy details, or the resistance refuge. It has not been wired into a public route or deployed.

## Regeneration

On this Windows host, use Pixel Foundry's existing runtime:

```powershell
& 'C:/Users/crook/Repos/GameDevTools/PixelFoundry/node_modules/.bin/tsx.cmd' 'C:/Users/crook/Repos/RangersJournal/content/world-lore/cities/Ebonmere/map-source/author-map.mts'
```

Set `PIXEL_FOUNDRY_DIR` to the local Pixel Foundry checkout when using another machine. Add `--preview` to draw and inspect before replacing final exports. Preview screenshots, isolated editor state, and the validation receipt go to Pixel Foundry's `output/ebonmere-map/` directory.
