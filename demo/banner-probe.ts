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
import Probe from './BannerProbe.svelte';

mount_headless(Probe, { width: 720, height: 460 });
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
const strip = (id: string): Node | undefined => under(id).find((n) => cp(n).role === 'status');
const glyph = (id: string) => String(cp(under(id).find((n) => n.type === 'svg') ?? ({} as Node)).source ?? '');
const buttons = (id: string) => under(id).filter((n) => cp(n).role === 'button');
const state = () => (all_text().join(' ').match(/closed=(\S+)/) ?? [, ''])[1];

// --- the strip -----------------------------------------------------------------
const info = strip('bn-info');
check('the strip paints across its container', !!info && bounds(info).width === 460 && bounds(info).height > 20, true);
check('the body text renders', all_text().includes('Notice text'), true);
check('the strip is announced as a status region', cp(info!).role === 'status', true);

// --- tone ------------------------------------------------------------------------
check('a message tint fills the strip', info?.style?.backgroundColor === '#e5efff', true);
check('the same tone borders it', info?.style?.borderColor === '#659dfb', true);
check('an untoned banner defaults to info', strip('bn-def')?.style?.backgroundColor === '#e5efff', true);
check('the tone picks a leading glyph', under('bn-info').some((n) => n.type === 'svg'), true);
check('a different tone picks a different glyph', glyph('bn-dang') !== '' && glyph('bn-dang') !== glyph('bn-info'), true);
check('the icon prop overrides the tone glyph', glyph('bn-icon') !== glyph('bn-info'), true);

// --- messageText: plain strip, coloured ink -----------------------------------------
const mt = strip('bn-mt');
check('messageText drops the tint to a plain panel', mt?.style?.backgroundColor === '#f6f0ee', true);
check('messageText still colours the glyph', under('bn-mt').some((n) => n.type === 'svg' && cp(n).source !== undefined) && String(mt?.style?.color) !== '#e6e0de', true);

// --- dismiss ------------------------------------------------------------------------
const dismiss = buttons('bn-dang').find((b) => (b.events ?? []).includes('click'));
check('dismissible adds a control', !!dismiss, true);
check('an ordinary strip adds none', buttons('bn-info').length === 0, true);
click(dismiss!);
await wait(60);
check('dismiss removes the strip', strip('bn-dang') === undefined && !all_text().includes('Boom'), true);
check('dismiss fires onclose', state() === 'danger', true);

// --- action slot ----------------------------------------------------------------------
check('the action snippet renders', all_text().includes('Undo'), true);
click(buttons('bn-act').find((b) => (b.events ?? []).includes('click'))!);
await wait(60);
check('the action stays live', state() === 'action', true);

// --- size and shape ----------------------------------------------------------------------
const sized = strip('bn-size');
check('size drives the strip padding', sized?.style?.paddingTop === 12 && sized?.style?.paddingRight === 24 && info?.style?.paddingTop === 8, true);
check('a rect strip closes only its bottom edge', info?.style?.borderBottomWidth === 1 && !info?.style?.borderWidth, true);
check('a shaped strip borders all round', sized?.style?.borderWidth === 1 && !sized?.style?.borderBottomWidth, true);

await screenshot(new URL('./banner-shot.png', import.meta.url).pathname);
finish('banner-probe', 20);
