# Academic Notes (LaTeX look): fork notes

This is a fork of Academic Notes by Kristal Boltinn (https://github.com/kristal-boltinn/academic-notes), MIT licence. It changes only the look of theorem-like boxes, to match a LaTeX book: a thin frame, **Theorem 11** (Title). on its own line above the statement, a serif font scaled to look the same size as the note font, 1.2× (`--an-latex-scale`; 1.135 is an exact optical match), while math in boxes stays exactly the note math size (`--an-latex-math-zoom` cancels the scale), and a muted color per type for the frame and label (`--an-latex-def`, `--an-latex-thm`, … at the end of `latex-look.css`). Remarks use the same layout with a gray dashed frame and an italic label, so they look lighter than results; proofs keep upstream's style.

Plugin id: `academic-notes-latex`. The id is different from upstream's, so Obsidian's "Check for updates" never replaces this build with the upstream release. Note syntax (`> [!theorem] Title`, block references, index markers) is the same as upstream, so notes work with either plugin. Do not enable both at once.

## Files the fork adds (no upstream file is edited)

| File | Purpose |
|---|---|
| `src/styles/latex-look.css` | The LaTeX look. Edit this file to customize. `--an-latex-font` sets the box font. |
| `scripts/fork-install.mjs` | Runs upstream's build, adds `latex-look.css`, writes the fork's manifest, installs into a vault. |
| `scripts/fork-sync.sh` | Merges the newest upstream release, rebuilds, installs. |
| `scripts/fork-preview/` | Renders sample boxes outside Obsidian (Reading view and Live Preview, light and dark) in hidden Electron. |
| `FORK.md` | This file. |

Because the fork only adds files, merging an upstream release never conflicts.

## Branches

- `main`: an exact mirror of upstream `main`. Never commit here.
- `latex-look`: the fork. It is based on upstream release tags, not on upstream `main`, so it only gets released code.

## Commands

Preview a change to `latex-look.css` without touching Obsidian (screenshots go to `output/fork-preview/shot-light.png` and `shot-dark.png`):

    scripts/fork-preview/run.sh

Install or reinstall after editing `latex-look.css`:

    node scripts/fork-install.mjs --vault "/Users/joshuayang/Documents/Obsidian Vault"

Update to the newest upstream release:

    scripts/fork-sync.sh "/Users/joshuayang/Documents/Obsidian Vault"

Then restart Obsidian. Settings (in the vault's `plugins/academic-notes-latex/data.json`) are kept. Recommended settings for the LaTeX look: Numbering → continuous (`"numbering": "file"`) and Shared theorem counter on (`"sharedCounter": true`).

## Bug fixes carried by the fork

Hover previews of a box (`[[#^id]]`) showed no "Theorem 1" label and could show the note's first equation in place of the box's own. Cause: in a block preview, Obsidian reports line numbers relative to the block, but the plugin matched them against the whole note. `src/fork/section-offset.ts` maps them back to note lines; `src/main.ts` calls it in one line (the only upstream file the fork changes, so an upstream merge can conflict there).

Live Preview references (`[[#^id]]` shown as "Theorem 1") disappeared or flickered. Two causes: (1) Obsidian hides the `[[` and `]]` of a link with replace decorations at the same positions as the plugin's widget; CodeMirror merged them and kept Obsidian's empty placeholder, so after the cursor passed next to a reference the whole reference became an empty span. (2) Upstream dropped every widget while the index lagged an edit, so all references in the note went blank after each keystroke until the index caught up. `src/fork/live-refs.ts` gives the widgets the highest precedence and maps all widget positions through edits while the index lags; `src/rendering/adapters.ts` calls it (a few lines, marked `Fork:`).

References and display math in a tab-indented sub-bullet stayed raw (`^thm-id`) and unnumbered. Cause: the indexer treated every line that starts with a tab or 4 spaces as an indented code block and masked it, also inside a list. CommonMark makes such a line code only outside a list and after a blank line. `maskedSource` in `src/indexing/engine.ts` (marked `Fork:`) now follows that rule.

Algorithms (`> [!algorithm]`) have the algorithm2e look: black rules (thick above and below, thin under the caption), no color, a bold "Algorithm 1:" label, the LaTeX font, and a thin vertical bar for each enclosing block. They are always white paper with black text and a small white margin around the rules, also in a dark theme, so they look like a figure from a LaTeX PDF. The rules are at the end of `src/styles/latex-look.css`; the caption separator is changed in `src/algorithms/render.ts` (marked `Fork:`).

Box colors: besides the muted palette, Style Settings → "Academic Notes (LaTeX look)" → "Box colors" offers Print classics (the default: oxblood theorems, navy propositions), Muted (the original), Two-tone, Ink and red, Monochrome, and Custom, whose six colors are color pickers in the same Style Settings section (body classes `an-palette-*` in `src/styles/latex-look.css`). Box titles end without a period: "Theorem 1 (Title)".

Block IDs can go on the line under the title, inside the box (`> ^thm-id`, then `>`); the empty paragraph this leaves is hidden by `latex-look.css`.

