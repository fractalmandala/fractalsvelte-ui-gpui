import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	bounds,
	click_at,
	click_text,
	click_test_id,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './AlertDialogProbe.svelte';

mount_headless(Probe, { width: 600, height: 480 });
await wait(80);

const text = () => all_text().join(' ');
const num = (k: string) => Number((text().match(new RegExp(`${k}=(\\d+)`)) ?? [, '0'])[1]);
const flag = (k: string) => val(k) === 'true';
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const panel = () => find((n) => n.style?.width === 448);

check('closed at rest', !text().includes('Confirm') && !text().includes('Delete account'), true);

await click_text('Ask me');
await wait(80);
check(
	'trigger opens: title, description and both actions paint',
	flag('open') && text().includes('Delete account') && text().includes('Everything goes.') && text().includes('Confirm') && text().includes('Cancel'),
	true
);
const pb = panel() ? bounds(panel()!) : null;
console.log('alert panel bounds:', JSON.stringify(pb));
check('alert panel paints at 448px', pb !== null && Math.abs(pb.width - 448) <= 2, true);

// The default warning icon paints inside the panel.
check('warning icon paints', panel() !== null && JSON.stringify(panel()).includes('svg'), true);

// Cancel closes and reports.
await click_text('Cancel');
await wait(80);
check('cancel closes and fires oncancel', !flag('open') && num('cancelled') === 1 && num('confirmed') === 0, true);

// Confirm closes and reports.
await click_text('Ask me');
await wait(80);
await click_text('Confirm');
await wait(80);
check('confirm closes and fires onconfirm', !flag('open') && num('confirmed') === 1, true);

// Escape maps to Cancel on an alert dialog.
await click_text('Ask me');
await wait(80);
press('escape');
await wait(80);
check('Escape cancels', !flag('open') && num('cancelled') === 2, true);

// An alert dialog only closes through its buttons: the scrim is not a dismissal.
await click_text('Ask me');
await wait(80);
await click_at(6, 6);
await wait(80);
check('backdrop click does not dismiss an alert dialog', flag('open'), true);

// loading: the actions are inert and the panel stays.
await click_text('Cancel');
await wait(80);

// The host drives bind:open on the third instance; its Confirm closes through onconfirm.
await click_test_id('ad-toggle-prog');
await wait(80);
const pp = panel();
const ppb = pp ? bounds(pp) : null;
console.log('programmatic panel bounds:', JSON.stringify(ppb));
check(
	'bind:open from the host paints the panel, centred at 448px',
	val('prog') === 'true' && ppb !== null && Math.abs(ppb.width - 448) <= 2 && Math.abs(ppb.x + ppb.width / 2 - 300) <= 2 && text().includes('Host-driven panel.'),
	true
);
check(
	'its confirmText override rides alongside the default Cancel',
	text().includes('Go') && text().includes('Cancel'),
	true
);
await click_text('Go');
await wait(80);
check('Confirm closes the host-opened panel and fires onconfirm', !flag('prog') && num('confirmed') === 8, true);
await click_test_id('ad-toggle-prog');
await wait(80);
press('escape');
await wait(80);
check('Escape maps to Cancel on the host-opened panel too', !flag('prog'), true);

await click_text('Ask loaded');
await wait(80);
check('loading instance opens with custom action labels', flag('openL') && text().includes('Yes do it') && text().includes('Nope'), true);
await click_text('Yes do it');
await wait(80);
check('loading blocks confirm', flag('openL') && num('confirmed') === 8, true);
press('escape');
await wait(80);
check('loading blocks Escape', flag('openL'), true);

await screenshot(new URL('./alert-dialog-shot.png', import.meta.url).pathname);
finish('alert-dialog-probe', 15);
