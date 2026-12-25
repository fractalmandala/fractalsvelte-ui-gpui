import '../src/lib/index.ts';
import { readFileSync } from 'node:fs';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text, tree, find_test_id, bounds } from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TextFxProbe.svelte';

mount_headless(Probe, { width: 720, height: 540 });
await wait(60);

// GPUI's text runs carry the merged spaces as NBSP (see the three typography components),
// so normalise before asserting: the point of the fix is that a space *character* survives
// in the rendered content and, geometrically, survives as width.
const flat = () => all_text().join('').replace(/\u00A0/g, ' ');

// -- diagnostics (first run): what does a glyph text node carry?
function findTestId(n: TreeNode, id: string): TreeNode | null {
	if (n.testId === id) return n;
	for (const c of n.children ?? []) {
		const r = findTestId(c, id);
		if (r) return r;
	}
	return null;
}
function colorsUnder(n: TreeNode): (string | undefined)[] {
	const out: (string | undefined)[] = [];
	const walk = (t: TreeNode) => {
		// The class lands on the element node; its text sits on a child.
		const own = (t.children ?? []).every((c) => (c.text ?? '').length <= 2);
		if (own && t.style?.color !== undefined) out.push(t.style.color as string | undefined);
		for (const c of t.children ?? []) walk(c);
	};
	walk(n);
	return out;
}
const shimmerNode = () => findTestId(tree(), 'shimmer');

// Sum the widths of every painted text node under a testid. Rows stretch, so row bounds are
// useless; the glyph nodes themselves are content-sized, and if the space collapsed to zero
// the "nnn nnn" sum would equal the "nnnnnn" sum.
function textWidthSum(id: string): number {
	const root = find_test_id(id);
	let sum = 0;
	const walk = (n: TreeNode) => {
		if (n.type === 'text' && (n.text ?? '').length > 0) sum += bounds(n).width;
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return sum;
}

// Whitespace-only text nodes anywhere under the three components' regions are the defect
// itself (GPUI paints them at zero width), so the fix must leave none of them behind.
function straySpaceNodes(): number {
	let count = 0;
	for (const id of ['shimmer', 'reveal', 'morph', 'morph-words', 'gap-yes', 'gap-no']) {
		const root = findTestId(tree(), id);
		const walk = (n: TreeNode) => {
			if (n.type === 'text' && (n.text ?? '').length > 0 && (n.text ?? '').trim() === '') count++;
			for (const c of n.children ?? []) walk(c);
		};
		if (root) walk(root);
	}
	return count;
}

// -- static contract + frame-driven reveal: at first paint only the first stagger slot is up
check('reveal mid-flight shows first segment', flat().includes('Fractals'), true);
check('reveal mid-flight holds later segments back', !flat().includes('unfold'), true);
await wait(1500);
check('reveal settles to full copy', flat().includes('Fractals') && flat().includes('line by line'), true);
check('shimmer text renders with word gaps', flat().includes('Reading the workspace'), true);
check('morph initial label', flat().includes('Draft'), true);

// -- TextShimmer is frame-driven: the tinted band moves, so the paint changes between waits
// even though the glyphs stay; prove via captured colours, falling back to screenshot bytes.
const colsA = colorsUnder(shimmerNode()!);
screenshot('/tmp/text-fx-shimmer-a.png');
await wait(500);
const colsB = colorsUnder(shimmerNode()!);
screenshot('/tmp/text-fx-shimmer-b.png');
const colsMoved = JSON.stringify(colsA) !== JSON.stringify(colsB);
const shotsDiffer =
	readFileSync('/tmp/text-fx-shimmer-a.png').length !== 0 &&
	!readFileSync('/tmp/text-fx-shimmer-a.png').equals(readFileSync('/tmp/text-fx-shimmer-b.png'));
console.log('DIAG shimmer colors A/B:', JSON.stringify(colsA), JSON.stringify(colsB), 'moved:', colsMoved, 'shotDiff:', shotsDiffer);
check('shimmer sweep animates', colsMoved || shotsDiffer, true);
check('shimmer still readable after sweep', flat().includes('Reading the workspace'), true);

// pausing parks the band: glyphs hold their resting colour and no frames are produced
await click_text('Pause shimmer');
await wait(120);
const colsC = colorsUnder(shimmerNode()!);
screenshot('/tmp/text-fx-shimmer-c.png');
await wait(400);
const colsD = colorsUnder(shimmerNode()!);
screenshot('/tmp/text-fx-shimmer-d.png');
const shotC = readFileSync('/tmp/text-fx-shimmer-c.png');
const shotD = readFileSync('/tmp/text-fx-shimmer-d.png');
const pausedStable =
	JSON.stringify(colsC) === JSON.stringify(colsD) &&
	(colsC.every((c) => c === undefined) ? shotC.equals(shotD) : true);
console.log('DIAG paused colors:', JSON.stringify(colsC), 'shotStable:', shotC.equals(shotD));
check('idle shimmer stops repainting', pausedStable, true);
check('idle shimmer text intact', flat().includes('Reading the workspace'), true);

// -- the merged space carries measured width: "nnn nnn" (space rides the previous glyph's
// run) must sum wider than "nnnnnn"; before the fix both summed to 6 glyphs' width.
const gapYes = textWidthSum('gap-yes');
const gapNo = textWidthSum('gap-no');
console.log('DIAG gap widths: with-space', gapYes, 'without-space', gapNo);
check('shimmer space carries measured width', gapYes > gapNo, true);
check('no whitespace-only text nodes remain under the components', straySpaceNodes() === 0, true);

// -- TextReveal is frame-driven: segments mount as their stagger slot arrives
await click_text('Replay reveal');
await wait(60);
const early = flat();
check('reveal mid-flight shows first segments', early.includes('Shaders'), true);
check('reveal mid-flight hides later segments', !early.includes('glyph'), true);
await wait(1300);
check('reveal settles with word gaps', flat().includes('Shaders settle') && flat().includes('glyph by glyph'), true);

// -- TextMorph is frame-driven: changed letters replay the entrance one stagger at a time
await wait(200);
await click_text('Publish');
await wait(60);
check('morph mid-flight drops old label', !flat().includes('Draft'), true);
check('morph mid-flight lands new label only in stages', !flat().includes('Published'), true);
await wait(1300);
check('morph settles to new label', flat().includes('Published'), true);
await click_text('Publish');
await wait(1300);
check('morph back to old label', flat().includes('Draft') && !flat().includes('Published'), true);

// -- TextMorph on a multi-word label: after the morph settles the gap between the two
// words must be in the rendered content (space merged into the previous glyph's run)
await click_text('Swap morph words');
await wait(1400);
check('morph settles with word gap intact', flat().includes('second pass'), true);

await screenshot(new URL('./text-fx-shot.png', import.meta.url).pathname);
await screenshot(new URL('./gallery/_fx-space-proof.png', import.meta.url).pathname);
finish('text-fx-probe', 19);
