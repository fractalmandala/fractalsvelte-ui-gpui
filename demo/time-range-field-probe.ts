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
	press,
	type
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TimeRangeFieldProbe.svelte';

mount_headless(Probe, { width: 720, height: 520 });
await wait(80);
const text = () => all_text().join(' ');

check(
	'both halves mount',
	find_test_id('tr1-start-hour') !== null &&
		find_test_id('tr1-start-dayPeriod') !== null &&
		find_test_id('tr1-end-minute') !== null,
	true
);
check('placeholder digits paint', painted().includes('10') && painted().includes('30'), true);
check('label and separator paint', text().includes('Window') && text().includes('–'), true);

// Type the whole start time without re-clicking: the TimeField advance chain
// carries hour → minute inside the start half.
await click_test_id('tr1-start-hour');
await wait(40);
type('0 7');
await wait(60);
type('4 5');
await wait(80);
console.log('after start:', all_text());
check('start types through the chain', text().includes('t1=07:45 → —'), true);
check('start commit fires onchange + start hook', text().includes('n=1 sc=1 ec=0'), true);

// The end half completes the range.
await click_test_id('tr1-end-hour');
await wait(40);
type('1 1');
await wait(60);
type('1 5');
await wait(80);
console.log('after end:', all_text());
check('end types through the chain', text().includes('t1=07:45 → 11:15'), true);
check('range commit fires value + end hooks', text().includes('n=2 sc=1 ec=1'), true);

// A controlled write from the caller paints both halves.
await click_test_id('set-t1');
await wait(80);
check(
	'external value write paints both halves',
	text().includes('t1=08:00 → 12:00') && painted().includes('08'),
	true
);

// Inverted range: the DOM edition never auto-fixes it — Bits rejects it only
// through the caller's validate, which marks the field invalid (reason custom).
await click_test_id('tr2-start-hour');
await wait(40);
type('0 9');
await wait(60);
type('0 0');
await wait(80);
await click_test_id('tr2-end-hour');
await wait(40);
type('0 8');
await wait(60);
type('3 0');
await wait(80);
console.log('after inverted:', all_text());
check('inverted range is rejected via validate', text().includes('t2=09:00 → 08:30') && text().includes('inv=custom'), true);

// Fixing the end clears the rejection (the inversion check re-runs per commit).
await click_test_id('tr2-end-hour');
await wait(40);
press('up');
await wait(60);
press('up');
await wait(80);
check('corrected range clears the rejection', text().includes('t2=09:00 → 10:30') && text().includes('inv=none'), true);

// minValue bound: 06:00 is before the 09:00 floor (24-hour clock).
await click_test_id('tr5-start-hour');
await wait(40);
type('0 6');
await wait(60);
type('0 0');
await wait(80);
check('start below minValue flags min', text().includes('inv=min'), true);

// maxValue bound: push the end past the 17:00 ceiling.
await click_test_id('tr5-end-hour');
await wait(40);
type('1 8');
await wait(60);
type('0 5');
await wait(80);
console.log('after bounds:', all_text());
check('end beyond maxValue flags max', text().includes('inv=max'), true);

// disabled: nothing is reported.
await click_test_id('tr3-start-hour');
await wait(40);
type('9');
await wait(60);
check('disabled range reports no changes', text().includes('n3=0'), true);

// readonly: the range is shown but not editable.
await click_test_id('tr4-start-hour');
await wait(40);
type('0 1');
await wait(60);
check('readonly range keeps its value', text().includes('t4=23:15 → 23:45'), true);

// 24-hour clock drops the dayPeriod segment; second granularity types through.
check('24-hour halves have no dayPeriod input', find_test_id('tr6-start-dayPeriod') === null, true);
await click_test_id('tr6-start-hour');
await wait(40);
type('2 3');
await wait(60);
type('3 0');
await wait(60);
type('4 5');
await wait(80);
check('second granularity types through', text().includes('t6=23:30:45'), true);

await screenshot(new URL('./time-range-field-shot.png', import.meta.url).pathname);
finish('time-range-field-probe', 16);
