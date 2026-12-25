// InViewTitle lane gate. `../src/lib/index.ts` is the house idiom for registering the canonical
// sheets; InViewTitle is imported by path in InViewTitleProbe.svelte because this family's barrel
// export line belongs to the orchestrator. No ports/InViewTitle.css exists: box/row, wrap,
// wfull/min0/wmin0, overflow-hidden, gap-xs and the text-* inks are all vendored, and the reveal
// timing is JS-side (GPUI has no transitions, keyframes or IntersectionObserver — the header of
// typography/InViewTitle.svelte lists every degradation).
// The mid-flight reads all run against ONE tree snapshot: every find_test_id / find_all call
// re-serialises the tree and costs tens of ms of wall clock, which (measured on the first run)
// walked the stagger windows shut between two consecutive queries.
import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	tree,
	bounds,
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import { get_native } from '@fractaldesign/gpuix-fractalsvelte';
import Probe from './InViewTitleProbe.svelte';

mount_headless(Probe, { width: 720, height: 538 });
await wait(40);

const walk = (n: TreeNode, fn: (x: TreeNode) => void) => {
	fn(n);
	for (const c of n.children ?? []) walk(c, fn);
};
const inTree = (root: TreeNode, id: string): TreeNode | null => {
	let out: TreeNode | null = null;
	walk(root, (n) => {
		if (!out && n.testId === id) out = n;
	});
	return out;
};
const countIn = (root: TreeNode, prefix: string) => {
	let c = 0;
	walk(root, (n) => {
		if ((n.testId ?? '').startsWith(prefix)) c++;
	});
	return c;
};
/** A subtree's text runs joined with single spaces; GPUI folds NBSP, normalise anyway. */
const wordsIn = (root: TreeNode, id: string) => {
	const n = inTree(root, id);
	if (!n) return null;
	const out: string[] = [];
	walk(n, (x) => {
		if (typeof x.text === 'string' && x.text !== '') out.push(x.text);
	});
	return out.join(' ').replace(/\u00A0/g, ' ').trim();
};
const colorIn = (root: TreeNode, id: string) => JSON.stringify(inTree(root, id)?.style?.color);
const a11y = () => {
	const json = (get_native() as unknown as { getA11yTree?: () => string }).getA11yTree?.();
	return json ? (Object.values(JSON.parse(json).nodes).map((n) => (n as { aria?: unknown }).aria) as Array<{
		role?: string;
		label?: string;
		level?: number;
	}>) : [];
};

// --- mid-flight, one snapshot, before any stagger window closes -------------------------------------
// v1 (word, stagger 80): seg 2 arms at 160 ms; v3 (tracking, stagger 80): letter 4 at 320 ms;
// v4 (wipe, stagger 400): line 1 arms at 400 ms and line 0 is mid-sweep.
const early = tree();
check('probe paints', all_text().join(' ').includes('InViewTitle probe'), true);
check('word plan enters segment by segment', wordsIn(early, 'v1-seg-0') === 'Depth' && inTree(early, 'v1-seg-2') === null, true);
check('tracking staggers letters', countIn(early, 'v3-seg-') > 0 && countIn(early, 'v3-seg-') < 8, true);
const wipeEarly = wordsIn(early, 'v4-line-0') ?? '';
console.log('DIAG wipe mid-sweep:', JSON.stringify(wipeEarly), 'line1 mounted:', inTree(early, 'v4-seg-1') !== null);
check('wipe sweeps a partial prefix of the line', wipeEarly.length >= 1 && 'WIPE FIRST'.startsWith(wipeEarly) && wipeEarly !== 'WIPE FIRST', true);
check('wipe arms later lines on the stagger', inTree(early, 'v4-seg-1') === null, true);
const inkEarly = colorIn(early, 'v1-seg-0');

// --- settle (every window closes by ~1.5 s: last slot + spring) --------------------------------------
await wait(1700);
const late = tree();
check('word plan settles to the full copy', wordsIn(late, 'v1') === 'Depth becomes visible', true);
// letters are one node per glyph, so the region joins spaced runs: strip the seams.
const tracked = (wordsIn(late, 'v3') ?? '').replace(/ /g, '');
console.log('DIAG tracking late:', JSON.stringify(wordsIn(late, 'v3')), countIn(late, 'v3-seg-'));
check('tracking completes every letter', countIn(late, 'v3-seg-') === 8 && tracked === 'Tracking', true);
console.log('DIAG wipe late:', JSON.stringify(wordsIn(late, 'v4-line-0')), JSON.stringify(wordsIn(late, 'v4-line-1')));
check('wipe lines reach full copy', wordsIn(late, 'v4-line-0') === 'WIPE FIRST' && wordsIn(late, 'v4-line-1') === 'WIPE SECOND', true);
check('blur degrades to a completed word reveal', (wordsIn(late, 'v5') ?? '').includes('Blurred') && (wordsIn(late, 'v5') ?? '').includes('appear'), true);
const inkLate = colorIn(late, 'v1-seg-0');
console.log('DIAG seg ink early/late:', inkEarly, inkLate);
check('surfacing ink differs from settled ink', inkEarly !== inkLate, true);

// --- the line plan's stack and explicit lines prop ---------------------------------------------------
const line0 = inTree(late, 'v2-line-0')!;
const line1 = inTree(late, 'v2-line-1')!;
check('line plan stacks its clip boxes downward', bounds(line1).y > bounds(line0).y + 8, true);
check('the lines prop segments the line plan', wordsIn(late, 'v2-line-2') === 'GAMMA LINE', true);

// --- the flat-component guards -----------------------------------------------------------------------
check('empty text paints the block with no segments', inTree(late, 'v6') !== null && countIn(late, 'v6-seg-') === 0, true);
check(
	'the heading role and accessible name survive',
	a11y().some((a) => a.role === 'Heading' && a.level === 2 && a.label === 'Depth becomes visible'),
	true
);

await screenshot(new URL('./in-view-title-shot.png', import.meta.url).pathname);
finish('in-view-title-probe', 14);
