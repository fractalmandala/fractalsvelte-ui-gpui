import '../src/lib/index.ts';
// The popover calendar rides the Calendar port's shared day-cell tokens and the
// RangeCalendar port's in-range wash; the panel recipe needs ports/Popover.css
// (fsui-popover-panel) and ports/Tooltip.css (width rungs).
import '../src/lib/styles/ports/Calendar.css';
import '../src/lib/styles/ports/RangeCalendar.css';
import '../src/lib/styles/ports/Popover.css';
import '../src/lib/styles/ports/Tooltip.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	painted,
	wait,
	find_test_id,
	click_test_id,
	press,
	type
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './DateRangePickerProbe.svelte';

mount_headless(Probe, { width: 1100, height: 620 });
await wait(80);
const text = () => all_text().join(' ');

check(
	'trigger and both field frames paint',
	find_test_id('dr1-trigger') !== null &&
		find_test_id('dr1-start-field') !== null &&
		find_test_id('dr1-end-field') !== null &&
		find_test_id('dr1-start-month') !== null &&
		find_test_id('dr1-end-year') !== null,
	true
);
check('placeholder date paints in the segments', painted().includes('03') && painted().includes('2026'), true);
check('initial readouts are empty ranges', text().includes('r1s=none') && text().includes('r1e=none') && text().includes('n1=0'), true);
check('panel closed initially', find_test_id('dr1-day-2026-3-15') === null && text().includes('open1=false'), true);

// The trigger opens the range calendar popover.
await click_test_id('dr1-trigger');
await wait(80);
check('trigger click opens the calendar', find_test_id('dr1-day-2026-3-15') !== null, true);
check('open reported through bindable open', text().includes('open1=true'), true);

// First pick: start only, panel stays open (closeOnRangeSelect waits for both ends).
await click_test_id('dr1-day-2026-3-10');
await wait(80);
check(
	'first pick sets start only and keeps the panel open',
	text().includes('r1s=2026-3-10') && text().includes('r1e=none') && find_test_id('dr1-day-2026-3-15') !== null && text().includes('open1=true'),
	true
);

// Second pick completes the range and reaches the caller.
await click_test_id('dr1-day-2026-3-15');
await wait(80);
check('second pick completes the range to the caller', text().includes('r1s=2026-3-10') && text().includes('r1e=2026-3-15'), true);
check('onValueChange fired once per pick', text().includes('n1=2'), true);
check('closeOnRangeSelect closes after the completed range', find_test_id('dr1-day-2026-3-15') === null && text().includes('open1=false'), true);

// Escape closes (the primitive reports it through onclose).
await click_test_id('dr1-trigger');
await wait(80);
press('escape');
await wait(80);
check('escape closes the popover', find_test_id('dr1-day-2026-3-15') === null && text().includes('open1=false'), true);

// Ordering: a later first click followed by an earlier second click swaps ends.
await click_test_id('dr1-trigger');
await wait(80);
await click_test_id('dr1-day-2026-3-20');
await wait(80);
await click_test_id('dr1-day-2026-3-5');
await wait(80);
check('earlier second pick swaps the ends', text().includes('r1s=2026-3-5') && text().includes('r1e=2026-3-20'), true);

// maxDays clamps the end to the span (dr3: 10 → 28 clamps to 12).
await click_test_id('dr3-trigger');
await wait(80);
await click_test_id('dr3-day-2026-3-10');
await wait(80);
await click_test_id('dr3-day-2026-3-28');
await wait(80);
check('maxDays clamps the end', text().includes('r3s=2026-3-10') && text().includes('r3e=2026-3-12'), true);

// minDays pushes the end out (dr4: 10 → 11 pushed to 13).
await click_test_id('dr4-trigger');
await wait(80);
await click_test_id('dr4-day-2026-3-10');
await wait(80);
await click_test_id('dr4-day-2026-3-11');
await wait(80);
check('minDays pushes the end out', text().includes('r4s=2026-3-10') && text().includes('r4e=2026-3-13'), true);

// closeOnRangeSelect=false keeps the panel open after both ends are set.
await click_test_id('dr2-trigger');
await wait(80);
await click_test_id('dr2-day-2026-3-11');
await wait(80);
await click_test_id('dr2-day-2026-3-13');
await wait(80);
check(
	'closeOnRangeSelect=false keeps the panel open on completion',
	text().includes('r2s=2026-3-11') && text().includes('r2e=2026-3-13') && find_test_id('dr2-day-2026-3-13') !== null && text().includes('open2=true'),
	true
);
press('escape');
await wait(80);

// The disabled picker is inert: the trigger never opens, nothing reaches the caller.
await click_test_id('dr5-trigger');
await wait(80);
check('disabled trigger does not open', find_test_id('dr5-day-2026-3-15') === null && text().includes('open5=false'), true);
check('disabled reports no changes', text().includes('n5=0'), true);

// Typing an end segment edits that end only and reaches the caller (no swap).
await click_test_id('dr1-end-day');
await wait(40);
type('2 8');
await wait(80);
check('typing the end segment edits only the end', text().includes('r1s=2026-3-5') && text().includes('r1e=2026-3-28'), true);

await screenshot(new URL('./date-range-picker-shot.png', import.meta.url).pathname);
finish('date-range-picker-probe', 18);
