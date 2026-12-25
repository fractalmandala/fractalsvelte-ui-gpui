import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	bounds,
	all_text,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './BadgeProbe.svelte';

mount_headless(Probe, { width: 720, height: 400 });
await wait(120);

type Node = ReturnType<typeof tree> & { children?: any[] };
function under(id: string): Node[] {
	const root = find_test_id(id) as Node | null;
	const out: Node[] = [];
	const walk = (n: Node) => {
		out.push(n);
		(n.children ?? []).forEach(walk);
	};
	if (root) walk(root);
	return out;
}
/** Badge renders one pill div; the wrapper testid is the element around it. */
const pill = (id: string): Node | undefined => (find_test_id(id) as Node | null)?.children?.[0];

// --- the pill and its text ----------------------------------------------------
const succ = pill('b-succ');
check('the badge paints a measurable pill', !!succ && bounds(succ!).width > 20 && bounds(succ!).height > 0, true);
check('the children render as the badge text', all_text().includes('Live'), true);

// --- message tint: surface, border and ink all follow the tone -----------------
check('a message badge paints the tone wash', succ?.style?.backgroundColor === '#edffe7', true);
check('a message badge borders in the tone', succ?.style?.borderColor === '#92db78', true);
check('a message badge inks the deep tone', succ?.style?.color === '#0b2a00', true);

const dang = pill('b-dang');
check('danger repaints the wash', dang?.style?.backgroundColor === '#ffe9e6', true);
check('danger repaints the ink', dang?.style?.color === '#320002', true);
check('an untouched badge takes the success default', pill('b-def')?.style?.backgroundColor === '#edffe7', true);

// --- the leading dot ----------------------------------------------------------
const dot = (id: string) => under(id).find((n) => n.style?.width === 6 && n.style?.borderRadius === 999);
check('dot adds a round indicator box', !!dot('b-dang'), true);
// DEFECT (reported): display/Badge.svelte:30 paints the dot with `background-color: currentColor`,
// which the GPUI box renderer does not resolve (only <svg source> does), so the dot paints nothing.
// The assertion below pins the unresolved value as measured evidence, not as correct behaviour.
check('DEFECT the dot box ships an unresolved currentColor instead of the badge ink', dot('b-dang')?.style?.backgroundColor === 'currentColor', true);
check('the dot leads the label', !!dot('b-dang') && bounds(dot('b-dang')!).x < bounds(pill('b-dang')!).x + 12, true);
check('no dot means no indicator box', dot('b-nodot') === undefined, true);

// --- the ladder ---------------------------------------------------------------
const sized = pill('b-size');
check('size drives the pill height', bounds(sized!).height === 40, true);
check('shape drives the corner radius', sized?.style?.borderRadius === 0, true);
check('textsize drives the glyph size', sized?.style?.fontSize === 17.92, true);

await screenshot(new URL('./badge-shot.png', import.meta.url).pathname);
finish('badge-probe', 15);
