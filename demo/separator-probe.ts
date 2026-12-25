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
import Probe from './SeparatorProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(150);

type Node = ReturnType<typeof tree> & { children?: any[]; customProps?: Record<string, unknown> };
const cp = (n: Node) => (n.customProps ?? {}) as Record<string, unknown>;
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
const rule = (id: string): Node | undefined => under(id).find((n) => cp(n).role === 'separator');

// --- the plain rule -------------------------------------------------------------
const h = rule('sep-h');
const hbox = h ? bounds(h) : null;
check('the rule paints across the container', !!hbox && hbox.width === 300 && hbox.height <= 2, true);
check('it is announced as a separator', cp(h!).role === 'separator', true);
check('the line is drawn in the border token', h?.style?.borderTopColor === '#e6e0de' || h?.style?.borderColor === '#e6e0de', true);

// --- border weight ---------------------------------------------------------------
const strong = rule('sep-strong');
const subtle = rule('sep-sub');
const strongCol = String(strong?.style?.borderTopColor ?? strong?.style?.borderColor);
const subtleCol = String(subtle?.style?.borderTopColor ?? subtle?.style?.borderColor);
check('border-strong repaints the line', strongCol === '#cac2bf', true);
check('border-subtle repaints it again', subtleCol === '#f1ebea', true);
check('border-none paints no line at all', !String(rule('sep-none')?.style?.borderTopWidth ?? 0).match(/[1-9]/), true);

// --- the labelled form ------------------------------------------------------------
const kids = (rule('sep-label')?.children ?? []) as Node[];
const segs = kids.filter((n) => n.type === 'div');
check('the label paints', all_text().includes('or'), true);
check('a rule segment sits either side of the label', segs.length === 2 && bounds(segs[0]).x < bounds(kids[1]).x && bounds(segs[1]).x > bounds(kids[1]).x, true);
check('the segments are drawn in the same line colour', String(segs[0]?.style?.borderTopColor ?? segs[0]?.style?.borderColor) === '#e6e0de', true);
check('children replace the label text', all_text().includes('then') && !all_text().includes('or then'), true);

// --- vertical ------------------------------------------------------------------------
const v = rule('sep-v');
const vbox = v ? bounds(v) : null;
check('a vertical rule stands taller than wide and draws its line on the left edge', !!vbox && vbox.height > vbox.width && v?.style?.borderLeftWidth === 1 && !v?.style?.borderTopWidth, true);
const vs = rule('sep-vstrong');
check('the vertical rule honours the border weight', String(vs?.style?.borderLeftColor ?? vs?.style?.borderColor) === '#cac2bf', true);

// DEFECT (reported): display/Separator.svelte:33 maps `border-dashed` to the plain `bt` class, so the
// dashed request renders as a solid line even though border-elevation-focus.css ships bt-dash/bl-dash.
check('DEFECT border-dashed is indistinguishable from solid', String(rule('sep-dash')?.style?.borderTopColor) === String(h?.style?.borderTopColor) && String(rule('sep-dash')?.style?.borderStyle ?? 'solid') !== 'dashed', true);

await screenshot(new URL('./separator-shot.png', import.meta.url).pathname);
finish('separator-probe', 13);
