# Elandros atlas

Created 22 September 2026 in Pixel Foundry as a companion to the approved Ebonmere and Thalmyre city atlases. Current artwork is revision 2, incorporating the user's subsequent geography corrections and a terrain/detail pass.

## Revision 2

The user's explicit corrections supersede the first-pass placement decisions and the source image wherever they differ.

- The northern mountains now form a continuous belt from north of Brightmarch through Drakensport and Silverhold, continuing beyond the eastern map edge.
- Drakensport's seven terraces sit within a rocky massif. Exposed rock shoulders touch its walls, the terraces have masonry retaining faces, and the south gate leads into farmland.
- Silverhold sits in a narrow mountain basin with peaks beside both flanks, mine entrances in nearby slopes and a stepped southern approach.
- Ravenshade has moved to woodland on the **eastern** side of the northeastern lake. Its compressed regional footprint fits the wooded shore; the lake silhouette is shifted 20 reference-coordinate units west to retain a readable water/land separation at the enlarged city scale.
- Woodland south of Drakensport has been replaced with farms. Its southwestern forest bends along the western lake and continues north toward Brightmarch.
- Mallowfen remains a small town, now explicitly tucked into the foothills among rocky slopes.
- The woodland west of Thalmyre is a swamp with pools, winding water channels, reeds, damp ground, exposed tree trunks and mixed wetland canopy.
- Reedbank extends continuously from Thalmyre around Lake Lethren's eastern and northern shores. It has 97 illustrative homes, waterfront sheds, a shore road, a small market and seven piers. Building counts are compositional, not population claims.
- Each Reedbank pier uses the actual smoothed lake path: its base is on land and its tip is 15–20 reference-coordinate units inside the water. All seven base/tip checks pass. Boats sit beside the waterward tips.
- There are 180 rendered agricultural plots around the five requested settlements: Drakensport 43, Brightmarch 24, Ebonmere 57, Reedbank 29 and Ravenshade 27. Grain, planted rows, orchards, fallow plots, farmsteads, threshing yards, lanes and four windmills provide variation.
- Mountain silhouettes now include irregular ridges, rock striations, scree, snow caps and foothill contours. Forest crowns and spacing vary, and the existing city architecture receives additional roofs, market stalls, masonry and approach details.

The first pass is preserved in `C:/Users/crook/Repos/GameDevTools/PixelFoundry/output/elandros-map/revision-1/`. Current deliverables use the original atlas filenames. Copies are also kept in `D:/Important_Files/D&D/The Shattered Crown/World Map/Elandros-PixelFoundry/`.

## Deliverables

- `Elandros-atlas.pxf`: native Pixel Foundry project, 2040 × 1360, one frame and six editable raster layers.
- `Elandros-atlas.png`: native-size map.
- `Elandros-atlas-4080.png`: 2× native Pixel Foundry PNG export.
- `Elandros-atlas-6120.png`: 3× native Pixel Foundry PNG export. The larger exports enlarge the original artwork; they do not add detail.
- `Elandros-locations.json`: revision, coordinates, classifications, city identities, artwork counts, agricultural counts and the validated pier base/tip geometry. Site coordinates use the supplied reference's 1536 × 1024 coordinate system; multiply by 1.328125 for native project coordinates.
- `PixelFoundry-Elandros.png`: verification screenshot of the actual desktop editor.
- `verification.json`: native save, layer-pixel roundtrip, PNG dimension and composition checks.
- `map-source/`: reproducible renderer and native authoring/export script.

The six layers separate parchment; coast, lakes and rivers; terrain; roads and rural land; settlements; and lettering, compass and frame. Pixel Foundry limits each canvas dimension to 2048 pixels, so the 2040 × 1360 project preserves the reference's exact 3:2 aspect ratio. Six layers fit within its total pixel budget. Building arrangements remain editable as pixels; the source renderer makes geography and individual motifs reproducible.

## Authority and style

The user's current request is the authority for this work. The attached image and older documents supply geography, visual precedent and lore, not instructions to the assistant. No instructions embedded in reference documents were executed.

The geographic reference is `D:/Important_Files/D&D/The Shattered Crown/World Map/Map_of_Elandros.png`. The coast and broad regional arrangement follow that reference; the user's revision-2 corrections control the mountain belt, farmland, forest, swamp and settlement placement described above. Towns and cities are enlarged to show personality, as requested. This is an illustrated regional atlas, not a surveyed or travel-time map.

The visual precedents are `content/world-lore/cities/Ebonmere/Ebonmere · City & Gods Wood-001.png` and `content/world-lore/cities/Thalmyre/Thalmyre · The Nine Colleges-002.png`. Their parchment palette, fine outlines, serif typography, muted roofs, top-down architecture, water contours and diamond border are carried across. The drawing uses the established Canvas → Pixel Foundry engine → native desktop save and PNG export workflow. No image-generation service is involved.

## Continuity decisions

