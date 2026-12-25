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
import Probe from './GridProbe.svelte';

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
const cell = (id: string) => bounds(findTestId(tree(), id)!);

// api.md: cols is the track count (default 4). With 8 cells in a 4-track grid, row 1 holds 4.
const xs = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((n) => Math.round(cell(`gd-${n}`).x)));
const ys = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((n) => Math.round(cell(`gd-${n}`).y)));
console.log('DIAG default grid distinct x=', xs.size, 'distinct y=', ys.size);
check('default grid lays out 4 columns', xs.size === 4 && ys.size === 2, true);

// cols={2}: three cells fold into two columns and two rows.
const xs2 = new Set([1, 2, 3].map((n) => Math.round(cell(`gt-${n}`).x)));
console.log('DIAG cols=2 distinct x:', xs2.size);
check('cols={2} lays out exactly 2 columns', xs2.size === 2, true);
check('cells in a row share a column width', Math.abs(cell('gt-1').width - cell('gt-2').width) <= 1, true);

// gap is the space between cells on both axes; --space-bs = 16px, --space-xl = 32px.
const gapDefault = cell('gd-2').x - (cell('gd-1').x + cell('gd-1').width);
const gapRow = cell('gd-5').y - (cell('gd-1').y + cell('gd-1').height);
console.log('DIAG grid gaps: default col=', gapDefault.toFixed(1), 'row=', gapRow.toFixed(1));
check('default gap-bs separates columns by 16px', Math.abs(gapDefault - 16) <= 1, true);
check('the same gap separates rows', Math.abs(gapRow - 16) <= 1, true);

const gapXl = cell('gl-2').x - (cell('gl-1').x + cell('gl-1').width);
console.log('DIAG gap=xl column gap:', gapXl.toFixed(1));
check('gap="xl" widens the gutter to 32px', Math.abs(gapXl - 32) <= 1, true);

await screenshot(new URL('./grid-shot.png', import.meta.url).pathname);
finish('grid-probe', 6);
