import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	tree,
	bounds,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './HeadingProbe.svelte';

mount_headless(Probe, { width: 820, height: 480 });
await wait(80);

// bounds() throws on a node with no layout rect; the glyph text nodes are the only
// content-sized measurable here (the wrapper divs stretch), so sum painted glyph width.
function findTestId(n: TreeNode, id: string): TreeNode | null {
	if (n.testId === id) return n;
	for (const c of n.children ?? []) {
		const r = findTestId(c, id);
		if (r) return r;
	}
	return null;
}
function widthOf(id: string): number {
	const root = findTestId(tree(), id);
	let sum = 0;
	const walk = (n: TreeNode) => {
		if (n.type === 'text' && (n.text ?? '').length > 0) sum += bounds(n).width;
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return sum;
}

const SPECIMEN = 'Scale specimen';
check('headings paint their copy', all_text().join(' ').includes(SPECIMEN), true);

// The api.md size fallback: per-level visual scale (1 is the biggest, 6 the smallest).
const w1 = widthOf('h-l1');
const w6 = widthOf('h-l6');
console.log('DIAG heading level widths: l1=', w1.toFixed(1), 'l6=', w6.toFixed(1));
check('level 1 renders larger than level 6', w1 > w6, true);

// Explicit textsize overrides the per-level scale.
const wxs = widthOf('h-px-xs');
const w3xl = widthOf('h-px-3xl');
console.log('DIAG heading textsize widths: text-xs=', wxs.toFixed(1), 'text-3xl=', w3xl.toFixed(1));
check('textsize=text-3xl out-measures text-xs', w3xl > wxs, true);

// weight crosses over as measurable ink.
const w300 = widthOf('h-w300');
const w800 = widthOf('h-w800');
console.log('DIAG heading weight widths: weight-300=', w300.toFixed(1), 'weight-800=', w800.toFixed(1));
check('weight-800 out-measures weight-300', w800 > w300, true);

// size decouples from level: level=1 size=6 must draw at the level-6 rung, not the h1 rung.
const w1s6 = widthOf('h-l1s6');
console.log('DIAG heading decoupled: level1/size6=', w1s6.toFixed(1), 'level6=', w6.toFixed(1), 'level1=', w1.toFixed(1));
check('size={6} on level 1 draws the small rung', w1s6 < w1 && Math.abs(w1s6 - w6) < w6 * 0.05, true);

await screenshot(new URL('./heading-shot.png', import.meta.url).pathname);
finish('heading-probe', 5);
