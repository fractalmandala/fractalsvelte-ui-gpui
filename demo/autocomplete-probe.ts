import '../src/lib/index.ts';
import '../src/lib/styles/ports/Autocomplete.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	type,
	press,
	click_test_id,
	find,
	find_text
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './AutocompleteProbe.svelte';

mount_headless(Probe, { width: 720, height: 560 });
await wait(60);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const bracket = (k: string) => (text().match(new RegExp(`${k}=\\[([^\\]]*)\\]`)) ?? [, ''])[1];
// role/aria-* live on the node's customProps, not on the TreeNode interface (select-probe idiom).
const props = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};

// 1 — closed state: no rows painted, no clear button.
check('closed field paints no rows', find_text('Ada Lovelace') === null, true);
check('an empty draft offers no clear button', find((n) => n.testId === 'ac1-clear') === null, true);

// 2 — typing opens the list and filters it.
await click_test_id('ac1-field');
await wait(40);
type('a');
await wait(60);
check('typing opens the dropdown', val('o1') === 'true' && val('lastOpen') === 'true', true);
check(
	'the list filters by substring',
	['ac1-option-ada', 'ac1-option-grace', 'ac1-option-alan'].every((id) => find((n) => n.testId === id) !== null) &&
		find((n) => n.testId === 'ac1-option-izzy') === null,
	true
);
check('the first usable row is auto-highlighted', val('hot') === 'ada', true);

// 3 — arrow-key navigation moves the highlight.
press('down');
await wait(40);
check('ArrowDown steps the highlight', val('hot') === 'grace', true);

// 4 — Enter selects the highlighted row: value, mirrored label draft, close.
press('enter');
await wait(60);
check('Enter commits the selection', bracket('v1'), 'grace');
check('the picked label mirrors into the draft', bracket('iv1'), 'Grace Hopper');
check('selecting closes the list', val('o1') === 'false' && find_text('Ada Lovelace') === null, true);

// 5 — the clear button appears with a draft and resets text + selection.
check('a filled draft offers the clear button', find((n) => n.testId === 'ac1-clear') !== null, true);
await click_test_id('ac1-clear');
await wait(60);
check('clear empties value and draft', [bracket('v1'), bracket('iv1')], ['', '']);

// 6 — clamped navigation (loop=false) stops at the last row.
await click_test_id('ac1-field');
await wait(40);
type('a');
await wait(60);
check('typing after a select re-opens', val('o1'), 'true');
press('down');
press('down');
await wait(40);
check('highlight lands on the last row', val('hot') === 'alan', true);
press('down');
await wait(40);
check('loop=false clamps at the boundary', val('hot') === 'alan', true);

// 7 — a disabled row renders but is inert.
await click_test_id('ac1-clear');
await wait(40);
await click_test_id('ac1-field');
await wait(40);
type('b');
await wait(60);
check('the disabled row renders', find((n) => n.testId === 'ac1-option-bob') !== null, true);
await click_test_id('ac1-option-bob');
await wait(60);
check('clicking a disabled row does nothing', [bracket('v1'), val('hot')], ['', '-']);

// 8 — the empty state.
await click_test_id('ac1-field');
await wait(40);
type('z z');
await wait(60);
check('no match shows the empty row', text().includes('No matches'), true);

// 9 — Escape closes (the Popover primitive owns it).
press('escape');
await wait(60);
check('Escape closes the list', val('o1') === 'false' && !text().includes('No matches'), true);

// 10 — multiple mode accumulates and keeps the list open.
await click_test_id('ac2-field');
await wait(40);
type('a');
await wait(60);
await click_test_id('ac2-option-ada');
await wait(60);
check('multiple picks accumulate', bracket('v2'), 'ada');
await click_test_id('ac2-option-grace');
await wait(60);
check('multiple keeps selecting', bracket('v2'), 'ada+grace');
check('multiple stays open after a pick', find_text('Ada Lovelace') !== null, true);
press('escape');
await wait(60);

// 11 — allowDeselect: re-activating the picked single row clears it.
await click_test_id('ac3-field');
await wait(40);
type('a');
await wait(60);
await click_test_id('ac3-option-ada');
await wait(60);
check('allowDeselect picks', bracket('v3'), 'ada');
// Re-open: the mirrored draft "Ada Lovelace" still substring-matches its own label, so the picked
// row is the only one on screen — activating it again must deselect (allowDeselect).
await click_test_id('ac3-field');
await wait(60);
await click_test_id('ac3-option-ada');
await wait(60);
check('allowDeselect clears on repeat activation', bracket('v3'), '');
// Sweep ac3's draft so its field text cannot masquerade as a painted row in the last check.
await click_test_id('ac3-clear');
await wait(40);

// 12 — a disabled root never opens.
await click_test_id('ac4-field');
await wait(40);
check('a disabled field stays shut', val('o1') === 'false' && find_text('Ada Lovelace') === null, true);

await screenshot(new URL('./autocomplete-shot.png', import.meta.url).pathname);
finish('autocomplete-probe', 24);
