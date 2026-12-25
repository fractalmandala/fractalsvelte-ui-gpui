import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	tree,
	bounds,
	find_test_id,
	click_test_id,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './FieldProbe.svelte';

mount_headless(Probe, { width: 700, height: 440 });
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
function textBounds(want: string) {
	let hit: { y: number; height: number } | null = null;
	const walk = (n: TreeNode) => {
		if (!hit && n.type === 'text' && (n.text ?? '').includes(want)) hit = bounds(n);
		for (const c of n.children ?? []) walk(c);
	};
	walk(tree());
	return hit;
}

check('label paints', all_text().includes('Display name'), true);

// Field has no HTMLElement to bind an id to (id never reaches a GPUI node), so the
// label→control wiring this probe can prove is the visual contract: label row first.
const ctl = bounds(find_test_id('f-ctl')!);
const lab = textBounds('Display name');
const desc = textBounds('Shown on your profile');
console.log('DIAG label:', JSON.stringify(lab), 'desc:', JSON.stringify(desc), 'control y:', ctl.y.toFixed(1));
check('label sits above the description, description above the control', !!lab && !!desc && lab.y + lab.height <= desc.y + 1 && desc.y + desc.height <= ctl.y + 1, true);

check('helper text paints while there is no error', flat().includes('Letters and spaces only'), true);
check('required marker and counter paint', flat().includes('*') && flat().includes('12/20'), true);

// The error state replaces the helper text in the same slot.
await click_test_id('f-toggle');
await wait(60);
console.log('DIAG after error toggle:', flat());
check('error state paints the message and drops the helper', flat().includes('Name is taken') && !flat().includes('Letters and spaces only'), true);

await click_test_id('f-toggle');
await wait(60);
check('helper text returns when the error clears', flat().includes('Letters and spaces only') && !flat().includes('Name is taken'), true);

// A bare field paints only its label and control — no marker, helper or counter rows.
const quiet = subtreeText('f-ctl2');
console.log('DIAG quiet field subtree:', JSON.stringify(quiet));
check('the second field keeps its own scope', quiet.includes('no helper') && !quiet.includes('Display name'), true);

await screenshot(new URL('./field-shot.png', import.meta.url).pathname);
finish('field-probe', 7);
