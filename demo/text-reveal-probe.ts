// Complements demo/text-fx-probe.ts (which owns the replay timing, settle colours and word-gap
// width proofs across all three effects). This probe covers what that one does not: the
// multi-line block structure (\n → its own row), cross-line stagger continuation, and
// char-granularity phasing.
// Timing note: TextReveal advances on a JS interval (performance.now), not GPUI's motion
// clock, so clock_pause/clock_fast_forward do not move it — real `wait()` windows drive it,
// exactly as text-fx-probe established.
import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	tree,
	bounds,
	click_test_id,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TextRevealProbe.svelte';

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
// Rows of a reveal are the line divs inside its box; count the ones that own painted text.
function rowCount(id: string): number {
	const root = findTestId(tree(), id);
	const ys = new Set<number>();
	const walk = (n: TreeNode) => {
		if (n.type === 'text' && (n.text ?? '').length > 0) ys.add(Math.round(bounds(n).y));
		for (const c of n.children ?? []) walk(c);
	};
	if (root) walk(root);
	return ys.size;
}

// char unit from mount: idx i surfaces at i*40 ms — at ~80 ms only a, b (+c entering).
console.log('DIAG char reveal early:', JSON.stringify(flat()));
check('char unit reveals head of the run early', flat().includes('ab') && !flat().includes('cdef'), true);
await wait(900);
check('char unit settles to the full string', flat().includes('abcdef'), true);

// Full word reveal settles with both lines.
check('every line settles with its words', flat().includes('Spline') && flat().includes('mesh and light'), true);

// Mid-flight from a replay: line 1's word (slot 0) is up, line 2's later words are not yet —
// proving the stagger continues across lines (mesh=90, and=270, light=450 ms).
await click_test_id('tr-replay');
await wait(45);
console.log('DIAG after replay +45ms:', JSON.stringify(flat()));
check('replay paints the first line word first', flat().includes('Spline'), true);
check('cross-line stagger holds later words back', !flat().includes('and') && !flat().includes('light'), true);
await wait(1100);
check('replay settles both lines', flat().includes('mesh and light'), true);

// \n splits into its own row band.
console.log('DIAG line bands:', rowCount('tr-lines'));
check('two source lines paint two row bands', rowCount('tr-lines') === 2, true);

await screenshot(new URL('./text-reveal-shot.png', import.meta.url).pathname);
finish('text-reveal-probe', 7);
