#!/usr/bin/env bash
# Preview the fork's look outside Obsidian: builds the styles, renders
# page.html (Reading view + Live Preview markup) in hidden Electron, and
# saves page-{light,dark}.png and types-{light,dark}.png in output/fork-preview/.
#
#   scripts/fork-preview/run.sh
#
# Uses the installed Obsidian's own app.css (extracted, never committed)
# and the vault's big-math snippet when present.
set -euo pipefail
R="$(cd "$(dirname "$0")/../.." && pwd)"; SRC="$R/scripts/fork-preview"; OUT="$R/output/fork-preview"
VAULT="${ACADEMIC_NOTES_VAULT:-/Users/joshuayang/Documents/Obsidian Vault}"
mkdir -p "$OUT"; cp "$SRC/page.html" "$SRC/types.html" "$SRC/shot.cjs" "$OUT/"
cd "$R"; npm run build >/dev/null
ASAR="$(ls -t "$HOME/Library/Application Support/obsidian/"obsidian-*.asar | head -1)"
python3 -I - "$ASAR" "$OUT/app.css" <<'PY'
import json,struct,sys
f=open(sys.argv[1],'rb'); f.read(4); hs=struct.unpack('<I',f.read(4))[0]; f.read(4); jl=struct.unpack('<I',f.read(4))[0]
v=json.loads(f.read(jl))['files']['app.css']; f.seek(8+hs+int(v['offset'])); open(sys.argv[2],'wb').write(f.read(v['size']))
PY
node --input-type=module -e "
import { compileStyle } from './scripts/styles.mjs';
import { readFile, writeFile } from 'node:fs/promises';
await writeFile('$OUT/plugin.css', (await readFile('styles.css','utf8')) + '\n' + await compileStyle('src/styles/latex-look.css'));"
SNIP="$VAULT/.obsidian/snippets/big-math.css"; if [ -f "$SNIP" ]; then cp "$SNIP" "$OUT/big-math.css"; else : > "$OUT/big-math.css"; fi
[ -e "$OUT/mathjax" ] || ln -s "$R/node_modules/mathjax/es5" "$OUT/mathjax"
for page in page types; do for theme in light dark; do
  "$R/node_modules/.bin/electron" "$OUT/shot.cjs" "$OUT/$page-$theme.png" "$theme" "" "$page.html" 2>/dev/null | grep saved
done; done
