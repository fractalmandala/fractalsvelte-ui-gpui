import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, '..');
const C = path.join(root, 'src/lib/components');
const D = path.join(root, 'demo');

// [dir, oldFile, newFile, oldName, newName]
const R = [
	['display', 'Counter', 'AnimatedCounter'],
	['core', 'CommandPalette', 'Command'],
	['forms', 'FormField', 'Field'],
	['blocks', 'FlowCanvas', 'Flow'],
	['display', 'Img', 'Image'],
	['overlays', 'MenuList', 'Menu'],
	['forms', 'NumberInput', 'NumberField'],
	['layout', 'SplitPane', 'Resizable'],
	['forms', 'SearchInput', 'SearchField'],
	['display', 'Divider', 'Separator'],
	['navigation', 'TreeList', 'Tree']
];

const walk = (dir) =>
	fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = path.join(dir, e.name);
		return e.isDirectory() ? walk(p) : /\.(svelte|ts)$/.test(e.name) ? [p] : [];
	});

const esc = (s) => s.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&');

const rounds = () =>
	[...walk(C), ...walk(D)].filter((p) => !p.includes('/ports/'));

for (const [dir, oldName, newName] of R) {
	const from = path.join(C, dir, `${oldName}.svelte`);
	const to = path.join(C, dir, `${newName}.svelte`);
	if (!fs.existsSync(to)) {
		if (!fs.existsSync(from)) throw new Error(`missing ${from}`);
		fs.renameSync(from, to);
	}

	for (const p of rounds()) {
		let src = fs.readFileSync(p, 'utf8');
		const before = src;
		// rewrite any import path that pointed at the renamed file
		src = src.replace(new RegExp(`(from\\s*'[^']*?)${esc(oldName)}\\.svelte(')`, 'g'), `$1${newName}.svelte$2`);
		if (p !== to) {
			// rename the local binding everywhere except inside prose comments
			src = src.replace(new RegExp(`(?<![\\w./-])${esc(oldName)}(?![\\w-])`, 'g'), newName);
			// …and the closing tags, where the identifier is preceded by `/`
			src = src.replace(new RegExp(`</${esc(oldName)}>`, 'g'), `</${newName}>`);
		}
		if (src !== before) fs.writeFileSync(p, src);
	}
}

// the barrel keeps the canonical name plus a deprecated alias for the old one
const idx = path.join(C, 'index.ts');
let src = fs.readFileSync(idx, 'utf8');
const aliases = [];
for (const [, oldName, newName] of R) {
	aliases.push(`export { default as ${oldName} } from './${find(newName)}.svelte';`);
}
function find(newName) {
	for (const dir of fs.readdirSync(C)) {
		if (fs.existsSync(path.join(C, dir, `${newName}.svelte`))) return path.posix.join(dir, newName);
	}
	throw new Error(`cannot locate ${newName}`);
}
if (!src.includes('Deprecated aliases')) {
	src = src.trimEnd() + '\n\n// Deprecated aliases — the pre-canonical GPUI export names. Use the canonical\n// family name instead; these re-export the same component and remain for compatibility.\n' + aliases.join('\n') + '\n';
	fs.writeFileSync(idx, src);
}
console.log('renamed', R.length, 'files; added', aliases.length, 'alias lines');
