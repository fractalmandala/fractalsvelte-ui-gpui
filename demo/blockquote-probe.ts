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
import Probe from './BlockquoteProbe.svelte';

mount_headless(Probe, { width: 760, height: 480 });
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
function countSvg(id: string): number {
	const root = findTestId(tree(), id);
	let n = 0;
	const walk = (t: TreeNode) => {
		if (t.type === 'svg') n++;
		for (const c of t.children ?? []) walk(c);
	};
	if (root) walk(root);
	return n;
}
function textWidth(id: string, match: (t: string) => boolean): number {
	const root = findTestId(tree(), id);
	let best = 0;
	const walk = (n: TreeNode) => {
		if (n.type === 'text' && match(n.text ?? '')) best = Math.max(best, bounds(n).width);
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return best;
}

const QUOTE = 'To measure is to know';

check('quote paragraph paints', flat().includes(QUOTE), true);
check('author and citation paint in the attribution row', flat().includes('Lord Kelvin') && flat().includes('Electrical Measurements'), true);
check('citation rides the em-dash marker', flat().includes('—'), true);

// icon default is luQuote; icon={false} must drop the glyph entirely.
check('default icon paints one svg', countSvg('bq-icon') === 1, true);
check('icon={false} paints no svg', countSvg('bq-flat') === 0, true);

// The attribution row (and the required author/citation props) must not appear when only `quote` is set.
function subtreeText(id: string): string {
	const root = findTestId(tree(), id);
	let out = '';
	const walk = (n: TreeNode) => {
		if (n.type === 'text') out += n.text ?? '';
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return out.replace(/\u00A0/g, ' ');
}
const plain = subtreeText('bq-plain');
console.log('DIAG plain subtree text:', JSON.stringify(plain));
check('quote-only instance omits attribution and dash', !plain.includes('Lord Kelvin') && !plain.includes('—'), true);

// api.md spells textSize "the base font step the quotation and attribution inherit", and the DOM root
// carries it while every part pins its own rung — quote `text-lg`, body `text-bs`, footer `text-sm`
// (BlockquoteRoot.svelte:67-83). GPUI dumps no fontSize for a `text-*` class on a box, and the copy
// measure is the observable result: it holds still across the ladder, in both editions.
const quotedSmall = textWidth('bq-icon', (t) => t.includes('measure'));
const quotedLarge = textWidth('bq-flat', (t) => t.includes('measure'));
console.log('DIAG quoted copy widths: text-xs=', quotedSmall.toFixed(1), 'text-3xl=', quotedLarge.toFixed(1));
check('the quoted copy holds its own rung, so textsize never moves it', quotedSmall > 0 && Math.abs(quotedSmall - quotedLarge) < 1, true);

await screenshot(new URL('./blockquote-shot.png', import.meta.url).pathname);
finish('blockquote-probe', 7);
