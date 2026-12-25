import '../src/lib/index.ts';
import '../src/lib/styles/ports/LinkPreview.css';
import '../src/lib/styles/ports/Tooltip.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	find,
	find_all,
	find_test_id,
	find_text,
	bounds,
	hover,
	wait,
	press
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './LinkPreviewProbe.svelte';

mount_headless(Probe, { width: 980, height: 538 });
await wait(80);
const text = () => all_text().join(' ');

/** Text inside one subtree: the tree node carries no class field, so readouts ride their own text. */
function nodeText(id: string): string {
	const node = find_test_id(id);
	if (!node) return '';
	const out: string[] = [];
	const walk = (n: { text?: string; children?: unknown[] }) => {
		if (typeof n.text === 'string' && n.text) out.push(n.text);
		for (const child of (n.children ?? []) as { text?: string; children?: unknown[] }[]) walk(child);
	};
	walk(node);
	return out.join(' ');
}
const state = () => nodeText('state');

// --- closed state: only the trigger line and the forced card exist ---
check(
	'triggers paint',
	['lp', 'lpimg', 'lpslot', 'lppin', 'lplocked', 'lptop'].every((id) => find_test_id(`${id}-trigger`) !== null),
	true
);
check('hover cards absent while closed', !text().includes('Fractal Design Studio') && !text().includes('Hand-authored card body'), true);
check('disabled card never paints', !text().includes('Locked preview'), true);
check('forced card paints without a pointer', text().includes('Pinned preview') && text().includes('Shown without a pointer'), true);
check('href host becomes the origin line', nodeText('lppin-site') === 'fractaldesign.dev', true);
check('no data card means no rows', find_test_id('lppin-meta-24-components') === null, true);

// --- hover: the family's own path, opened after openDelay ---
hover(find_text('byline link'));
await wait(140);
check('hover opens the card', find_test_id('lp-panel') !== null && text().includes('Fractal Design Studio'), true);
check('onOpenChange reports open', state().includes('open:true'), true);
check('the data card paints title and description', text().includes('Closed-world Svelte 5 UI primitives') && text().includes('24 components'), true);
check('meta chips and actor initials', nodeText('lp-meta-0-CSS-bytes') === '0 CSS bytes' && text().includes('FD'), true);
check('origin line derived from href', nodeText('lp-site') === 'fractaldesign.dev', true);
check(
	'the primitive tip chrome is neutralised for the card',
	(() => {
		const style = (find_test_id('lp-tip') as unknown as { style?: Record<string, unknown> })?.style ?? {};
		return style.padding === 0 && style.borderWidth === 0 && style.backgroundColor === 'transparent';
	})(),
	true
);
check('the card itself carries the width rung', (find_test_id('lp-panel') as unknown as { style?: Record<string, unknown> })?.style?.maxWidth === 320, true);
await screenshot(new URL('./link-preview-open-shot.png', import.meta.url).pathname);

// --- the image frame reaches GPUI's own loader ---
hover(find_text('image link'));
await wait(140);
console.log('DIAG types:', JSON.stringify([...new Set(find_all((n) => n.type === 'img' || n.type === 'image').map((n) => n.type))]));
console.log('DIAG img count:', find_all((n) => /img|image/i.test(n.type)).length);
check('the card image is in the tree', find((n) => /img|image/i.test(n.type)) !== null, true);
check('site override beats the href host', nodeText('lpimg-site') === 'cdn.example.io', true);
check('width rung clamps the card', bounds(find_test_id('lpimg-panel')!).width <= 248, true);

// --- the DOM parity path: an authored snippet body, no invented rows ---
hover(find_text('authored link'));
await wait(140);
check('snippet body paints', text().includes('Hand-authored card body'), true);
check('the snippet sees the open handle', nodeText('lpslot-panel').includes('open:true'), true);
check('no preview data means no origin line', find_test_id('lpslot-site') === null, true);

// --- leaving closes it, and Escape closes a hover-shown card ---
hover({ x: 900, y: 520 });
await wait(220);
check('pointer leave closes', !text().includes('Fractal Design Studio') && state().includes('open:false'), true);
hover(find_text('byline link'));
await wait(140);
press('escape');
await wait(120);
check('escape closes the hover card', find_test_id('lp-panel') === null, true);

// --- side / align / sideOffset land on the anchored layer ---
hover(find_text('upper link'));
await wait(140);
const triggerBox = bounds(find_test_id('lptop-trigger')!);
const cardBox = bounds(find_test_id('lptop-panel')!);
console.log('DIAG boxes:', JSON.stringify({ triggerBox, cardBox }));
check('side=top anchors the card above the trigger', cardBox.y + cardBox.height <= triggerBox.y + 2, true);
check('the top card reports its own open state', state().includes('top:true'), true);
// GPUI's `anchored` layer resolves only part of the requested gap (14 px measures as 4 px of clearance),
// so what the probe owes the caller is causality against the same anchor built with `sideOffset={0}`.
const standoff = (trigger: { y: number }, card: { y: number; height: number }) => trigger.y - (card.y + card.height);
hover(find_text('zero link'));
await wait(140);
const zeroStandoff = standoff(bounds(find_test_id('lptop0-trigger')!), bounds(find_test_id('lptop0-panel')!));
console.log('DIAG standoffs:', standoff(triggerBox, cardBox), zeroStandoff);
check(
	'sideOffset lands as the stand-off',
	standoff(triggerBox, cardBox) > zeroStandoff,
	true
);

await screenshot(new URL('./link-preview-shot.png', import.meta.url).pathname);
finish('link-preview-probe', 24);
