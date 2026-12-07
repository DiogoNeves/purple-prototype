# Design QA

Compared the supplied Little Worlds mock with the rendered starting screen at 1672 × 941, with device scale factor 1. Checked the workspace and inspector at the same scale. Also tested the stacked layout with Chromium emulating an iPhone 13.

- Desktop keeps the reference's decision outline, expanded option list, lavender selection, and trade-off inspector. Crimson Pro provides the serif headings and the system sans keeps control labels readable. The layout, colour, shadows and spacing follow the reference closely.
- The thumbnail is original pixel art in the same dusk palette. The browser version uses its own icon set and omits window controls and the single-project menus. The Compile count reflects the selected decisions.
- The initial phone pass revealed a wrapping count and cramped actions. The final pass keeps the count and actions on one line at 390 CSS pixels, gives trade-off labels more space, and makes the Notebook icon accessible at narrower widths.
- Browser review covered changing the selected option, starting an experiment before committing a choice, compiling a chosen option, downloading the Notebook, and reaching the game in the phone layout.

Minor visual differences include font weight, icons and the thumbnail composition.

final result: passed
