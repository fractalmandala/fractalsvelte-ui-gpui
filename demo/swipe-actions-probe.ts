import '../src/lib/index.ts';
import '../src/lib/styles/ports/SwipeActions.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	bounds,
	click_at,
	click_test_id,
	drag,
	find,
	find_all,
	find_test_id,
	focus,
	mouse_up,
	press,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SwipeActionsProbe.svelte';

mount_headless(Probe, { width: 980, height: 520 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const box = (id: string) => bounds(find_test_id(id)!);
const clip = (i: number) => box(`sw-clip-${i}`);
const body = (i: number) => box(`sw-content-${i}`);
const act = (side: string, i: number, j: number) => box(`sw-${side}-${i}-${j}`);
/** Rest position: the content starts at its clip's left edge, so the track offset is 0. */
const flush = (i: number) => Math.abs(body(i).x - clip(i).x) <= 1;
/** A press point inside a row's visible content, comfortably clear of its toggle. */
const grab = (i: number) => {
	const b = body(i);
	return { x: clip(i).x + 120, y: b.y + b.height / 2 };
};
/** Every drag starts from a closed row, so the press geometry is always on screen. */
async function closeRow(i: number) {
	if (val(`open${i}`) === '1') click_test_id(`sw-toggle-${i}`);
	await wait(70);
}

console.log('mounted:', text());

// -- structure ---------------------------------------------------------------
check('one clip per row is painted', find_all((n) => cp(n).role === 'listitem').length === 6, true);
const list = find((n) => cp(n).role === 'list');
check('the list is a role=list with its label', cp(list)?.['aria-label'] === 'Inbox', true);
check('row 0 rests with its content flush left', flush(0), true);
check(
	'row 0 parks its trailing actions past the clip edge',
	act('trailing', 0, 0).x > clip(0).x + clip(0).width - 1,
	true
);
check(
	'row 1 rests flush left with its leading actions parked past the left edge',
	flush(1) && act('leading', 1, 0).x + act('leading', 1, 0).width <= clip(1).x + 1,
	true
);
check('the parked leading widths are measured', act('leading', 1, 0).width > 20, true);
check('a row with no actions carries no toggle', find_test_id('sw-toggle-4') === null, true);
check('the toggle reports the closed row', cp(find_test_id('sw-toggle-0'))?.['aria-expanded'] === false, true);

// -- the toggle path ---------------------------------------------------------
// A keystroke reaches the focused button *and* the content div wrapping it, and a `<button>` turns Enter
// into a click of its own, so an unfenced toggle settles back exactly where it started (see SwipeActions
// `toggle_key`). One press has to be one toggle.
focus(find_test_id('sw-toggle-0')!);
press('enter');
await wait(80);
console.log('after Enter on the toggle:', text());
check('Enter reveals the trailing side', val('open0') === '1' && body(0).x < clip(0).x - 20, true);
const trail0 = act('trailing', 0, 0);
check(
	'the revealed actions sit inside the clip',
	trail0.x >= clip(0).x - 1 && trail0.x + trail0.width <= clip(0).x + clip(0).width + 1,
	true
);
check('the reveal is announced on the toggle', cp(find_test_id('sw-toggle-0'))?.['aria-expanded'] === true, true);
press('enter');
await wait(80);
check('the same key closes the row again', val('open0') === '0' && flush(0), true);
click_test_id('sw-toggle-0');
await wait(80);
console.log('after clicking the toggle:', text());
check('a click reveals the trailing side', val('open0') === '1' && body(0).x < clip(0).x - 20, true);
press('right');
await wait(80);
check('ArrowRight on the toggle hides the open row in one step', val('open0') === '0' && flush(0), true);
press('right');
await wait(80);
check('and the same key reveals it again in one step', val('open0') === '1', true);
press('escape');
await wait(80);
check('Escape closes the row from its toggle', val('open0') === '0' && flush(0), true);

// -- keyboard, no swipe ever needed -----------------------------------------
focus(find_test_id('sw-content-1')!);
await wait(40);
press('right');
await wait(80);
console.log('after ArrowRight on row 2:', text());
check('the right arrow reveals the trailing side', val('open1') === '1', true);
press('right');
await wait(80);
check('the same arrow again hides it', val('open1') === '0' && flush(1), true);
press('left');
await wait(80);
check('the left arrow reveals the leading side', val('open1') === '1' && body(1).x > clip(1).x + 5, true);
check('the revealed leading actions are inside the clip', act('leading', 1, 0).x >= clip(1).x - 1, true);
press('escape');
await wait(80);
check('escape hides the revealed actions', val('open1') === '0' && flush(1), true);

// -- the gesture -------------------------------------------------------------
const trailW = act('trailing', 0, 1).x + act('trailing', 0, 1).width - act('trailing', 0, 0).x;
console.log('measured trailing width of row 1:', trailW);

// 30 px of travel is under the 48 px threshold, so the row returns to rest.
let g = grab(0);
drag({ x: g.x, y: g.y }, { x: g.x - 30, y: g.y }, { steps: 6 });
await wait(90);
console.log('after a short drag:', text());
check('a drag under the threshold settles back to rest', val('open0') === '0' && flush(0), true);

// 70 px is past the threshold but short of 85% of the measured side, so it reveals.
g = grab(0);
drag({ x: g.x, y: g.y }, { x: g.x - 70, y: g.y }, { steps: 8 });
await wait(90);
console.log('after a drag past the threshold:', text());
check('a drag past the threshold snaps the row open', val('open0') === '1' && body(0).x < clip(0).x - 20, true);
check(
	'the reveal lands on the measured side width',
	Math.abs(clip(0).x - body(0).x - trailW) <= 2,
	true
);

click_at(40, 24);
await wait(90);
console.log('after outside press:', text());
check('a press outside the revealed row closes it', val('open0') === '0' && flush(0), true);

// Full swipe: released past 85% of the measured side, the side's first action runs.
check('nothing has fired before the full swipe', val('fired') === 'none', true);
g = grab(0);
drag({ x: g.x, y: g.y }, { x: g.x - (trailW + 60), y: g.y }, { steps: 8 });
await wait(90);
console.log('after full swipe:', text());
check('a release past 85% of the side runs its first action', val('fired') === 'Archive', true);
check('and the row closes rather than staying open', val('open0') === '0' && flush(0), true);

// The window-wide drag layer: the pointer leaves the row vertically mid-drag.
g = grab(0);
const b0 = body(0);
drag({ x: g.x, y: g.y }, { x: g.x - 70, y: b0.y - 60 }, { steps: 10 });
await wait(90);
console.log('after leaving-the-row drag:', text());
check('the drag survives the pointer leaving the row', val('open0') === '1', true);
await closeRow(0);

// One claim per list: opening a second row settles the first.
g = grab(0);
drag({ x: g.x, y: g.y }, { x: g.x - 70, y: g.y }, { steps: 8 });
await wait(90);
click_test_id('sw-toggle-1');
await wait(90);
console.log('after opening a second row:', text());
check('only one row stays revealed at a time', val('open0') === '0' && val('open1') === '1', true);
click_test_id('sw-toggle-1');
await wait(80);

// -- action buttons ----------------------------------------------------------
click_test_id('sw-toggle-3');
await wait(80);
check('a row whose only action is disabled still reveals', val('open3') === '1', true);
click_test_id('sw-trailing-3-0');
await wait(80);
console.log('after pressing the disabled action:', text());
check('a disabled action runs nothing', val('fired') === 'Archive' && val('open3') === '1', true);
click_test_id('sw-toggle-3');
await wait(80);

click_test_id('sw-toggle-2');
await wait(80);
click_test_id('sw-trailing-2-0');
await wait(80);
console.log('after keepRow action:', text());
check('an action runs through onSelect', val('fired') === 'Edit', true);
check('keepRow leaves the row revealed', val('open2') === '1', true);

click_test_id('sw-toggle-2');
await wait(80);
check('the row can still be closed', val('open2') === '0', true);
click_test_id('sw-open-external');
await wait(90);
console.log('after external open:', text());
check('setting open from outside reveals the primary side', val('open2') === '1', true);
click_test_id('sw-toggle-2');
await wait(80);

// -- the no-swipe guard ------------------------------------------------------
click_test_id('sw-inner-btn');
await wait(80);
mouse_up({ x: clip(5).x + 200, y: body(5).y + body(5).height / 2 });
await wait(60);
console.log('after pressing the row button:', text());
check('a press on a button inside the content runs the button', val('guard') === 'inner', true);
check('and never starts a swipe', val('open5') === '0' && flush(5), true);

// Per-row threshold override (row 6 ships threshold=30, where the root default is 48). The press has to
// land on the row's text: past ~110 px sits its own button, and a button that paints occludes the content
// div — that is the no-swipe guard proved two checks above, not a threshold failure.
g = { x: clip(5).x + 40, y: body(5).y + body(5).height / 2 };
drag({ x: g.x, y: g.y }, { x: g.x - 40, y: g.y }, { steps: 6 });
await wait(90);
console.log('after threshold drag:', text());
check('a per-row threshold overrides the default', val('open5') === '1', true);

await screenshot(new URL('./swipe-actions-shot.png', import.meta.url).pathname);
finish('swipe-actions-probe', 39);
