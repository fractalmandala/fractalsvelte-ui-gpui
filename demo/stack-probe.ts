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
import Probe from './StackProbe.svelte';

mount_headless(Probe, { width: 800, height: 480 });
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
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

// The stack's promise is the gutter between children. api.md default: gap-md = 12px, vertical.
const a = cell('sc-a');
const b = cell('sc-b');
const c = cell('sc-c');
console.log('DIAG stack column gaps:', (b.y - (a.y + a.height)).toFixed(1), (c.y - (b.y + b.height)).toFixed(1));
check('vertical default gap-md puts 12px between children', Math.abs(b.y - (a.y + a.height) - 12) <= 1 && Math.abs(c.y - (b.y + b.height) - 12) <= 1, true);
check('column stacking runs downward', b.y > a.y && c.y > b.y, true);

// direction=row + gap=sm: side by side with an 8px gutter.
const ra = cell('sr-a');
const rb = cell('sr-b');
console.log('DIAG stack row gap:', (rb.x - (ra.x + ra.width)).toFixed(1));
check('horizontal children sit side by side', rb.x > ra.x && Math.abs(cy(ra) - cy(rb)) <= 1, true);
check('gap=sm puts 8px between them', Math.abs(rb.x - (ra.x + ra.width) - 8) <= 1, true);

// align=center on the cross axis: children of different widths share a centre line.
const ca = cell('sa-a');
const cb = cell('sa-b');
console.log('DIAG align centers:', cx(ca).toFixed(1), cx(cb).toFixed(1));
check('align=center centres the cross axis', Math.abs(cx(ca) - cx(cb)) <= 1, true);

// justify=end pushes the row's children to the far edge of the container.
const page = cell('st-end');
const ea = cell('se-a');
const eb = cell('se-b');
console.log('DIAG justify end: container right', (page.x + page.width).toFixed(1), 'last child right', (eb.x + eb.width).toFixed(1));
check('justify=end runs children to the far edge', page.x + page.width - (eb.x + eb.width) <= 1 && ea.x > page.x + 1, true);

await screenshot(new URL('./stack-shot.png', import.meta.url).pathname);
finish('stack-probe', 6);
