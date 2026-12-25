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
import Probe from './AvatarProbe.svelte';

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
const frame = (id: string): Node | undefined => under(id).find((n) => cp(n).role === 'img');
const dot = (id: string) => under(id).find((n) => n.style?.position === 'absolute');
const glyphNode = (id: string): Node | undefined => (frame(id)?.children ?? []).find((n) => n.type === 'text');
/** GPUI nests a text element one level above the string it paints. */
const glyph = (id: string): string | undefined => {
	const n = glyphNode(id);
	if (!n) return undefined;
	return n.text ?? (n.children ?? []).map((c) => c.text).filter(Boolean)[0];
};

// --- the frame ---------------------------------------------------------------
const init = frame('av-init');
const fbox = init ? bounds(init) : null;
check('the avatar paints a square frame', !!fbox && fbox.width === 32 && fbox.height === 32, true);
check('the default frame is a circle', init?.style?.borderRadius === 999, true);

// --- the fallback glyph ------------------------------------------------------
check('initials paint, uppercased and clipped to two letters', glyph('av-init') === 'AD', true);
check('with no initials the alt initial is the fallback glyph', glyph('av-alt') === 'G', true);
check('the fallback glyph is centred in the frame', !!glyphNode('av-alt') && Math.abs(bounds(glyphNode('av-alt')!).x - (fbox!.x + 6)) < 12, true);

// --- the caller-supplied fallback snippet -------------------------------------
check('a fallback snippet replaces the frame entirely', frame('av-fb') === undefined && all_text().includes('FB'), true);

// --- an image wins over the initials ------------------------------------------
check('a src renders an image node', under('av-img').some((n) => n.type === 'img'), true);
check('the image suppresses the initials glyph', glyph('av-img') === undefined, true);

// --- the status dot -----------------------------------------------------------
const on = dot('av-dot');
check('status adds a dot pinned inside the frame', !!on && on.style?.borderRadius === 999, true);
check('online paints the success ink', on?.style?.backgroundColor === '#45a903', true);
check('busy paints the danger ink', dot('av-busy')?.style?.backgroundColor === '#ef0028', true);
check('the dot sits in the bottom corner, inside the frame', !!on && bounds(on).x > bounds(init!).x + 10 && bounds(on).y > bounds(init!).y + 10, true);
check('no status means no dot box', dot('av-init') === undefined, true);

// --- surface, shape, size and text ladder --------------------------------------
check('surface repaints the frame', frame('av-surf')?.style?.backgroundColor === '#f6f0ee', true);
check('an unsurfaced frame takes the hover wash', init?.style?.backgroundColor === 'rgba(0, 0, 0, 0.045)', true);
check('square shape drops the radius', frame('av-busy')?.style?.borderRadius === 0, true);
check('the size rung sets the edge', bounds(frame('av-surf')!).height === 40, true);
check('textsize sizes the initials the frame paints them in', frame('av-surf')?.style?.fontSize === 17.92 && init?.style?.fontSize === 12.8, true);

await screenshot(new URL('./avatar-shot.png', import.meta.url).pathname);
finish('avatar-probe', 18);
