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
import Probe from './DateFieldProbe.svelte';

mount_headless(Probe, { width: 720, height: 520 });
await wait(80);
const text = () => all_text().join(' ');

check('segments mount', find_test_id('df1-month') !== null && find_test_id('df1-year') !== null, true);
check('placeholder digits paint', painted().includes('03') && painted().includes('2025'), true);
check('label paints', text().includes('Event'), true);

// Type the whole date without re-clicking: each completed segment must move the
// editing focus to the next segment on its own (the autofocus-remount advance).
await click_test_id('df1-month');
await wait(40);
type('1 2');
await wait(60);
check('month takes both digits', painted().includes('12'), true);
type('2 6');
await wait(60);
check('typing continues into day', painted().includes('26'), true);
type('2 0 3 1');
await wait(80);
console.log('after chain:', all_text());
check('complete value reaches the caller', text().includes('d1=2031-12-26'), true);
check('onValueChange fired once for the completed value', text().includes('n=1'), true);

// One unambiguous digit (7 > 12/10) commits the segment immediately.
await click_test_id('df1-month');
await wait(40);
type('7');
await wait(60);
check('single unambiguous digit commits month', text().includes('d1=2031-7-26'), true);

// Up/Down spin the segment under the caret.
await click_test_id('df1-day');
await wait(40);
press('up');
await wait(60);
check('up spins the day segment', text().includes('d1=2031-7-27'), true);

// GPUI hands Backspace-on-a-segment to the native field, and the component
// reads that deletion out of the change event: it clears the segment and
// steps the caret focus back, emptying the value.
await click_test_id('df1-day');
await wait(40);
press('backspace');
await wait(60);
check('backspace clears a segment', text().includes('d1=—'), true);

// A controlled write from the caller paints back into the segments.
await click_test_id('set-d1');
await wait(80);
check('external value write paints segments', text().includes('d1=1999-6-15') && painted().includes('1999'), true);

// 24-hour clock: hour then minute via the same advance chain (granularity minute).
await click_test_id('df2-hour');
await wait(40);
type('2 3');
await wait(60);
check('24-hour segment takes typed hour', painted().includes('23'), true);
type('0 5');
await wait(80);
check('typing advances into minute', text().includes('d2=2026-2-20 23:05'), true);

// readonlySegments: the year input refuses typed digits.
await click_test_id('df2-year');
await wait(40);
type('1 9');
await wait(60);
check('readonlySegments blocks the year', text().includes('d2=2026-2-20 23:05') && !painted().includes('1909'), true);

// disabled: nothing is reported.
await click_test_id('df3-month');
await wait(40);
type('9');
await wait(60);
check('disabled field reports no changes', text().includes('d3n=0'), true);

// readonly: the value is shown but not editable.
await click_test_id('df5-month');
await wait(40);
type('1 1');
await wait(60);
check('readonly field keeps its value', text().includes('d5=2024-7-4') && !painted().includes('11/07/2024'), true);

// minValue bound: 2025-05-01 is before the 2026 floor.
await click_test_id('df4-month');
await wait(40);
type('0 5');
type('0 1');
type('2 0 2 5');
await wait(80);
console.log('after bounds:', all_text());
check('out-of-range value flags the min bound', text().includes('inv=min'), true);

// Locale segment order: de-DE puts day first, en puts month first.
const day6 = bounds(find_test_id('df6-day')!);
const mon6 = bounds(find_test_id('df6-month')!);
const mon1 = bounds(find_test_id('df1-month')!);
const day1 = bounds(find_test_id('df1-day')!);
check('de-DE orders day before month', day6.x < mon6.x, true);
check('en orders month before day', mon1.x < day1.x, true);
check('de-DE paints the . literal', painted().includes('.'), true);

await screenshot(new URL('./date-field-shot.png', import.meta.url).pathname);
finish('date-field-probe', 20);
