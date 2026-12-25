import '../src/lib/index.ts';
import '../src/lib/styles/ports/MentionInput.css';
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
import Probe from './MentionInputProbe.svelte';

mount_headless(Probe, { width: 720, height: 560 });
await wait(60);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const bracket = (k: string) => (text().match(new RegExp(`${k}=\\[([^\\]]*)\\]`)) ?? [, ''])[1];
// role/aria-* live on the node's customProps, not on the TreeNode interface (select-probe idiom).
const props = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const hotMention = () =>
	['ada', 'grace', 'alan'].filter(
		(v) => props(find((n) => n.testId === `mi1-option-${v}`))['aria-selected'] === true
	);

// 1 — plain text never triggers the popup.
await click_test_id('mi1-field');
await wait(40);
type('h e l l o');
await wait(60);
check('typing plain text keeps the popup shut', val('o1') === 'false', true);
check('the draft is the bound value', bracket('text'), 'hello');

// 2 — the trigger symbol opens the option list at the end of the draft.
type('space');
await wait(40);
type('@');
await wait(60);
check('the trigger symbol opens the popup', val('o1') === 'true', true);
check(
	'all options list for an empty query, disabled included',
	find_text('Ada') !== null && find_text('Grace') !== null && find_text('Alan') !== null,
	true
);
check('the first usable row is auto-highlighted', hotMention().join(), 'ada');

// 3 — arrow navigation steps, skips disabled rows, and wraps (loop default true).
press('down');
await wait(40);
check('ArrowDown steps onto the next usable row', hotMention().join(), 'grace');
press('down');
await wait(40);
check('the disabled row is skipped and loop wraps to the first', hotMention().join(), 'ada');
press('down');
await wait(40);

// 4 — Enter accepts: symbol + label + space, popup shut, onSelect fired.
press('enter');
await wait(60);
check('Enter inserts the mention token', bracket('text'), 'hello @Grace ');
check('accept closes the popup', val('o1') === 'false', true);
check('onSelect reports the pick', val('sel'), 'Grace');
check('the accepted draft carries no stray newline', !bracket('text').includes('\n'), true);

// 5 — Escape dismisses and the same trigger does not re-arm.
await click_test_id('mi1-field');
await wait(40);
type('@');
await wait(60);
check('a new symbol re-arms the popup', val('o1'), 'true');
press('escape');
await wait(60);
check('Escape closes the popup', val('o1') === 'false', true);
type('x');
await wait(60);
check('typing on the dismissed token does not reopen', val('o1') === 'false', true);

// 6 — a fresh symbol re-arms; the query filters and mirrors out.
type('space @ g r');
await wait(60);
check('a second fresh symbol re-arms', val('o1'), 'true');
check('the live query mirrors out', val('q'), 'gr');
check('the query filters the option list', find_text('Grace') !== null && find_text('Ada') === null, true);

// 7 — clicking a row accepts.
await click_test_id('mi1-option-grace');
await wait(60);
check('clicking a row inserts the token', bracket('text'), 'hello @Grace @x @Grace ');

// 8 — showWhenEmpty gates the Empty row; a second trigger symbol queries its own list.
await click_test_id('mi3-field');
await wait(40);
type('@ z z');
await wait(60);
check('showWhenEmpty keeps the popup open with zero rows', val('o3') === 'true', true);
check('the Empty row renders its message', text().includes('No matches'), true);
await click_test_id('mi2-field');
await wait(40);
type(': r o c k e t');
await wait(60);
check(
	'the colon trigger queries its own option list',
	val('o2') === 'true' && find((n) => n.testId === 'mi2-option-rocket') !== null,
	true
);

// 9 — the disabled root never opens.
await click_test_id('mi4-field');
await wait(40);
type('@');
await wait(60);
check('a disabled root blocks the popup', val('o4') === 'false', true);

await screenshot(new URL('./mention-input-shot.png', import.meta.url).pathname);
finish('mention-input-probe', 22);
