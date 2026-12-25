import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	bounds,
	all_text,
	click,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TagProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(120);

type Node = ReturnType<typeof tree> & { children?: any[]; events?: string[] };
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
/** Tag renders one chip div; the wrapper testid is the element around it. */
const chip = (id: string): Node | undefined => (find_test_id(id) as Node | null)?.children?.[0];
const clickables = (id: string) => under(id).filter((n) => (n.events ?? []).includes('click'));
const state = () => (all_text().join(' ').match(/removed=(\S+)/) ?? [, ''])[1];
const count = () => (all_text().join(' ').match(/count=(\S+)/) ?? [, ''])[1];

// --- the chip and its label ---------------------------------------------------
check('the chip paints', !!chip('t-fill') && bounds(chip('t-fill')!).width > 20, true);
check('the children render as the chip label', all_text().includes('Alpha'), true);

// --- a filled chip paints the variant as its surface --------------------------
check('a filled chip paints the variant as a background', chip('t-fill')?.style?.backgroundColor === '#45a903', true);
check('a filled chip takes white ink over the fill', chip('t-fill')?.style?.color === '#ffffff', true);

// --- textOnly moves the colour to the ink and clears the fill ------------------
const ink = chip('t-ink');
check('a textOnly chip paints no fill', ink?.style?.backgroundColor === undefined || ink?.style?.backgroundColor === 'transparent', true);
check('a textOnly chip paints the variant as ink', ink?.style?.color === '#45a903', true);
check('a textOnly chip still paints its label', all_text().includes('Beta'), true);

// --- the size, shape and text ladder ------------------------------------------
const sized = chip('t-size');
check('size drives the chip height', bounds(sized!).height === 40, true);
check('shape drives the corner radius', sized?.style?.borderRadius === 999, true);
check('textsize drives the glyph size', sized?.style?.fontSize === 17.92 && chip('t-plain')?.style?.fontSize === 12.8, true);
check('an untouched chip takes the default rung, shape and theme fill', chip('t-plain')?.style?.height === 16 && chip('t-plain')?.style?.borderRadius === 3 && chip('t-plain')?.style?.backgroundColor === '#d84a00', true);

// --- an icon chip keeps a leading glyph and its label --------------------------
check('the icon chip renders a glyph node', under('t-icon').some((n) => n.type === 'svg'), true);
check('the icon chip still paints its label', all_text().includes('Zeta'), true);

// --- removable ------------------------------------------------------------------
check('a plain chip carries no controls', clickables('t-plain').length === 0, true);
const rmBtn = clickables('t-rm')[0];
check('a removable chip adds a clickable control', !!rmBtn, true);
click(rmBtn!);
await wait(60);
check('remove fires onremove', state() === 'Gamma', true);
check('remove fires exactly once', count() === '1', true);

await screenshot(new URL('./tag-shot.png', import.meta.url).pathname);
finish('tag-probe', 17);
