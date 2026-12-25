// Which canonical families ship in the GPUI barrel but have no probe of their own? A family is
// "proven" only when demo/<family>-probe.ts exists and asserts against the mounted component, so
// this is the honest coverage list for `npm run verify`'s second line.
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, '..');
const { registry } = await import(path.join(root, '..', 'fractalsvelte-ui', 'registry.mjs'));

const barrel = fs.readFileSync(path.join(root, 'src/lib/components/index.ts'), 'utf8');
const exported = new Set();
for (const m of barrel.matchAll(/export\s*\{([^}]*)\}\s*from\s*'([^']+)'/g)) {
	const name = m[1].match(/default\s+as\s+([A-Za-z0-9_]+)/)?.[1];
	if (name) exported.add(name);
}

const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
const have = new Set([...exported].map(norm));
const probes = new Set(
	fs
		.readdirSync(path.join(root, 'demo'))
		.filter((f) => f.endsWith('-probe.ts'))
		.map((f) => f.replace('-probe.ts', ''))
);

const ported = [];
const unproven = [];
for (const family of registry) {
	const hit = [family.name, ...(family.aliases ?? [])].some((n) => have.has(norm(n)));
	if (!hit) continue;
	ported.push(family.name);
	if (!probes.has(family.name)) unproven.push(family.name);
}

console.log(`probe coverage: ${ported.length - unproven.length}/${ported.length} ported families have a probe of their own`);
if (unproven.length) console.log(`\nno probe yet:\n  ${unproven.join('\n  ')}`);
if (process.argv.includes('--strict') && unproven.length) process.exit(1);
