import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	painted,
	wait,
	click_test_id,
	find_test_id,
	bounds,
	press,
	type
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './DateRangeFieldProbe.svelte';

mount_headless(Probe, { width: 720, height: 520 });
await wait(80);
const text = () => all_text().join(' ');

check(
	'both halves mount',
	find_test_id('dr1-start-month') !== null &&
		find_test_id('dr1-start-year') !== null &&
		find_test_id('dr1-end-month') !== null &&
		find_test_id('dr1-end-year') !== null,
	true
);
check('placeholder digits paint', painted().includes('03') && painted().includes('2025'), true);
check('label and separator paint', text().includes('Stay') && text().includes('–'), true);

// Type the whole start date without re-clicking: the DateField advance chain
// carries month → day → year inside the start half.
await click_test_id('dr1-start-month');
await wait(40);
type('1 2');
await wait(60);
type('2 6');
await wait(60);
type('2 0 3 1');
await wait(80);
console.log('after start:', all_text());
check('start types through the chain', text().includes('r1=2031-12-26 → —'), true);
check('start commit fires onchange + start hook', text().includes('n=1 sc=1 ec=0'), true);

// The end half is a second field; typing completes the range.
await click_test_id('dr1-end-month');
await wait(40);
type('0 5');
await wait(60);
type('0 7');
await wait(60);
type('2 0 3 2');
await wait(80);
console.log('after end:', all_text());
check('end types through the chain', text().includes('2031-12-26 → 2032-5-7'), true);
check('range commit fires value + end hooks', text().includes('n=2 sc=1 ec=1'), true);

// A controlled write from the caller paints both halves.
await click_test_id('set-r1');
await wait(80);
check(
	'external value write paints both halves',
	text().includes('r1=1999-6-15 → 1999-6-20') && painted().includes('1999'),
	true
);

// Inverted range: the DOM edition never auto-fixes it — Bits rejects it only
// through the caller's validate, which marks the field invalid (reason custom).
await click_test_id('dr2-start-month');
await wait(40);
type('1 2');
await wait(60);
type('2 5');
await wait(60);
type('2 0 3 0');
await wait(80);
await click_test_id('dr2-end-month');
await wait(40);
type('0 1');
await wait(60);
type('0 5');
await wait(60);
type('2 0 2 9');
await wait(80);
console.log('after inverted:', all_text());
check('inverted range is rejected via validate', text().includes('r2=2030-12-25 → 2029-1-5') && text().includes('inv=custom'), true);

// Fixing the end clears the rejection (the inversion check re-runs per commit).
// Up-spin rather than retyping: the DOM's leftover-digit roll is already
// degraded in the DateField halves, and the spin path is the proven keystroke.
await click_test_id('dr2-end-year');
await wait(40);
press('up');
await wait(60);
press('up');
await wait(80);
check('corrected range clears the rejection', text().includes('r2=2030-12-25 → 2031-1-5') && text().includes('inv=none'), true);

// minValue bound: 2025-05-01 is before the 2026 floor.
await click_test_id('dr5-start-month');
await wait(40);
type('0 5');
await wait(60);
type('0 1');
await wait(60);
type('2 0 2 5');
await wait(80);
check('start below minValue flags min', text().includes('inv=min'), true);

// maxValue bound: push the end past the 2026 ceiling.
await click_test_id('dr5-end-month');
await wait(40);
type('1 2');
await wait(60);
type('1 5');
await wait(60);
type('2 0 2 7');
await wait(80);
console.log('after bounds:', all_text());
check('end beyond maxValue flags max', text().includes('inv=max'), true);

// disabled: nothing is reported.
await click_test_id('dr3-start-month');
await wait(40);
type('9');
await wait(60);
check('disabled range reports no changes', text().includes('n3=0'), true);

// readonly: the range is shown but not editable.
await click_test_id('dr4-start-month');
await wait(40);
type('1 1');
await wait(60);
check('readonly range keeps its value', text().includes('r4=2024-7-4 → 2024-7-9'), true);

// Locale segment order is honoured in both halves (the range's segment-order
// channel; the family has no separate permutation prop).
const sday = bounds(find_test_id('dr6-start-day')!);
const smon = bounds(find_test_id('dr6-start-month')!);
check('de-DE orders day before month in the start half', sday.x < smon.x, true);
const e1mon = bounds(find_test_id('dr1-start-month')!);
const e1day = bounds(find_test_id('dr1-start-day')!);
check('en orders month before day', e1mon.x < e1day.x, true);

await screenshot(new URL('./date-range-field-shot.png', import.meta.url).pathname);
finish('date-range-field-probe', 16);
