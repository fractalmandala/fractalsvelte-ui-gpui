// Run every headless probe in demo/ through the real renderer and report what each one proves.
//
// The renderer prints one warning line per style or field it could not honour. Most of those lines
// belong to the vendored stylesheets, which every probe loads through `src/lib/index.ts`, so they are
// collected from a trivial mount first (`demo/mini-probe.ts`) and subtracted: what remains after the
// baseline is attributable to the component under test. That is the whole trick — without it every
// probe "fails" on noise it did not cause, and the honest signal gets ignored.
//
//   node scripts/verify-all.mjs                 # every probe
//   node scripts/verify-all.mjs --only tabs,menu
//   VERIFY_JOBS=8 node scripts/verify-all.mjs   # more probes at once
//
// Exit code is non-zero if a probe fails, if a probe leaks a warning of its own, or (with --complete)
// if a ported family has no probe of its own yet.

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, '..');
const dom = path.join(root, '..', 'fractalsvelte-ui');
const runner = path.join(root, '..', 'gpuix-fractalsvelte', 'bin', 'gpuix-fractalsvelte.js');
const { registry } = await import(path.join(dom, 'registry.mjs'));

const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
// `provider` is the one registry family with no GPUI component by design (the DOM edition needs a
// context provider; GPUI has no context), same exemption lockstep.mjs applies.
const EXEMPT = new Set(['provider']);
const argv = process.argv.slice(2);
const only = argv.includes('--only') ? argv[argv.indexOf('--only') + 1].split(',') : null;
const complete = argv.includes('--complete');
const jobs = Number(process.env.VERIFY_JOBS ?? 4);

const barrel = fs.readFileSync(path.join(root, 'src/lib/components/index.ts'), 'utf8');
const exported = new Set(
	[...barrel.matchAll(/export\s*\{\s*default\s+as\s+([A-Za-z0-9_]+)/g)].map((m) => norm(m[1]))
);

const allProbes = fs
	.readdirSync(path.join(root, 'demo'))
	.filter((f) => f.endsWith('-probe.ts'))
	.map((f) => f.slice(0, -'-probe.ts'.length));
const probes = only ? allProbes.filter((p) => only.some((o) => norm(p).includes(norm(o)))) : allProbes;

const noise = (line) => line.includes('[gpuix-fractalsvelte]');

function runProbe(name, ms = 240_000) {
	return new Promise((resolve) => {
		const child = spawn(process.execPath, [runner, `demo/${name}-probe.ts`], { cwd: root });
		let out = '';
		const timer = setTimeout(() => child.kill('SIGKILL'), ms);
		child.stdout.on('data', (d) => (out += d));
		child.stderr.on('data', (d) => (out += d));
		child.on('close', (code) => {
			clearTimeout(timer);
			const lines = out.split('\n');
			const passed = lines.filter((l) => /^ok\s/.test(l)).length;
			const failed = lines.filter((l) => /^FAIL\s/.test(l)).length;
			// The oldest probes in demo/ predate `check()` and only print state for a human to read.
			// `finish()` exits 1 on zero assertions, so "ran 0" means diagnostic, not broken render.
			const diagnostic = !passed && !failed && lines.some((l) => /ran 0 assertion/.test(l));
			resolve({
				name,
				code,
				passed,
				failed,
				diagnostic,
				warnings: [...new Set(lines.filter(noise))].filter((l) => !l.includes(' changed —')),
				timedOut: code === null,
				out
			});
		});
	});
}

const baseline = await runProbe('mini');
const known = new Set(baseline.warnings);
const mine = (w) => !known.has(w);

async function pool(items, limit, fn) {
	const out = [];
	let i = 0;
	await Promise.all(
		Array.from({ length: Math.min(limit, items.length) }, async () => {
			while (i < items.length) out.push(await fn(items[i++]));
		})
	);
	return out;
}

const results = (
	await pool(probes, jobs, async (name) => {
		const r = await runProbe(name);
		r.own = r.warnings.filter(mine);
		r.scratch = /(^|-)scratch$/.test(r.name);
		r.verdict = r.timedOut
			? 'TIMEOUT'
			: r.failed
				? 'FAIL'
				: r.diagnostic
					? 'DIAG'
					: r.code !== 0
						? 'FAIL'
						: r.own.length
							? 'NOISY'
							: 'PASS';
		return r;
	})
).sort((a, b) => a.verdict.localeCompare(b.verdict) || a.name.localeCompare(b.name));

const scratch = results.filter((r) => r.scratch);

const width = Math.max(...results.map((r) => r.name.length), 6);
console.log(`\n${'probe'.padEnd(width)}  verdict  checks  own-warnings`);
for (const r of results) {
	console.log(
		`${r.name.padEnd(width)}  ${r.verdict.padEnd(7)}  ${String(r.passed).padStart(5)}${String(r.own.length).padStart(13)}`
	);
}

for (const r of results) {
	if (r.verdict === 'PASS') continue;
	console.log(`\n--- ${r.name} (${r.verdict}) ---`);
	if (r.verdict === 'DIAG') {
		for (const w of r.own) console.log('  ' + w);
		continue;
	}
	if (r.failed) console.log(r.out.split('\n').filter((l) => /^FAIL\s|^       /.test(l)).join('\n'));
	if (r.code !== 0 && !r.failed && !r.timedOut)
		console.log(r.out.split('\n').filter((l) => !/^ok\s/.test(l) && l.trim()).slice(-12).join('\n'));
	for (const w of r.own ?? []) console.log('  ' + w);
}

// Which canonical families does this actually prove? A probe counts for the family it is named after.
const probed = new Set(results.filter((r) => r.verdict === 'PASS').map((r) => norm(r.name)));
const proven = [];
const portedUnproven = [];
const unported = [];
for (const family of registry) {
	if (EXEMPT.has(family.name)) continue;
	const key = norm(family.name);
	if (exported.has(key) && probed.has(key)) proven.push(family.name);
	else if (exported.has(key)) portedUnproven.push(family.name);
	else unported.push(family.name);
}

const total = registry.filter((f) => !EXEMPT.has(f.name)).length;
console.log(
	`\n${proven.length}/${total} families proven by a green probe of their own · ` +
		`${portedUnproven.length} ported, no probe of their own · ${unported.length} not ported yet`
);
if (complete && (portedUnproven.length || unported)) {
	if (portedUnproven.length) console.log('\nNEEDS A PROBE:\n  ' + portedUnproven.join('\n  '));
	if (unported.length) console.log('\nSTILL TO PORT:\n  ' + unported.join('\n  '));
}

const broken = results.filter((r) => r.verdict !== 'PASS' && r.verdict !== 'DIAG').length;
const diag = results.filter((r) => r.verdict === 'DIAG');
if (diag.length)
	console.log(
		`\nDIAG = the probe prints state but calls no check(), so nothing is asserted: ${diag.map((d) => d.name).join(', ')}.` +
			'\n       These are the pre-contract probes; each needs assertions before its family counts as proven.'
	);
if (scratch.length)
	console.log(`leftover scratch probes to delete before shipping: ${scratch.map((s) => s.name).join(', ')}`);
if (broken || (complete && portedUnproven.length + unported.length)) {
	console.log(
		`\n✗ ${broken} probe(s) not green` +
			(complete ? `, ${portedUnproven.length + unported.length} family(s) without a green probe` : '')
	);
	process.exit(1);
}
console.log(`\n✓ all ${results.length} probes green`);
