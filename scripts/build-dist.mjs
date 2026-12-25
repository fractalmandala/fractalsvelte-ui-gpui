#!/usr/bin/env node
// Build `dist/` for publication. The kit is authored in TypeScript and Svelte with `.ts` import
// specifiers, which is what GPUI's loader and Svelte's compiler consume inside the repo. A published
// copy lands under a consumer's node_modules, and Node refuses to strip types for a file there
// (ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING), so the shipped tree needs plain `.js` next to the
// `.svelte` files — and the `.svelte` copies must point at those `.js` files.
//
//   node scripts/build-dist.mjs
//
// `src/` stays shipped untouched: it is what `svelte-check` and the probes read, and what the types
// resolve through. Only the `exports` map's runtime entries move to `dist/`.
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The eraser is still flagged experimental, and it logs once per process. Every other warning
// must keep its default output.
const warnings = process.listeners('warning');
process.removeAllListeners('warning');
process.on('warning', (w) => {
	if (w.name !== 'ExperimentalWarning') for (const again of warnings) again(w);
});

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

/** Every `.ts` that is not a Svelte companion module — the files Node has to be handed as `.js`. */
function plainTs(dir) {
	if (!fs.existsSync(dir)) return [];
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...plainTs(full));
		else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.svelte.ts')) out.push(full);
	}
	return out;
}

/** `.svelte` files, with each `from './x.ts'` rewritten to the emitted `./x.js`. */
function svelteFiles(dir) {
	if (!fs.existsSync(dir)) return [];
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...svelteFiles(full));
		else if (entry.name.endsWith('.svelte')) out.push(full);
	}
	return out;
}

fs.rmSync(DIST, { recursive: true, force: true });

/** `from './x.ts'` → the emitted `./x.js`; a `.svelte.ts` companion keeps its own extension. */
const rewritten = /(\bfrom\s*'|import\s*)(\.\.?\/[^']*?)(?<!\.svelte)\.ts(')/g;

// Node's own eraser, not tsc: this tree is types-plus-`as const`, so stripping is enough, and it keeps
// the build free of a compiler dependency. It leaves `from './x.ts'` specifiers alone, so they are
// rewritten here exactly as the component copies below are.
const ts = plainTs(path.join(SRC, 'lib'));
for (const file of ts) {
	const to = path.join(DIST, path.relative(SRC, file)).replace(/\.ts$/, '.js');
	fs.mkdirSync(path.dirname(to), { recursive: true });
	const js = stripTypeScriptTypes(fs.readFileSync(file, 'utf8'), { mode: 'strip' }).replace(rewritten, '$1$2.js$3');
	fs.writeFileSync(to, js);
}

let copied = 0;
for (const file of svelteFiles(path.join(SRC, 'lib'))) {
	const to = path.join(DIST, path.relative(SRC, file));
	fs.mkdirSync(path.dirname(to), { recursive: true });
	const source = fs.readFileSync(file, 'utf8').replace(rewritten, '$1$2.js$3');
	fs.writeFileSync(to, source);
	copied += 1;
}

// Sheets ride next to the components so `./css` and `./styles/*` resolve inside the built tree.
for (const dir of ['styles']) {
	const from = path.join(SRC, 'lib', dir);
	if (!fs.existsSync(from)) continue;
	fs.cpSync(from, path.join(DIST, 'lib', dir), { recursive: true });
}

const barrel = path.join(DIST, 'lib', 'index.js');
if (!fs.existsSync(barrel)) {
	console.error(`✗ build produced no ${path.relative(ROOT, barrel)}`);
	process.exit(1);
}

/** Every relative specifier in the built tree must land on a file that was actually shipped. */
const missing = [];
const walk = (dir) => {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			walk(full);
			continue;
		}
		if (!/\.(js|svelte)$/.test(entry.name)) continue;
		const text = fs.readFileSync(full, 'utf8');
		for (const m of text.matchAll(/(?:from\s*|import\s*)'(\/?\.?\.?\/[^']*?)'/g)) {
			const spec = m[1];
			if (/\.(css|json)$/.test(spec)) continue;
			if (!fs.existsSync(path.resolve(path.dirname(full), spec))) missing.push(`${path.relative(ROOT, full)} → ${spec}`);
		}
	}
};
walk(path.join(DIST, 'lib'));
if (missing.length) {
	console.error(`✗ ${missing.length} built import(s) resolve to nothing:`);
	for (const m of missing.slice(0, 12)) console.error('   ' + m);
	process.exit(1);
}

const js = ts.length;
console.log(`dist: ${js} modules compiled to .js, ${copied} components copied, all relative imports resolve`);
