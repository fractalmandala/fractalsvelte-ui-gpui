import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const gpui = path.join(here, '..');
const dom = path.join(gpui, '..', 'fractalsvelte-ui');

const { registry } = await import(path.join(dom, 'registry.mjs'));
const idx = fs.readFileSync(path.join(gpui, 'src/lib/components/index.ts'), 'utf8');

const exported = [...idx.matchAll(/export\s*\{\s*default\s+as\s+([A-Za-z0-9_]+)/g)].map((m) => m[1]);
const files = new Map(
	[...idx.matchAll(/export\s*\{\s*default\s+as\s+([A-Za-z0-9_]+)[^}]*\}\s*from\s*'([^']+)'/g)].map((m) => [
		m[1],
		m[2]
	])
);

const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
const byNorm = new Map(exported.map((e) => [norm(e), e]));

const EXEMPT = new Set(['provider']);

const ported = [];
const renames = [];
const missing = [];

for (const family of registry) {
	const canonical = norm(family.name);
	const hit = byNorm.get(canonical);
	if (hit) {
		ported.push(family.name);
		continue;
	}
	const viaAlias = (family.aliases ?? []).map(norm).find((k) => byNorm.has(k));
	if (viaAlias) renames.push(`${family.name} <- ${byNorm.get(viaAlias)}`);
	else if (!EXEMPT.has(family.name)) missing.push(family.name);
}

const barrelNames = [
	...idx.matchAll(/export\s*\{([^}]*)\}\s*from\s*'[^']+'/g)
].flatMap((m) =>
	m[1]
		.split(',')
		.map((s) => s.replace(/^\s*type\s+/, '').trim())
		.filter((s) => s.startsWith('default as ') || /^[A-Z]/.test(s))
		.map((s) => (s.startsWith('default as ') ? s.slice('default as '.length) : s))
);
const dupes = [...new Set(barrelNames.filter((n, i) => barrelNames.indexOf(n) !== i))];

const known = new Set([
	...registry.flatMap((f) => [norm(f.name), ...(f.aliases ?? []).map(norm)]),
	...[...files.keys()].map(norm)
]);
const unmapped = exported.filter((e) => !known.has(norm(e)));

const styleDir = path.join(gpui, 'src/lib/styles');
const ports = fs.existsSync(path.join(styleDir, 'ports'))
	? fs.readdirSync(path.join(styleDir, 'ports')).filter((f) => f.endsWith('.css'))
	: [];
const folded = fs.readFileSync(path.join(styleDir, 'index.css'), 'utf8');
const unfolded = ports.filter((p) => !folded.includes(`ports/${p}`));

// "GPUI has no X" is a claim about the port, so it has to die with the port it describes: the README table
// and every consumer read these notes as the state of the kit.
const portedSet = new Set(ported);
const stale = registry
	.filter((f) => portedSet.has(f.name) && /\bGPUI (?:has no|has not|lacks|does not have|cannot)/i.test(f.notes ?? ''))
	.map((f) => `${f.name} — ${f.notes}`);

console.log(
	`GPUI lockstep: ${ported.length}/${registry.length} families canonical (${renames.length} awaiting rename, ${missing.length} unported)`
);
if (process.argv.includes('--complete')) {
	if (missing.length) {
		console.log('\nUNPORTED:');
		for (const m of missing) console.log('  - ' + m);
	}
	if (renames.length) {
		console.log('\nRENAME (alias present, canonical name absent):');
		for (const r of renames) console.log('  - ' + r);
	}
	if (unmapped.length) {
		console.log('\nGPUI EXPORTS NOT IN REGISTRY:');
		for (const u of unmapped) console.log('  - ' + u);
	}
	if (unfolded.length) {
		console.log('\nSTYLE PORTS NOT FOLDED INTO index.css:');
		for (const u of unfolded) console.log('  - ' + u);
	}
	if (dupes.length) {
		console.log('\nDUPLICATE BARREL BINDINGS:');
		for (const d of dupes) console.log('  - ' + d);
	}
	if (stale.length) {
		console.log('\nSTALE REGISTRY NOTES (family is ported):');
		for (const s of stale) console.log('  - ' + s);
	}
}
const failing = missing.length + renames.length + unmapped.length + unfolded.length + dupes.length + stale.length;
if (process.argv.includes('--complete') && failing) {
	console.log(
		`\n✗ lockstep incomplete: ${missing.length} unported, ${renames.length} renames, ${unmapped.length} unmapped, ${unfolded.length} unfolded styles, ${dupes.length} duplicate bindings, ${stale.length} stale notes`
	);
	process.exit(1);
}
if (failing)
	console.log(
		`  ${renames.length} renames, ${unmapped.length} unmapped exports, ${unfolded.length} unfolded style ports, ${dupes.length} duplicate bindings, ${stale.length} stale notes`
	);
else console.log('  ✓ canonical names only, all style ports folded');
