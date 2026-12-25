import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	tree,
	bounds,
	painted,
	click_test_id,
	click_at,
	point_of,
	type,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TextAreaProbe.svelte';

mount_headless(Probe, { width: 700, height: 520 });
await wait(80);

const flat = () => all_text().join(' ').replace(/\u00A0/g, ' ');
function findTestId(n: TreeNode, id: string): TreeNode | null {
	if (n.testId === id) return n;
	for (const c of n.children ?? []) {
		const r = findTestId(c, id);
		if (r) return r;
	}
	return null;
}
function areaIn(id: string): TreeNode | null {
	const root = findTestId(tree(), id);
	let hit: TreeNode | null = null;
	const walk = (n: TreeNode) => {
		if (!hit && n.type === 'textarea') hit = n;
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return hit;
}

	// The textarea's value lives in the native text run, not the div tree: painted() sees it.
	check('bound value paints', painted().includes('initial draft'), true);
check('label and helper paint', flat().includes('Biography') && flat().includes('Markdown allowed'), true);

// Commit through onchange: click into the field, type, and the caller readout must carry it.
const main = areaIn('ta-main');
if (main) {
	const p = point_of(main);
	await click_at(p.x, p.y);
	await wait(40);
	type('r e t u c e');
	await wait(80);
}
console.log('DIAG after typing:', flat());
check('typing commits through onchange', flat().includes('last=initial draftretuce'), true);

// `rows` is the api.md visible-line-count prop. GPUI's native textarea reads it as the camelCased
// `minRows` (@gpuix/native host.d.ts), and only that spelling survives the renderer's alias ceiling
// (renderer.ts:76-81 aliases autofocus/tabindex/testid), so core/TextArea.svelte sends `minRows`.
const h2 = areaIn('ta-r2') ? bounds(areaIn('ta-r2')!).height : 0;
const h4 = areaIn('ta-r4') ? bounds(areaIn('ta-r4')!).height : 0;
const h6 = areaIn('ta-r6') ? bounds(areaIn('ta-r6')!).height : 0;
console.log('DIAG area heights rows=2/4/6:', h2.toFixed(1), h4.toFixed(1), h6.toFixed(1));
check('rows sizes the box (h2 < h4 < h6)', h2 > 0 && h4 > h2 && h6 > h4, true);
// The default is part of the lockstep contract: textarea/api.md ships rows=4, so an unspeccified
// field must measure like the rows={4} fixture rather than some other line count.
const hm = areaIn('ta-main') ? bounds(areaIn('ta-main')!).height : 0;
check('the default rows matches the DOM contract (4)', Math.abs(hm - h4) <= 1, true);

// The error state replaces the helper text.
await click_test_id('ta-error');
await wait(60);
check('error paints and drops the helper', flat().includes('Too long') && !flat().includes('Markdown allowed'), true);

// readonly: clicking and typing leaves the bound value alone (exact readout, not a substring).
const ro = areaIn('ta-ro');
if (ro) {
	const p = point_of(ro);
	await click_at(p.x, p.y);
	await wait(40);
	type('e d i t e d');
	await wait(80);
}
console.log('DIAG readonly state:', flat().match(/frozen=\S+/)?.[0]);
check('readonly blocks edits', /frozen=locked(\s|$)/.test(flat()), true);

await screenshot(new URL('./textarea-shot.png', import.meta.url).pathname);
finish('textarea-probe', 7);
