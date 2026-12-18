# The Fifth Flame — Turning Points, Coarse Pixel Edition

Five recreated story illustrations with larger pixel clusters, simpler shading, and a native **192 × 128** canvas. Each scene was redrawn with the built-in image-editing tool using its latest approved illustration as the reference, then reduced in Pixel Foundry using its nearest-neighbor Scale artwork control.

## Files

Each character has a native Pixel Foundry `.pxf` project with one named raster layer and four PNG exports:

- `192x128`: original-size low-resolution artwork.
- `768x512`: 4× nearest-neighbor enlargement.
- `1536x1024`: 8× nearest-neighbor enlargement.
- `3072x2048`: 16× nearest-neighbor enlargement.

Enlargements retain the same 192 × 128 pixel grid. `Turning-points-preview.png` shows all five at 2× with labels. `source/` contains the generated redraws, exact prompts, source references, and the repeatable Pixel Foundry workflow. Earlier editions remain in their separate collection.

## Scenes and continuity

| Character | Scene | Preserved corrections |
| --- | --- | --- |
| Rellim | The Father in the Pit | The dying father has gray thrall skin and Nullite spikes emerging from his eyes; the father in the golden childhood memory is healthy and normal. |
| Ace | Into the Fire | Large bushy orange moustache; exposed burned shoulder and scorched clothing; both hands intact and visible. Black dragonborn Seralyth has one entire arm missing and heavier face and torso burns. |
| Kaelthar | The Vanishing Message | Kaelthar works alone in the study. Rellim and the hand on Kaelthar's shoulder remain absent. |
| Elyndor | A Vision of Light | White-haired elf at the dawn camp; the celestial patron remains unseen. |
| Evander | The Dragon Bows | White-haired armored Evander commands the huge purple crystal dragon inside the Nullite Forge. |

Scene references remain in `source/prompts.json`. This collection changes the visual treatment, not the campaign recaps.

## Verification

The desktop workflow saves and reopens every native project, checks the serialization roundtrip, compares the original-size PNG against the native project pixel buffer, and exhaustively checks every enlarged export for exact nearest-neighbor pixel duplication. Results are recorded in `verification.json`; editor screenshots are in `verification/`.

### Evander revision 2 — Left hand correction

Per the user's correction, Evander's outstretched gauntlet is a left hand matching his reaching left arm, with corrected thumb placement and wrist anatomy. The built-in image editor applied the localized correction. Pixel Foundry was used to save, reopen, and verify the replacement project and exports. The exact edit prompt is in `source/evander-left-hand-edit-prompt.txt` and the prompt history. Local originals are retained in `source/revisions/evander-v1/`.
