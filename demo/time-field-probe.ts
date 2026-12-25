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
import Probe from './TimeFieldProbe.svelte';

mount_headless(Probe, { width: 720, height: 520 });
await wait(80);
const text = () => all_text().join(' ');

check('segments mount', find_test_id('tf1-hour') !== null && find_test_id('tf1-dayPeriod') !== null, true);
check('placeholder digits paint', painted().includes('10') && painted().includes('30'), true);
check('label paints', text().includes('Start'), true);

// Type hour then minute without re-clicking: the completed segment moves the
// editing focus on its own (the autofocus-remount advance).
await click_test_id('tf1-hour');
await wait(40);
type('0 7');
await wait(60);
type('4 5');
await wait(80);
console.log('after typing:', all_text());
check('typing advances into minute', text().includes('tf=07:45'), true);

// The dayPeriod segment takes a typed letter.
await click_test_id('tf1-dayPeriod');
await wait(40);
type('p');
await wait(80);
check('typed p flips to PM', text().includes('tf=19:45'), true);

// Up/Down spin the segment; on the dayPeriod either arrow flips it.
press('up');
await wait(80);
check('dayPeriod spin flips back to AM', text().includes('tf=07:45'), true);

await click_test_id('tf1-minute');
await wait(40);
press('down');
await wait(80);
check('down spins the minute segment', text().includes('tf=07:44'), true);

// Backspace arrives as a native deletion; the component reads it from the
// change text, clears the segment and steps back.
press('backspace');
await wait(80);
check('backspace clears a segment', text().includes('tf=—'), true);

// A controlled write from the caller paints back into the segments.
await click_test_id('set-tf');
await wait(80);
check('external value write paints segments', text().includes('tf=08:45') && painted().includes('08'), true);

// de-DE: 24-hour clock (no dayPeriod segment) down to seconds.
check('24-hour clock has no dayPeriod input', find_test_id('tf2-dayPeriod') === null, true);
await click_test_id('tf2-hour');
await wait(40);
type('1 8');
type('0 5');
type('3 0');
await wait(80);
console.log('after tf2:', all_text());
check('second granularity types through', text().includes('tf2=18:05:30'), true);

// minValue bound: 06:00 is before the 09:00 floor. The placeholder seeds the
// current clock time, so pin the dayPeriod to AM first or 06 lands as 18:00.
await click_test_id('tf4-dayPeriod');
await wait(40);
type('a');
await wait(60);
await click_test_id('tf4-hour');
await wait(40);
type('0 6');
type('0 0');
await wait(80);
check('out-of-range value flags the min bound', text().includes('inv=min'), true);

// disabled reports nothing.
await click_test_id('tf3-hour');
await wait(40);
type('9');
await wait(60);
check('disabled field reports no changes', text().includes('tf3n=0'), true);

// readonly keeps its value.
await click_test_id('tf5-hour');
await wait(40);
type('0 1');
await wait(60);
check('readonly field keeps its value', text().includes('tf5=23:15') && !painted().includes('01:15'), true);

// granularity hour: no minute segment, hour alone completes the value.
check('granularity hour drops the minute input', find_test_id('tf6-minute') === null, true);
await click_test_id('tf6-hour');
await wait(40);
type('2 0');
await wait(80);
check('hour-only value completes', text().includes('tf6=20h'), true);

await screenshot(new URL('./time-field-shot.png', import.meta.url).pathname);
finish('time-field-probe', 16);
