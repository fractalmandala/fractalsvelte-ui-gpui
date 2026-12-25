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
import Probe from './StatusProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(150);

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
const pill = (id: string): Node | undefined => (find_test_id(id) as Node | null)?.children?.[0];
const dot = (id: string) => under(id).find((n) => n.type === 'svg');
const labelNode = (id: string) => under(id).filter((n) => n.type === 'text' && n.style?.color)[0];

// --- the pill and its label ---------------------------------------------------
const succ = pill('s-succ');
check('the pill paints a measurable box', !!succ && bounds(succ!).width > 30 && bounds(succ!).height === 16, true);
check('the label paints', all_text().includes('Online'), true);

// --- the tint follows the variant ---------------------------------------------
check('a tinted pill fills the message wash', succ?.style?.backgroundColor === '#edffe7', true);
check('a tinted pill borders the message tone', succ?.style?.borderColor === '#92db78', true);
check('a tinted pill inks the label in the message colour', labelNode('s-succ')?.style?.color === '#45a903', true);
const dang = pill('s-dang');
check('danger repaints the wash', dang?.style?.backgroundColor === '#ffe9e6', true);
check('danger repaints the label ink', labelNode('s-dang')?.style?.color === '#ef0028', true);
check('an untouched pill takes the success default', pill('s-def')?.style?.backgroundColor === '#edffe7', true);

// --- lite mode ----------------------------------------------------------------
const lite = pill('s-lite');
check('lite drops the tint to a plain box', lite?.style?.backgroundColor === 'transparent', true);
check('lite borders in the neutral line', lite?.style?.borderColor === '#e6e0de', true);
check('lite inks the label neutrally', labelNode('s-lite')?.style?.color === '#16100e', true);

// --- solid variants ------------------------------------------------------------
const themed = pill('s-themed');
check('a themed pill fills the theme colour', themed?.style?.backgroundColor === '#d84a00', true);
check('a themed pill flips the label to inverse ink', labelNode('s-themed')?.style?.color === '#fcfcfc', true);

// --- the indicator dot ----------------------------------------------------------
check('the pill always carries an indicator dot', !!dot('s-succ'), true);
check('the dot is painted in the message ink', dot('s-succ')?.style?.color === '#45a903', true);
check('the dot leads the label', !!dot('s-succ') && bounds(dot('s-succ')!).x < bounds(labelNode('s-succ')!).x, true);
check('the dot box scales with the size rung', dot('s-size')?.style?.width === 16 && dot('s-succ')?.style?.width === 12, true);
check('an animated pill keeps a live dot', !!dot('s-dang') && dot('s-dang')?.style?.color === '#ef0028', true);

// --- the ladder -----------------------------------------------------------------
const sized = pill('s-size');
check('size drives the pill height', bounds(sized!).height === 40, true);
check('shape drives the corner radius', sized?.style?.borderRadius === 0, true);
check('textsize drives the glyph size', sized?.style?.fontSize === 17.92, true);

// --- children beat the label prop -------------------------------------------------
check('children replace the label text', all_text().includes('Custom') && all_text().includes('Wins') && !all_text().includes('Fallback'), true);

await screenshot(new URL('./status-shot.png', import.meta.url).pathname);
finish('status-probe', 22);
