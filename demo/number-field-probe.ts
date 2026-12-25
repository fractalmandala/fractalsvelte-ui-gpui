import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_test_id,
	find,
	find_all,
	click_test_id,
	focus,
	type,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './NumberFieldProbe.svelte';

mount_headless(Probe, { width: 640, height: 420 });
await wait(80);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];

// The canonical NumberField component (num-probe's page is a different mount; this proves
// the DOM api.md contract of the same component: step / min / max / commit-through-onchange).
check('the field mounts its two steppers', find_test_id('num-inc') !== null && find_test_id('num-dec') !== null, true);
check('labels paint', text().includes('Quantity') && text().includes('Frozen'), true);
check('a real input node backs the field', find_all((n) => n.type === 'input').length >= 1, true);

// Stepping honours `step` (3, not 1) and reports through onchange.
await click_test_id('num-inc');
await wait(40);
check('inc steps by step=3', val('count') === '8' && val('last') === '8', true);

// Clamps at max, and the + stepper goes inert there.
await click_test_id('num-inc');
await click_test_id('num-inc');
await wait(40);
check('stepping clamps at max=12', val('count') === '12', true);
await click_test_id('num-inc');
await wait(40);
check('the + stepper is inert at max', val('count') === '12' && val('last') === '12', true);

// Floors at min.
for (let i = 0; i < 6; i++) await click_test_id('num-dec');
await wait(40);
check('stepping floors at min=0', val('count') === '0' && val('last') === '0', true);

// Typing commits the parsed number through onchange.
const input = find((n) => n.type === 'input')!;
focus(input);
await wait(30);
type('7');
press('enter');
await wait(60);
check('a typed value commits through onchange', val('count') === '7' && val('last') === '7', true);

// DOM NumberField anchors its step grid on `min` (0,3,6,9,12 → next after 7 is 9).
// This port steps off the current value (7+3=10) — measured here, reported as a divergence.
await click_test_id('num-inc');
await wait(40);
check('steps off the value, not min-anchored grid (divergence)', val('count') === '10', true);

// DOM NumberField steps on ArrowUp/ArrowDown; this input carries no key handler.
const before = val('count');
press('up');
await wait(40);
check('arrow keys do not step (gap vs DOM contract)', val('count') === before, true);

// readonly blocks stepping.
await click_test_id('num-dec', { last: true });
await wait(40);
check('readonly blocks stepping', val('ro') === '9', true);

// readonly blocks typing too: the input node carries readOnly (NumberField.svelte:123) so the
// native text edit is refused. Measured earlier in this lane as a defect (a caret insert of '4'
// into "9" committed "94", because the renderer gated only clicks on disabled role=buttons at
// renderer.ts:1016 and `commit()` had no readonly guard); it is now refused, pinned here so a
// regression to the DOM contract ("blocks stepping and typing") shows up as a red check.
const in2 = find_all((n) => n.type === 'input')[1];
focus(in2);
await wait(30);
type('4');
press('enter');
await wait(60);
check('readonly blocks typed commits', val('ro') === '9', true);

screenshot(new URL('./number-field-shot.png', import.meta.url).pathname);
finish('number-field-probe', 12);
