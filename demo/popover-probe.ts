import '../src/lib/index.ts';
import '../src/lib/styles/ports/Popover.css';
import '../src/lib/styles/ports/Tooltip.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	click_at,
	hover,
	find_text,
	press
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './PopoverProbe.svelte';

mount_headless(Probe, { width: 900, height: 620 });
await wait(60);
const text = () => all_text().join(' ');

// closed state: triggers paint, uncontrolled panels do not exist in the tree
check('trigger labels', text().includes('Open panel') && text().includes('Side panel') && text().includes('Hover panel'), true);
check('press panel closed', !text().includes('Panel body text'), true);
check('right-side panel closed', !text().includes('Right edge body'), true);
check('hover panel closed', !text().includes('Hover body text'), true);
check('forced panel painted', text().includes('Pinned body text'), true);

// the force channel: the caller's own state flip closes it (DOM bindable open)
await click_text('Toggle pin');
await wait(60);
check('unpinned panel closes', !text().includes('Pinned body text'), true);

// the press path opens, and onOpenChange rides the state change
await click_text('Open panel');
await wait(60);
check('press panel opens', text().includes('Panel body text'), true);
check('open reported', text().includes('state open:true'), true);
await screenshot(new URL('./popover-open-shot.png', import.meta.url).pathname);

// a press inside the anchored layer reaches the content snippet's own close handle
await click_text('Dismiss panel');
await wait(60);
check('content close handle closes', !text().includes('Panel body text'), true);
check('close reported', text().includes('state open:false'), true);

// Escape, straight from the primitive
await click_text('Open panel');
await wait(60);
press('escape');
await wait(60);
check('escape closes', !text().includes('Panel body text'), true);

// outside press, also from the primitive; plus the built-in Popover.Close and the side/align rungs
await click_text('Side panel');
await wait(60);
check('showClose panel opens', text().includes('Right edge body') && text().includes('Done here'), true);
click_at(760, 560);
await wait(60);
check('outside press closes', !text().includes('Right edge body'), true);

// the hover path (DOM Popover.Trigger.openOnHover)
hover(find_text('Hover panel'));
await wait(160);
check('hover opens', text().includes('Hover body text'), true);
hover({ x: 760, y: 560 });
await wait(160);
check('pointer leave closes', !text().includes('Hover body text'), true);

await screenshot(new URL('./popover-shot.png', import.meta.url).pathname);
finish('popover-probe', 15);
