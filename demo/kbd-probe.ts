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
import Probe from './KbdProbe.svelte';

mount_headless(Probe, { width: 720, height: 400 });
await wait(150);

type Node = ReturnType<typeof tree> & { children?: any[]; events?: string[]; customProps?: Record<string, unknown> };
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
const cap = (id: string): Node | undefined => (find_test_id(id) as Node | null)?.children?.[0];
const button = (id: string) => under(id).find((n) => cp(n).role === 'button');
const glyphSource = (id: string) => String((under(id).find((n) => n.type === 'svg')?.customProps as any)?.source ?? '');

// --- the static keycap ---------------------------------------------------------
const c = cap('k-cap');
check('the keycap paints a measurable box', !!c && bounds(c).width > 10 && bounds(c).height === 16, true);
check('the keycap is inert', under('k-cap').every((n) => !(n.events ?? []).includes('click')), true);
check('children render as the key legend', all_text().includes('⌘'), true);
check('a keycap with children draws no glyph', !under('k-cap').some((n) => n.type === 'svg'), true);

// --- the interactive form ------------------------------------------------------
const b = button('k-btn');
check('the default key renders as a real button', !!b, true);
check('the button is a tab stop', b && cp(b).tabIndex === 0, true);
check('the label names the button', b && cp(b)['aria-label'] === 'Save', true);
check('the button answers pointer and keyboard', (b?.events ?? []).includes('click') && (b?.events ?? []).includes('keyDown'), true);
check('a disabled key drops out of the tab order', !!button('k-off') && cp(button('k-off')!).tabIndex === undefined, true);

// --- the glyph -----------------------------------------------------------------
check('without children the keyboard glyph draws', under('k-btn').some((n) => n.type === 'svg'), true);
check('the glyph prop swaps the drawing', glyphSource('k-glyph') !== '' && glyphSource('k-glyph') !== glyphSource('k-btn'), true);

// --- the ladder ------------------------------------------------------------------
const sized = cap('k-size');
check('size drives the keycap height', bounds(sized!).height === 40, true);
check('shape drives the corner radius', sized?.style?.borderRadius === 999, true);
check('textsize drives the legend size', sized?.style?.fontSize === 17.92, true);
check('the keycap rides the mono family', String(sized?.style?.fontFamily).includes('monospace'), true);

await screenshot(new URL('./kbd-shot.png', import.meta.url).pathname);
finish('kbd-probe', 15);
