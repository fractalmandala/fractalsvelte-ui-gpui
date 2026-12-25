import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	find_test_id,
	bounds,
	click,
	click_at,
	click_text,
	click_test_id,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './DialogProbe.svelte';

// 760px wide: the `full` rung is 680px and must not clamp against the window edge.
mount_headless(Probe, { width: 760, height: 500 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const flat = (n: any, out: any[] = []) => {
	out.push(n);
	for (const c of n.children ?? []) flat(c, out);
	return out;
};
const panel = () => find((n) => n.style?.width === 576);
const panelF = () => find((n) => n.style?.width === 680);
// The X is the header's icon-only button (a div per the tree's alias reporting) with
// an svg inside and no text leaf of its own.
const xOf = () =>
	flat(panel())
		.filter((n) => n.type === 'div')
		.reverse()
		.find((n) => JSON.stringify(n).includes('svg') && !JSON.stringify(n).includes('"text"'))!;

check('closed at rest: title absent, trigger painted', !text().includes('Delete file') && text().includes('Open dialog'), true);

await click_text('Open dialog');
await wait(80);
check('trigger opens the dialog', val('open') === 'true' && text().includes('Delete file') && text().includes('This cannot be undone.'), true);
check('body and footer render', text().includes('The body of the dialog.') && text().includes('Done'), true);
const pb = panel() ? bounds(panel()!) : null;
console.log('panel bounds:', JSON.stringify(pb));
check(
	'prose size paints 576px wide, centred',
	pb !== null && Math.abs(pb.width - 576) <= 2 && Math.abs(pb.x + pb.width / 2 - 380) <= 2,
	true
);

// Escape closes and the caller's onclose fires.
press('escape');
await wait(80);
check('Escape closes and fires onclose', val('open') === 'false' && val('closes') === '1', true);

// The header X closes through the same channel: onclose fires with it.
await click_text('Open dialog');
await wait(80);
const x = xOf();
console.log('x button found:', Boolean(x));
await click(x);
await wait(80);
check('the X button closes', val('open') === 'false', true);
check('the X button fires onclose', val('closes') === '2', true);

// Backdrop (scrim) click closes and fires onclose.
await click_text('Open dialog');
await wait(80);
await click_at(6, 6);
await wait(80);
check('backdrop click closes and fires onclose', val('open') === 'false' && val('closes') === '3', true);

// Footer control closes the dialog.
await click_text('Open dialog');
await wait(80);
await click_text('Done');
await wait(80);
check('footer button closes', val('open') === 'false', true);

// size="full" + showCloseButton={false}, opened and closed by the host through bind:open.
await click_test_id('dlg-programmatic');
await wait(80);
const fp = panelF();
const fb = fp ? bounds(fp) : null;
console.log('full panel bounds:', JSON.stringify(fb));
check(
	'a programmatic open paints the full dialog at 680px',
	val('full') === 'true' && fb !== null && Math.abs(fb.width - 680) <= 2 && text().includes('Wide panel'),
	true
);
check(
	'showCloseButton={false} drops the header X',
	fp !== null && !flat(fp).some((n) => cp(n)['aria-label'] === 'Close dialog'),
	true
);
await click_at(6, 6);
await wait(80);
check('backdrop closes the full dialog and fires its onclose', val('full') === 'false' && val('fullCloses') === '1', true);
await click_test_id('dlg-programmatic');
await wait(80);
check('the host reopens it programmatically', val('full') === 'true', true);
await click_text('Close full');
await wait(80);
check('a host-driven footer close does not re-fire onclose', val('full') === 'false' && val('fullCloses') === '1', true);

// closeOnBackdrop={false} + closeOnEscape={false}: neither gesture dismisses. (Last group: the
// stubborn panel then sits open and its scrim would swallow pointer checks on anything else.)
await click_text('Open stubborn');
await wait(80);
check('stubborn dialog opens', val('stubborn') === 'true' && text().includes('Will not be dismissed.'), true);
await click_at(6, 6);
await wait(80);
check('stubborn ignores the backdrop', val('stubborn') === 'true', true);
press('escape');
await wait(80);
check('stubborn ignores Escape', val('stubborn') === 'true', true);

await screenshot(new URL('./dialog-shot.png', import.meta.url).pathname);
finish('dialog-probe', 17);
