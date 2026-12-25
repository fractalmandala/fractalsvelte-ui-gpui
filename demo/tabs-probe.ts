import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	focus,
	press,
	find_test_id
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TabsProbe.svelte';

mount_headless(Probe, { width: 720, height: 480 });
await wait(80);
const text = () => all_text().join(' ');
const tabNow = () => (text().match(/tab=(\S+)/) ?? [, ''])[1];

check('triggers paint', text().includes('Alpha') && text().includes('Delta'), true);
check('first enabled tab auto-selected', tabNow() === 'one', true);
check('panel follows selection', text().includes('panel for one'), true);

// Click moves the selection and the panel (the core Tabs behaviour).
await click_text('Beta');
await wait(60);
check('click selects tab two', tabNow() === 'two', true);
check('panel follows the click', text().includes('panel for two'), true);

// A disabled trigger cannot take the selection.
await click_text('Delta');
await wait(60);
check('disabled trigger inert', tabNow() === 'two', true);

// Canonical contract (api.md): arrow keys move the selection along the tab
// list (Bits Tabs roving trigger, activationMode=automatic). Measured on the
// GPUI port: focus the active trigger and press the arrows. navigation/
// Tabs.svelte carries no onkeydown handling on the trigger buttons, so these
// two checks fail on the port as shipped — that is the reported defect
// (arrows are reachable: the renderer delivers keyDown to a focused <button>,
// which is how its Enter/Space click path works), not a probe to relax.
focus(find_test_id('tab-two')!);
await wait(40);
press('right');
await wait(60);
check('ArrowRight moves selection', tabNow() === 'three', true);

// Re-anchor by click so the ArrowLeft leg is a real move, then press left.
await click_text('Gamma');
await wait(60);
check('click selects tab three', tabNow() === 'three', true);
focus(find_test_id('tab-three')!);
await wait(40);
press('left');
await wait(60);
check('ArrowLeft moves selection back', tabNow() === 'two', true);

await screenshot(new URL('./tabs-shot.png', import.meta.url).pathname);
finish('tabs-probe', 9);
