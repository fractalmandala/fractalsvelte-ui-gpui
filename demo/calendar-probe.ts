import '../src/lib/index.ts';
import '../src/lib/styles/ports/Calendar.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	find_text,
	click_test_id,
	find_test_id,
	focus,
	press
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CalendarProbe.svelte';

mount_headless(Probe, { width: 1000, height: 538 });
await wait(80);
const text = () => all_text().join(' ');
const now = () => text();

check('day cells paint', find_test_id('c1-day-2026-3-15') !== null, true);
check('narrow weekday heads paint', find_text('S') !== null && find_text('F') !== null, true);
check('heading shows month and year', text().includes('March 2026'), true);
check('initial readouts are empty', now().includes('c1=none') && now().includes('last=none'), true);

// Click selects; the onValueChange payload reaches the caller.
await click_test_id('c1-day-2026-3-15');
await wait(40);
check('click selects the day', now().includes('c1=2026-3-15'), true);
check('onValueChange payload is the day', now().includes('last=2026-3-15'), true);

// Default preventDeselect=false: a second click deselects.
await click_test_id('c1-day-2026-3-15');
await wait(40);
check('re-click deselects by default', now().includes('c1=none') && now().includes('last=none'), true);

// preventDeselect keeps the selection.
await click_test_id('c2-day-2026-3-15');
await wait(40);
await click_test_id('c2-day-2026-3-15');
await wait(40);
check('preventDeselect keeps the day', now().includes('c2=2026-3-15'), true);

// Bounds and isDateDisabled make those cells inert.
await click_test_id('c3-day-2026-3-3');
await wait(40);
check('minValue blocks an earlier day', now().includes('c3=none'), true);
await click_test_id('c3-day-2026-3-7');
await wait(40);
check('isDateDisabled blocks a weekend', now().includes('c3=none'), true);
await click_test_id('c3-day-2026-3-5');
await wait(40);
check('an allowed in-bounds day still selects', now().includes('c3=2026-3-5'), true);

// Multiple mode accumulates and maxDays keeps the newest picks.
await click_test_id('c4-day-2026-3-10');
await wait(40);
await click_test_id('c4-day-2026-3-12');
await wait(40);
check('multiple accumulates', now().includes('c4=2026-3-10,2026-3-12'), true);
await click_test_id('c4-day-2026-3-15');
await wait(40);
check('maxDays keeps the last two', now().includes('c4=2026-3-12,2026-3-15'), true);

// readonly blocks selection but keeps navigation.
await click_test_id('c5-day-2026-2-10');
await wait(40);
check('readonly blocks selection', now().includes('c5=none'), true);
await click_test_id('c5-prev');
await wait(40);
check('readonly still navigates', text().includes('January 2026'), true);

// Keyboard grid movement: arrows walk the active date, Enter picks it.
focus(find_test_id('c1-day-2026-3-10')!);
await wait(30);
press('right');
await wait(30);
press('enter');
await wait(40);
check('arrow then Enter selects the walked-to day', now().includes('c1=2026-3-11'), true);

// Page keys move a month and the bindable placeholder follows (the view lands on
// the month start; ensureVisible pages by whole months).
focus(find_test_id('c1-day-2026-3-11')!);
await wait(30);
press('pageup');
await wait(40);
check('pageup moves the placeholder a month', now().includes('ph1=2026-2-1'), true);

// Paged two-month navigation.
await click_test_id('c6-next');
await wait(40);
check(
	'paged next moves both months',
	find_test_id('c6-day-2026-6-15') !== null &&
		find_test_id('c6-day-2026-7-15') !== null &&
		find_test_id('c6-day-2026-4-15') === null,
	true
);
await click_test_id('c6-prev');
await wait(40);

// disableDaysOutsideMonth=false: the April grid's May filler day is selectable.
await click_test_id('c6-day-2026-5-2');
await wait(40);
check('outside-month day selectable when allowed', now().includes('c6=2026-5-2'), true);

// The MonthSelect popover swaps the visible month (Select's popover-listbox idiom).
await click_test_id('c6-month-select');
await wait(60);
check('month select opens its list', find_test_id('c6-month-option-2') !== null, true);
await click_test_id('c6-month-option-2');
await wait(60);
check('picking a month moves the view', find_test_id('c6-day-2026-2-15') !== null, true);

await screenshot(new URL('./calendar-shot.png', import.meta.url).pathname);
finish('calendar-probe', 21);
