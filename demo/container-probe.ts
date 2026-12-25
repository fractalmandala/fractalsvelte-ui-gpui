import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	tree,
	bounds,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ContainerProbe.svelte';

mount_headless(Probe, { width: 900, height: 480 });
await wait(80);

function findTestId(n: TreeNode, id: string): TreeNode | null {
	if (n.testId === id) return n;
	for (const c of n.children ?? []) {
		const r = findTestId(c, id);
		if (r) return r;
	}
	return null;
}
// Container paints <div class="row xcenter wfull"><div style="width…">; the clamped box is the
// row's child (the row itself always stretches to the page).
function box(id: string): TreeNode | null {
	const root = findTestId(tree(), id);
	const row = root ? (root.children ?? []).find((c) => c.type === 'div') : null;
	return row ? ((row.children ?? []).find((c) => c.type === 'div') ?? null) : null;
}

const prose = bounds(box('c-prose')!);
const half = bounds(box('c-half')!);
const fluid = bounds(box('c-fluid')!);
const wide = bounds(box('c-wide')!);
console.log('DIAG container widths: prose=', prose.width.toFixed(1), 'half=', half.width.toFixed(1), 'fluid=', fluid.width.toFixed(1), 'wide=', wide.width.toFixed(1));

// The whole point of the family: content is clamped to a measure and centred, not stretched.
check('prose caps its width at the reading measure (680px)', Math.abs(prose.width - 680) <= 2, true);
check('half caps narrower than the page', Math.abs(half.width - 800) <= 2, true);
check('fluid fills the parent row', fluid.width >= 880, true);
check('a capped measure centres inside the page', Math.abs(prose.x + prose.width / 2 - (fluid.x + fluid.width / 2)) <= 2, true);

// api.md default gap is gap-bs (16px) between the stacked children; GPUI's Container emits no
// gap at all, so the children weld together — this check is the divergence probe.
const c1 = bounds(findTestId(tree(), 'c-child-1')!);
const c2 = bounds(findTestId(tree(), 'c-child-2')!);
const gap = c2.y - (c1.y + c1.height);
console.log('DIAG container child gap:', gap.toFixed(1));
check('stacked children keep the default gap-bs measure', gap >= 15, true);

await screenshot(new URL('./container-shot.png', import.meta.url).pathname);
finish('container-probe', 5);
