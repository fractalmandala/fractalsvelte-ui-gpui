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
import Probe from './StampProbe.svelte';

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
/** Inline: the wrapper holds the tile. Pinned: the wrapper holds the positioned host, which holds it. */
const tile = (id: string): Node | undefined => (find_test_id(id) as Node | null)?.children?.[0]?.children?.[0]?.style?.position === 'absolute'
	? (find_test_id(id) as Node).children![0].children![0]
	: (find_test_id(id) as Node | null)?.children?.[0];
const ink = (id: string) => (tile(id)?.children ?? [])[0];

// --- the tile ------------------------------------------------------------------
const def = tile('st-def');
const dbox = def ? bounds(def) : null;
check('the stamp paints a square tile at the default rung', !!dbox && dbox.width === 32 && dbox.height === 32, true);
check('the children render inside the tile', all_text().includes('7'), true);
check('the default variant is a solid primary fill', def?.style?.backgroundColor === '#1b1412', true);
check('primary takes inverse ink', ink('st-def')?.style?.color === '#fcfcfc', true);

// --- message variants tint rather than fill --------------------------------------
const succ = tile('st-succ');
check('a message variant tints the tile', succ?.style?.backgroundColor === '#edffe7', true);
check('a message variant inks the glyph in the message colour', ink('st-succ')?.style?.color === '#45a903', true);
const themed = tile('st-themed');
check('a themed stamp fills the theme colour', themed?.style?.backgroundColor === '#d84a00', true);
check('a themed stamp takes white ink', ink('st-themed')?.style?.color === '#ffffff', true);

// --- the ladder ----------------------------------------------------------------
const sized = tile('st-size');
check('size drives the edge', bounds(sized!).width === 40 && bounds(sized!).height === 40, true);
check('shape drives the corner radius, curved by default', sized?.style?.borderRadius === 0 && def?.style?.borderRadius === 12, true);
check('textsize drives the glyph', sized?.style?.fontSize === 17.92, true);

// --- slots ----------------------------------------------------------------------
check('the icon snippet replaces the children', all_text().includes('HASH') && !all_text().includes('ignored'), true);

// --- pinned form ------------------------------------------------------------------
const pinned = tile('st-pin');
const host = (find_test_id('st-pin') as Node).children![0];
const pbox = pinned ? bounds(pinned) : null;
check('a pinned stamp is taken out of flow inside a positioned host', pinned?.style?.position === 'absolute' && bounds(host).width === 200, true);
check('top-end pins it 8px in from the top-right corner', !!pbox && Math.abs(pbox.x + pbox.width - (bounds(host).x + bounds(host).width - 8)) < 1 && Math.abs(pbox.y - (bounds(host).y + 8)) < 1, true);
check('an inline stamp paints no positioned host', tile('st-def')?.style?.position !== 'absolute' && !under('st-def').some((n) => n.style?.position === 'absolute'), true);

await screenshot(new URL('./stamp-shot.png', import.meta.url).pathname);
finish('stamp-probe', 15);
