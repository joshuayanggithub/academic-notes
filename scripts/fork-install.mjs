// academic-notes-latex (fork): build upstream unchanged, add the fork's
// stylesheet, give the plugin its own id, and install it into a vault.
//
//   node scripts/fork-install.mjs --vault "/path/to/Vault"
//   ACADEMIC_NOTES_VAULT="/path/to/Vault" node scripts/fork-install.mjs
//
// Only files that upstream does not have are used, so merging an upstream
// release never conflicts. The installed folder keeps its data.json.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, copyFile, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { compileStyle } from './styles.mjs';

const ID = 'academic-notes-latex';
const NAME = 'Academic Notes (LaTeX look)';
const root = resolve(import.meta.dirname, '..');
const arg = process.argv.indexOf('--vault');
const vault = arg > 0 ? process.argv[arg + 1] : process.env.ACADEMIC_NOTES_VAULT;
if (!vault) throw new Error('Pass --vault "/path/to/Vault" or set ACADEMIC_NOTES_VAULT.');
await access(join(vault, '.obsidian'));

// 1. Upstream's own build (writes main.js, styles.css, manifest.json at the root).
execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });

// 2. Fork assets in output/fork (git-ignored): upstream styles + the fork's look.
const out = join(root, 'output', 'fork');
await mkdir(out, { recursive: true });
const styles = await readFile(join(root, 'styles.css'), 'utf8');
const look = await compileStyle(join(root, 'src', 'styles', 'latex-look.css'));
await writeFile(join(out, 'styles.css'), styles + '\n' + look);
const manifest = JSON.parse(await readFile(join(root, 'manifest.json'), 'utf8'));
Object.assign(manifest, {
  id: ID,
  name: NAME,
  description: 'Fork of Academic Notes with a LaTeX amsthm look. ' + manifest.description,
  author: manifest.author + '; fork by joshuayang',
});
await writeFile(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
await copyFile(join(root, 'main.js'), join(out, 'main.js'));

// 3. Install. Obsidian loads the new files on its next start or plugin reload.
const target = join(vault, '.obsidian', 'plugins', ID);
await mkdir(target, { recursive: true });
for (const file of ['main.js', 'manifest.json', 'styles.css']) await copyFile(join(out, file), join(target, file));
console.log(`Installed ${NAME} ${manifest.version} to ${target}`);
