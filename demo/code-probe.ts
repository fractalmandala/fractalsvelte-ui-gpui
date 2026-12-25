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
import Probe from './CodeProbe.svelte';

mount_headless(Probe, { width: 700, height: 480 });
await wait(80);

function findTestId(n: TreeNode, id: string): TreeNode | null {
	if (n.testId === id) return n;
	for (const c of n.children ?? []) {
		const r = findTestId(c, id);
		if (r) return r;
	}
	return null;
}
// The chip is the child div the component paints; the testid wrapper only brackets it.
function chip(id: string): TreeNode | null {
	const root = findTestId(tree(), id);
	return root ? ((root.children ?? []).find((c) => c.type === 'div') ?? null) : null;
}
function glyphWidth(id: string): number {
	const root = findTestId(tree(), id);
	let sum = 0;
	const walk = (n: TreeNode) => {
		if (n.type === 'text' && (n.text ?? '').length > 0) sum += bounds(n).width;
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return sum;
}
const styleOf = (id: string) => chip(id)?.style ?? {};
const bgOf = (id: string) => String(styleOf(id).backgroundColor ?? styleOf(id).background ?? '');

check('chip paints its code fragment', all_text().join(' ').includes('npm run verify'), true);

// textSize is the font step inside the chip: same string, measurable ink difference.
const wxs = glyphWidth('code-xs');
const w2xl = glyphWidth('code-2xl');
console.log('DIAG code textsize glyph widths: text-xs=', wxs.toFixed(1), 'text-2xl=', w2xl.toFixed(1));
check('textsize scales the code fragment', w2xl > wxs, true);

// size is the control-height rung of the chip (api.md: exact heights, not min).
const hxs = bounds(chip('code-hxs')!).height;
const hxl = bounds(chip('code-hxl')!).height;
console.log('DIAG code heights: h-xs=', hxs.toFixed(1), 'h-xl=', hxl.toFixed(1));
check('size h-xl chips are taller than h-xs', hxl > hxs, true);

// The api.md size ladder runs h-xs..h-3xl; the port maps h-2xl/h-3xl nowhere, so the
// tallest rungs must not collapse to a smaller height than h-xl.
const h2xl = bounds(chip('code-h2xl')!).height;
console.log('DIAG code h-2xl height:', h2xl.toFixed(1));
check('size h-2xl honours the top of the rung ladder', h2xl >= hxl, true);

// surface is the fill behind the run.
const bgHover = bgOf('code-default');
const bgVacant = bgOf('code-vacant');
const bgElev = bgOf('code-elev');
console.log('DIAG code surfaces: state-hover=', JSON.stringify(bgHover), 'vacant=', JSON.stringify(bgVacant), 'elevated=', JSON.stringify(bgElev));
check('surface changes the painted fill', bgVacant !== bgElev, true);

await screenshot(new URL('./code-shot.png', import.meta.url).pathname);
finish('code-probe', 5);
