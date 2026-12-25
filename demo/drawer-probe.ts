import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	bounds,
	click,
	click_at,
	click_text,
	click_test_id,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './DrawerProbe.svelte';

const W = 600;
const H = 460;
mount_headless(Probe, { width: W, height: H });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const num = (k: string) => Number(val(k));
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const flat = (n: any, out: any[] = []): any[] => {
	out.push(n);
	for (const c of n.children ?? []) flat(c, out);
	return out;
};
const sidePanel = () => find((n) => n.style?.width === 384);
const sheetPanel = () =>
	find((n) => n.style?.backgroundColor === '#ffffff' && JSON.stringify(n).includes('Sheet body'));
const xOf = (root: any) =>
	(flat(root) as any[])
		.filter((n) => n.type === 'div')
		.reverse()
		.find((n) => JSON.stringify(n).includes('svg') && !JSON.stringify(n).includes('"text"'));

check('closed at rest: no drawer paints', !text().includes('Drawer log') && !text().includes('Left rail'), true);

await click_text('Open drawer');
await wait(80);
check('trigger opens the drawer with header and body', val('open') === 'true' && text().includes('Drawer log') && text().includes('Row one of the drawer.'), true);
const sp = sidePanel();
const sb = sp ? bounds(sp) : null;
console.log('side panel bounds:', JSON.stringify(sb));
check('the side panel is 384px wide (24em)', sb !== null && Math.abs(sb.width - 384) <= 2, true);
check('the right drawer spans the window height and hugs the right edge', sb !== null && sb.height >= H - 4 && Math.abs(sb.x + sb.width - W) <= 2, true);

// Escape closes through the modal shell and reports onclose.
press('escape');
await wait(80);
check('Escape closes and fires onclose', val('open') === 'false' && num('closes') === 1, true);

// The header X closes and reports onclose like the shell's other channels.
await click_text('Open drawer');
await wait(80);
const x = xOf(sidePanel());
console.log('drawer X found:', Boolean(x));
if (x) await click(x);
await wait(80);
check('the X button closes the drawer and fires onclose', val('open') === 'false' && num('closes') === 2, true);

// Backdrop closes.
await click_text('Open drawer');
await wait(80);
await click_at(6, 6);
await wait(80);
check('backdrop click closes the drawer', val('open') === 'false' && num('closes') === 3, true);

// Footer action (host-written bind) closes without re-firing the gesture callback.
await click_text('Open drawer');
await wait(80);
await click_text('Archive');
await wait(80);
check('footer button closes; a host close leaves onclose alone', val('open') === 'false' && num('closes') === 3, true);

// Bottom placement: a full-width sheet hugging the bottom edge.
await click_text('Open sheet');
await wait(80);
check('bottom drawer opens with its content', val('bot') === 'true' && text().includes('Sheet body.'), true);
const shp = sheetPanel();
const shb = shp ? bounds(shp) : null;
console.log('sheet bounds:', JSON.stringify(shb));
check(
	'the bottom sheet spans the window width and hugs the bottom edge',
	shb !== null && shb.width >= W - 4 && Math.abs(shb.y + shb.height - H) <= 2,
	true
);
press('escape');
await wait(80);
check('Escape closes the sheet and fires its onclose', val('bot') === 'false' && num('botCloses') === 1, true);

// Left placement, opened and closed by the host, with the X suppressed.
await click_test_id('drw-toggle-left');
await wait(80);
check('setting open from outside reveals the left drawer', val('left') === 'true' && text().includes('Rail content.'), true);
const lp = sidePanel();
const lb = lp ? bounds(lp) : null;
console.log('left panel bounds:', JSON.stringify(lb));
check('the left drawer hugs the left edge at 384px', lb !== null && lb.x <= 2 && Math.abs(lb.width - 384) <= 2, true);
check(
	'showCloseButton={false} drops the header X',
	lp !== null && !flat(lp).some((n) => cp(n)['aria-label'] === 'Close drawer'),
	true
);
press('escape');
await wait(80);
check('Escape closes the left drawer and fires onclose', val('left') === 'false' && num('leftCloses') === 1, true);
// Re-open purely from the host; from then on the scrim covers the page button, so the drawer
// shuts through its own backdrop channel.
await click_test_id('drw-toggle-left');
await wait(80);
check('the host can toggle it open again', val('left') === 'true', true);
// The left panel covers the window's left edge, so the backdrop press lands clear of it on the right.
await click_at(W - 6, H - 6);
await wait(80);
check('the backdrop closes it and counts as a gesture close', val('left') === 'false' && num('leftCloses') === 2, true);

await screenshot(new URL('./drawer-shot.png', import.meta.url).pathname);
finish('drawer-probe', 17);
