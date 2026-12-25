// Complements demo/text-fx-probe.ts (which owns the sweep-animates, pause-via-click and
// space-width proofs). This probe covers what that one does not: an instance born with
// active={false} never repaints, the run structure (one node per non-space glyph, spaces
// merged into the previous run), a whitespace-only label painting nothing, and that the
// sweep rides JS interval time — GPUI's motion clock does not drive it.
import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	tree,
	bounds,
	clock_fast_forward,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TextShimmerProbe.svelte';

mount_headless(Probe, { width: 720, height: 480 });
await wait(80);

const flat = () => all_text().join('').replace(/\u00A0/g, ' ');
function findTestId(n: TreeNode, id: string): TreeNode | null {
	if (n.testId === id) return n;
	for (const c of n.children ?? []) {
		const r = findTestId(c, id);
		if (r) return r;
	}
	return null;
}
function colorsUnder(id: string): (string | undefined)[] {
	const root = findTestId(tree(), id);
	const out: (string | undefined)[] = [];
	const walk = (t: TreeNode) => {
		const own = (t.children ?? []).every((c) => (c.text ?? '').length <= 2);
		if (own && t.style?.color !== undefined) out.push(t.style.color as string | undefined);
		for (const c of t.children ?? []) walk(c);
	};
	if (root) walk(root);
	return out;
}
function paintedRuns(id: string): { nodes: number; blank: number; w: number } {
	const root = findTestId(tree(), id);
	let nodes = 0;
	let blank = 0;
	let w = 0;
	const walk = (n: TreeNode) => {
		if (n.type === 'text' && (n.text ?? '').length > 0) {
			nodes++;
			if ((n.text ?? '').trim() === '') blank++;
			w += bounds(n).width;
		}
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return { nodes, blank, w };
}

check('static shimmer reads its full label', flat().includes('Baking the lightmap'), true);

// active={false} from mount: no interval runs, so the paint must hold across waits and a
// clock jump alike (the sweep is JS-interval driven; the motion clock is not its source).
const stA = JSON.stringify(colorsUnder('sh-static'));
clock_fast_forward(1200);
await wait(400);
const stB = JSON.stringify(colorsUnder('sh-static'));
console.log('DIAG static colors:', stA, stB);
check('idle shimmer holds one resting tint', stA === stB && JSON.parse(stA).length > 0, true);
check('idle instance shows no highlight colour', !stA.includes('#a93800') && !stA.includes('#d84a00'), true);

// The live instance's band rides real time: samples 320 ms apart differ.
const lvA = JSON.stringify(colorsUnder('sh-live'));
await wait(320);
const lvB = JSON.stringify(colorsUnder('sh-live'));
console.log('DIAG live colors:', lvA, lvB);
check('live shimmer repaints as the band travels', lvA !== lvB, true);

// Run structure: 'go now' = 5 non-space glyphs → 5 nodes, the space merged into 'o's run;
// no whitespace-only node (GPUI measures those at zero width).
const runs = paintedRuns('sh-runs');
console.log('DIAG run structure:', JSON.stringify(runs));
check('one run per non-space glyph, spaces merged', runs.nodes === 5 && runs.blank === 0, true);

// A whitespace-only label paints no text node at all.
const blank = paintedRuns('sh-blank');
console.log('DIAG blank label:', JSON.stringify(blank));
check('whitespace-only label paints nothing', blank.nodes === 0, true);

await screenshot(new URL('./text-shimmer-shot.png', import.meta.url).pathname);
finish('text-shimmer-probe', 6);
