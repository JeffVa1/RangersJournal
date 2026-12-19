# The Fifth Flame — pixel-art portraits

Five full-body character illustrations: Rellim, Ace, Kaelthar, Elyndor, and Evander.

## Files

Each character has a native **Pixel Foundry `.pxf` project**, a **2048 × 3072 PNG**, and a **4096 × 6144 PNG**. Open any `.pxf` with Pixel Foundry to edit the artwork. Each project contains one named raster illustration layer at 1024 × 1536; the character and background are painted together.

`Party-preview.png` is a labeled contact sheet. `source/` contains the original 1024 × 1536 images, exact generation prompts, and the repeatable native-app import/export script. `verification/` contains screenshots of each project in Pixel Foundry. `verification.json` records native saves, reopen checks, hashes, output dimensions, and exhaustive exported-pixel comparisons.

## Visual continuity

- **Rellim:** half-elf Gloom Stalker; tousled brown hair, charcoal leather and cloak, Windwalker longbow, ancient woodland setting.
- **Ace:** current rock-gnome form, using `Ace-Irontusk/concept-art/ace-current-concept.png`; orange hair, oversized tusked headdress, worn leather, purple wild magic, and Nullite forge hammer.
- **Kaelthar:** gray dragonborn chronurgy wizard; gray scales, blue eyes, blue and silver robes, spellbook, and amber temporal magic.
- **Elyndor:** elven celestial warlock; long silver hair, black and gold attire, luminous pact blade, and celestial flame.
- **Evander:** goliath paladin; cropped white hair, black steel plate, fur collar, purple cloth, battleaxe, and kite shield.

The other four characters use their existing `*.SOLO.png` images as visual references. Identity and class details were checked against the current profile data and campaign continuity notes. Generic placeholder profile backstories and equipment were not used. Backgrounds and poses are illustrative art direction, not new campaign events.

## Creation and export

The original illustrations were produced with the built-in image-generation tool from the campaign's existing art. Every original was then imported into the real Pixel Foundry Electron application, given a named illustration layer, saved as `.pxf`, closed, reopened from that saved project, and exported through Pixel Foundry's PNG export controls.

Large PNGs use Pixel Foundry's integer nearest-neighbor export: 2× and 4×. This preserves crisp pixels while increasing display and print dimensions; it does not add new detail beyond the 1024 × 1536 artwork.

The native script uses Pixel Foundry's existing deterministic-dialog automation pattern and an isolated editor profile. It does not modify the application source.
