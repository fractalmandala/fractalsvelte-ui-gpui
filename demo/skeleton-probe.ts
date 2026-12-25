import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	bounds,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SkeletonProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(150);

type Node = ReturnType<typeof tree> & { children?: any[]; customProps?: Record<string, unknown> };
const cp = (n: Node) => (n.customProps ?? {}) as Record<string, unknown>;
/** Skeleton is a column box holding one block per line. */
const blocks = (id: string): Node[] => ((find_test_id(id) as Node | null)?.children?.[0]?.children ?? []) as Node[];

// --- a single block ------------------------------------------------------------
const one = blocks('sk-one')[0];
const obox = one ? bounds(one) : null;
check('a block paints at the requested height across the parent', !!obox && obox.height === 20 && obox.width === 300, true);
check('the placeholder paints a surface, not an empty box', !!one?.style?.backgroundColor && one.style.backgroundColor !== 'transparent', true);
check('shape drives the corner radius', one?.style?.borderRadius === 6 && blocks('sk-lines')[0]?.style?.borderRadius === 0, true);
check('an unset block falls back to a full-width 16px bar', blocks('sk-bare')[0]?.style?.height === 16 && blocks('sk-bare')[0]?.style?.width === 1, true);

// --- stacked lines ---------------------------------------------------------------
const lines = blocks('sk-lines');
check('lines stacks the requested number of blocks', lines.length === 3, true);
const lb = lines.map((n) => bounds(n));
check('the lines run downward, left aligned', lb.every((b, i) => i === 0 || (b.y > lb[i - 1].y && Math.abs(b.x - lb[0].x) < 1)), true);
check('the last line is capped to a ragged 60%', lb[2].width === 180 && lb[0].width === 300, true);
check('every line takes the requested thickness', lb.every((b) => b.height === 12), true);

// --- the width prop ---------------------------------------------------------------
const wide = blocks('sk-wide')[0];
check('width sizes the block inside its parent', wide && bounds(wide).width === 150, true);

// --- the circle form -----------------------------------------------------------------
const circ = blocks('sk-circle')[0];
check('a circle block rounds off', circ?.style?.borderRadius === 999, true);
// DEFECT (reported): display/Skeleton.svelte:34 writes `height: {circle ? width : height}px`, so the
// circle form appends px to a width string ("40pxpx") and the height declaration is dropped — the
// avatar placeholder has no height at all. Pinned as measured evidence, not as correct behaviour.
check('DEFECT the circle block ships no usable height (width string gets a second px)', circ?.style?.width === 40 && circ?.style?.height === undefined, true);
check('the default-width circle loses both axes', blocks('sk-circdef')[0]?.style?.width === 1 && blocks('sk-circdef')[0]?.style?.height === undefined, true);

await screenshot(new URL('./skeleton-shot.png', import.meta.url).pathname);
finish('skeleton-probe', 12);
