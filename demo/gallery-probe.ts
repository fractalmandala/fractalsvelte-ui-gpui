// Headless walk of the gallery: mount each group page, prove it rendered content, and write
// demo/gallery/<group>.png for the eye. Run from the package root:
//   node ../gpuix-fractalsvelte/bin/gpuix-fractalsvelte.js demo/gallery-probe.ts
//   node ../gpuix-fractalsvelte/bin/gpuix-fractalsvelte.js demo/gallery-probe.ts forms,display
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount_headless, all_text, click_text, wait, screenshot, check, finish, find_test_id } from '@fractaldesign/gpuix-fractalsvelte/test';
import Gallery from './Gallery.svelte';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GROUPS = ['core', 'forms', 'display', 'typography', 'navigation', 'layout', 'blocks', 'overlays', 'actions'];

// Per-group readout anchors: the testid each family's muted-state line carries, proving that
// section mounted (the Scroller builds every child, so off-screen nodes are in the tree).
const SECTION_ANCHORS: Record<string, string[]> = {
	display: ['display-waterfall-state'],
	typography: ['inview-title-state'],
	blocks: ['blocks-cropper-state']
};

const only = process.argv[2] ? process.argv[2].split(',') : GROUPS;
fs.mkdirSync(path.join(HERE, 'gallery'), { recursive: true });

let extraChecks = 0;
for (const group of only) {
	mount_headless(Gallery, { props: { start: group }, width: 1100, height: 900 });
	await wait(90);
	const lines = all_text();
	const joined = lines.join(' ');
	check(`${group}: renders`, lines.length > 8, true);
	check(`${group}: names the family`, joined.toLowerCase().includes(group), true);
	for (const anchor of SECTION_ANCHORS[group] ?? []) {
		extraChecks += 1;
		check(`${group}: ${anchor} readout mounted`, find_test_id(anchor) !== null, true);
	}
	await screenshot(path.join(HERE, 'gallery', `${group}.png`));
	console.log(`${group}: ${lines.length} text nodes, ${joined.slice(0, 90)}…`);
}

// The mode switch is one button on the header strip.
mount_headless(Gallery, { props: { start: 'core' }, width: 1100, height: 900 });
await wait(60);
await click_text('Dark');
await wait(60);
check('mode button flips to Light', all_text().includes('Light'), true);
await screenshot(path.join(HERE, 'gallery', 'core-dark.png'));

finish('gallery-probe', only.length * 2 + 1 + extraChecks);