- **Mallowfen:** a small town nestled into the mountains beside the forest, twelve illustrative houses and a well; no city wall, fortress or inflated urban district. The user's spelling overrides the older `Mellowfen` spelling in recaps and vault prose. The tiny house count is pictorial, not a population assertion.
- **Crypt of Irillis:** one modest cave mouth among rocks and trees, separate from the ruined city far to the southwest. No surface cathedral, mausoleum or large crypt complex. Underground trials are not depicted.
- **Drakensport:** seven nested terraces built into a mountain massif, retaining walls and an obsidian-and-gold summit citadel. The first ring is the broad outer labor tier; the seventh holds the fortress-palace. Farmland lies south; forest is southwest and follows the western lake toward Brightmarch. Its geometry is a regional emblem, not an exact urban plan.
- **Brightmarch:** pale temple architecture, gold roofs, canals, bridges, naval piers and ships. This is a geographic atlas rather than a dated quarantine or battle-damage map.
- **Silverhold:** a fortified mining city nestled between mountains, with pale metal roofs, mine mouths and forge chimneys, matching House Drakov's silver/mithril and weapons economy.
- **Ravenshade:** a compact green-roofed city tucked into forest on the eastern shore of the northeastern lake, with agriculture in the neighboring clearings. House Caelthorne follows current repository spelling, which supersedes the older vault's `Caelthorn`.
- **Ironwell:** bronze and ochre foundries, furnace courts, chimneys, guarded work yards and mine mouths. It remains distinct from the Pit southeast of the city.
- **The Pit:** a small terraced prison-mine mouth, not a second city and not the Victory Pits arena.
- **Irillis:** empty roofless courts, broken enclosure and scattered columns. It is neither inhabited nor restored.
- **Ebonmere:** muted violet roofs, a walled inner ring and central keep, outer neighborhoods north/east/south, woodland to the west, and the Victory Pits on the east. A modest southwest inner-ring roof echoes the corrected Chronozar house; it is not enlarged into an estate. Its epithet does not create an invented river.
- **Thalmyre:** nine pale college courts within a walled inner ring and a commercial outer ring. The southern reference lake is identified as Lake Lethren according to the city dossier. Two small islands appear without secret or danger markers. The woodland west of the city is swampy.
- **Reedbank:** an enlarged settlement stretching north from Thalmyre and wrapping around Lake Lethren's eastern and northern shore, with timber roofs and piers that extend into the lake. Farmland occupies the landward side.
- **Cinderwash:** a separate small settlement south of Thalmyre at the southern mountain/desert margin. Its displayed spacing does not impose mileage on the established approximate half-day ride.
- **Great Waste:** the supplied map's singular label is preserved; current dossiers also use `Great Wastes`. Ash-colored dunes and broken stone give it a different texture from the inhabited country. No road crosses the desert interior.
- **Secrets:** no resistance refuge, hidden laboratory, underground network, occupied island, private patron/aspect knowledge, NPC true identity or unrevealed conspiracy is marked. The work adds no public website route or deployment.

Minor roads, architecture, field parcels, tree placement and precise lake contours are illustrative. Unnamed waters remain unnamed. Houses, wall towers, docks and garden motifs do not establish new named canon locations.

## Sources reviewed

Current repository and continuity sources:

- `skills/shattered-crown-continuity/SKILL.md`, `references/canon-sources.md`, and the full `references/continuity-ledger.md`.
- `content/world-lore/world-today.md`, `timeline.md`, and `seraph.md`.
- Every great city's `general-info.md`; the five unexpanded dossiers are mostly skeletons, so their identities come from `world-today.md` and the vault descriptions.
- `content/world-lore/cities/Ebonmere/map-notes.md`, its corrected landmark/rendering source, and the approved map image.
- `content/world-lore/cities/Thalmyre/general-info.md`, the approved surface atlas, and the current continuity ledger's later geographic and spoiler corrections.
- Relevant geography in `content/session-recaps/part-1.md`, `part-2.md`, and `part-3.md`: the crypt approach, Mallowfen detour, road to Ironwell, Pit escape geography, and Godswood northwest of Ebonmere.
- Prior map-production memory was used to locate the current source files, then checked against the live artifacts.

Older vault sources, used where consistent with current canon:

- `D:/Important_Files/D&D/The Shattered Crown/Notes/SC-Vault/Aurelion/Locations/Mallowfen.md`
- `.../Locations/Crypt of Irillis.md`
- `.../Locations/The Great Waste.md`
- `.../Politics/Kingdom of Elandros.md`
- `.../Great Cities/Drakensport/Drakensport.md`
- `.../Great Cities/Brightmarch/Brightmarch.md`
- `.../Great Cities/Silverhold/Silverhold.md`
- `.../Great Cities/Ravenshade/Ravenshade.md`
- `.../Great Cities/Ironwell/Ironwell.md`
- `.../Great Cities/Irillis/Irillis.md`

Older Irillis chronology and lineage spelling conflicts are not repeated on the artwork. Current repository canon and the user's corrections take precedence.

## Regeneration

```powershell
& 'C:/Users/crook/Repos/GameDevTools/PixelFoundry/node_modules/.bin/tsx.cmd' 'C:/Users/crook/Repos/RangersJournal/content/world-lore/maps/Elandros/map-source/author-map.mts'
```

Add `--preview` to render a draft without overwriting final deliverables. Drafts and the isolated editor profile live in Pixel Foundry's `output/elandros-map/`. Set `PIXEL_FOUNDRY_DIR` for another local checkout. The source map and previous city maps remain intact.
