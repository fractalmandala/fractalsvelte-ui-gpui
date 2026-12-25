import '../src/lib/index.ts';
// The range port reuses the Calendar port's shared day-cell tokens and surface
// classes (ports/Calendar.css); its own sheet only adds the in-range wash.
import '../src/lib/styles/ports/Calendar.css';
import '../src/lib/styles/ports/RangeCalendar.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_test_id,
	find_test_id,
	focus,
	press
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './RangeCalendarProbe.svelte';

mount_headless(Probe, { width: 1000, height: 538 });
await wait(80);
const text = () => all_text().join(' ');
const now = () => text();
// `aria-*` lives on the node's custom props, not on the TreeNode interface.
const props = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};

check('day cells paint', find_test_id('r1-day-2026-3-15') !== null, true);
check('heading shows month and year', text().includes('March 2026'), true);
check(
	'initial readouts are empty ranges',
	now().includes('r1=none>none') && now().includes('start=none') && now().includes('end=none'),
	true
);

// First click opens the range; second click closes it, each firing its own callback.
await click_test_id('r1-day-2026-3-10');
await wait(40);
check('first click starts the range', now().includes('r1=2026-3-10>none'), true);
check('onStartValueChange fires', now().includes('start=2026-3-10'), true);
await click_test_id('r1-day-2026-3-14');
await wait(40);
check('second click completes the range', now().includes('r1=2026-3-10>2026-3-14'), true);
check('onEndValueChange fires', now().includes('end=2026-3-14'), true);

// The in-range wash rides aria-selected on the day button (data-attrs never reach a node).
check(
	'days inside the span are flagged',
	props(find_test_id('r1-day-2026-3-12')!)['aria-selected'] === true,
	true
);
check(
	'days outside the span are not flagged',
	props(find_test_id('r1-day-2026-3-16')!)['aria-selected'] === false,
	true
);

// A click after a complete range starts over; an earlier second click swaps ends.
await click_test_id('r1-day-2026-3-22');
await wait(40);
check('a click after a complete range restarts it', now().includes('r1=2026-3-22>none') && now().includes('start=2026-3-22'), true);
await click_test_id('r1-day-2026-3-19');
await wait(40);
check('an earlier end swaps the pair', now().includes('r1=2026-3-19>2026-3-22') && now().includes('end=2026-3-22'), true);

// Two visible months, with the range crossing the month boundary.
check('two-month view renders both months', text().includes('March 2026') && text().includes('April 2026'), true);
await click_test_id('r2-day-2026-3-28');
await wait(40);
await click_test_id('r2-day-2026-4-5');
await wait(40);
check('the range spans months', now().includes('r2=2026-3-28>2026-4-5'), true);

// minDays pushes a too-short end out; maxDays clamps a too-long one.
await click_test_id('r2-day-2026-3-10');
await wait(40);
await click_test_id('r2-day-2026-3-11');
await wait(40);
check('minDays pushes the end out', now().includes('r2=2026-3-10>2026-3-12'), true);
await click_test_id('r3-day-2026-3-10');
await wait(40);
await click_test_id('r3-day-2026-3-20');
await wait(40);
check('maxDays clamps the end', now().includes('r3=2026-3-10>2026-3-13'), true);

// excludeDisabled: a span covering a weekend clears back to empty.
await click_test_id('r4-day-2026-3-7');
await wait(40);
check('a disabled day is inert', now().includes('r4=none>none'), true);
await click_test_id('r4-day-2026-3-2');
await wait(40);
await click_test_id('r4-day-2026-3-9');
await wait(40);
check('excludeDisabled clears a disabled span', now().includes('r4=none>none'), true);

// readonly blocks selection but keeps navigation; disabled keeps everything inert.
await click_test_id('r5-day-2026-2-12');
await wait(40);
check('readonly blocks selection', now().includes('r5=none>none'), true);
await click_test_id('r5-prev');
await wait(40);
check('readonly still navigates', text().includes('January 2026'), true);
await click_test_id('r6-day-2026-3-10');
await wait(40);
check('a disabled calendar stays inert', now().includes('r6=none>none'), true);

// Keyboard grid movement (the Calendar port's active-date model): arrows walk the
// marker, Enter picks it — here re-starting the complete r1 range.
focus(find_test_id('r1-day-2026-3-10')!);
await wait(30);
press('right');
await wait(30);
press('enter');
await wait(40);
check('arrow then Enter picks the marker', now().includes('r1=2026-3-11>none'), true);

// A second Enter-pick of the same day makes a one-day range; a third click clears it.
await click_test_id('r1-day-2026-3-11');
await wait(40);
check('a same-day second pick makes a one-day range', now().includes('r1=2026-3-11>2026-3-11'), true);
await click_test_id('r1-day-2026-3-11');
await wait(40);
check(
	're-clicking a one-day range clears it',
	now().includes('r1=none>none') && now().includes('start=none') && now().includes('end=none'),
	true
);

await screenshot(new URL('./range-calendar-shot.png', import.meta.url).pathname);
finish('range-calendar-probe', 23);
