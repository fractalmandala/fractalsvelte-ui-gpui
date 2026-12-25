import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	click_test_id
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CollapsibleProbe.svelte';

mount_headless(Probe, { width: 720, height: 520 });
await wait(80);
const text = () => all_text().join(' ');

// Collapsible exists to toggle a panel and report the state (api.md: bindable
// open + onOpenChange). The GPUI port has no onOpenChange prop at all — the
// bindable is the only report channel, a divergence to report; these checks
// ride it, which is the strongest state readout the port offers.
check('starts closed', text().includes('open=false') && !text().includes('Free over forty credits'), true);

// Trigger click opens; the panel content mounts.
await click_text('Shipping details');
await wait(60);
check('trigger opens', text().includes('open=true'), true);
check('panel content appears', text().includes('Free over forty credits'), true);

// Click again closes (toggle, not one-way expand).
await click_text('Shipping details');
await wait(60);
check('trigger closes', text().includes('open=false') && !text().includes('Free over forty credits'), true);

// The caller owns the bindable: an external flip opens it.
await click_test_id('pin');
await wait(60);
check('caller opens through the bindable', text().includes('open=true') && text().includes('Free over forty credits'), true);
await click_test_id('pin');
await wait(60);
check('caller closes through the bindable', text().includes('open=false'), true);

// disabled blocks the toggle.
await click_text('Locked details');
await wait(60);
check('disabled blocks toggling', text().includes('locked=false') && !text().includes('Should stay hidden'), true);

// The custom header snippet gets the working toggle handle.
await click_test_id('chead');
await wait(60);
check('header snippet toggle opens', text().includes('custom=true') && text().includes('custom body here'), true);
check('header snippet sees isOpen', text().includes('Collapse mine'), true);
await click_test_id('chead');
await wait(60);
check('header snippet toggle closes', text().includes('custom=false') && !text().includes('custom body here'), true);

await screenshot(new URL('./collapsible-shot.png', import.meta.url).pathname);
finish('collapsible-probe', 10);
