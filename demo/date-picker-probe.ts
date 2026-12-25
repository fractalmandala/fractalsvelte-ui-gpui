import '../src/lib/index.ts';
import '../src/lib/styles/ports/Calendar.css';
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
import Probe from './DatePickerProbe.svelte';

mount_headless(Probe, { width: 1100, height: 538 });
await wait(80);
const text = () => all_text().join(' ');

check('trigger and segment field paint', find_test_id('dp1-trigger') !== null && find_test_id('dp1-month') !== null && find_test_id('dp1-year') !== null, true);
check('placeholder date paints in the segments', painted().includes('03') && painted().includes('2026'), true);
check('initial readouts are empty', text().includes('dp1=none') && text().includes('last=none') && text().includes('n1=0'), true);
check('panel closed initially', find_test_id('dp1-day-2026-3-15') === null && text().includes('open1=false'), true);

// The trigger opens the calendar popover.
await click_test_id('dp1-trigger');
await wait(80);
check('trigger click opens the calendar', find_test_id('dp1-day-2026-3-15') !== null, true);
check('open reported through bindable open', text().includes('open1=true'), true);

// Picking a day sends the value to the caller through onValueChange.
await click_test_id('dp1-day-2026-3-15');
await wait(80);
check('picked day reaches the caller', text().includes('dp1=2026-3-15') && text().includes('last=2026-3-15'), true);
check('onValueChange fired exactly once for the pick', text().includes('n1=1'), true);
check('closeOnDateSelect closes after the pick', find_test_id('dp1-day-2026-3-15') === null && text().includes('open1=false'), true);
check('the pick paints back into the segments', painted().includes('15') && painted().includes('03'), true);

// Escape closes (the primitive reports it through onclose).
await click_test_id('dp1-trigger');
await wait(80);
press('escape');
await wait(80);
check('escape closes the popover', find_test_id('dp1-day-2026-3-15') === null && text().includes('open1=false'), true);

// closeOnDateSelect=false keeps the panel open after a pick.
await click_test_id('dp2-trigger');
await wait(80);
await click_test_id('dp2-day-2026-3-12');
await wait(80);
check('pick sets the value with closeOnDateSelect off', text().includes('dp2=2026-3-12'), true);
check('closeOnDateSelect=false keeps the panel open', find_test_id('dp2-day-2026-3-12') !== null && text().includes('open2=true'), true);
// preventDeselect: re-clicking the selected day keeps it.
await click_test_id('dp2-day-2026-3-12');
await wait(80);
check('preventDeselect keeps the day', text().includes('dp2=2026-3-12'), true);
await click_test_id('dp2-trigger');
await wait(80);

// The disabled picker is inert: the trigger never opens, nothing reaches the caller.
await click_test_id('dp3-trigger');
await wait(80);
check('disabled trigger does not open', find_test_id('dp3-day-2026-3-15') === null && text().includes('open3=false'), true);
check('disabled reports no changes', text().includes('n3=0'), true);

// A controlled write from the caller paints the segments; typing then edits on
// top of it, and the completed field value reaches the caller.
await click_test_id('set-dp1');
await wait(80);
check('caller value paints segments', text().includes('dp1=2029-6-15') && painted().includes('2029'), true);
await click_test_id('dp1-month');
await wait(40);
type('0 9');
await wait(80);
check('typing a segment reaches the caller', text().includes('dp1=2029-9-15'), true);

await screenshot(new URL('./date-picker-shot.png', import.meta.url).pathname);
finish('date-picker-probe', 18);
