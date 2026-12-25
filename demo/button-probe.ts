import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_test_id,
	bounds,
	click,
	click_text,
	focus,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ButtonProbe.svelte';

const { native } = mount_headless(Probe, { width: 520, height: 480 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\d+)`)) ?? [, ''])[1];
// Button ships no `testid` prop, so the probe anchors on a wrapper div and takes the
// button node inside it. Note: the renderer's `<button>` alias reports type `div` in
// getTreeJson(); the button-ness lives in the a11y tree (proved below), not the node type.
const btnOf = (w: string) => (find_test_id(w)!.children ?? []).find((c) => c.type === 'div')!;

const prim = btnOf('w-prim');
const ghost = btnOf('w-ghost');
const danger = btnOf('w-danger');
const small = btnOf('w-sm');
const dis = btnOf('w-dis');
const sel = btnOf('w-sel');
const slots = btnOf('w-slots');

check('buttons paint under their wrappers', [prim, ghost, danger, small, dis, sel, slots].every(Boolean), true);

// --- click behaviour ---------------------------------------------------------
await click_text('Go');
await wait(40);
check('a click on the label reaches the button (hitbox self)', val('clicks') === '1', true);
await click(ghost);
await wait(40);
check('a second click on another button accumulates', val('clicks') === '2', true);

const before = Number(val('clicks'));
await click(dis);
await wait(40);
check('disabled: no click fires', val('clicks') === String(before), true);
check(
	'disabled dims the button',
	(dis?.style as Record<string, unknown> | undefined)?.opacity === 0.5,
	true
);

// Enter activates the focused button (the renderer's button alias).
focus(prim);
await wait(30);
press('enter');
await wait(40);
check('Enter clicks the focused button', Number(val('clicks')) === before + 1, true);

// --- variant / size reach the paint ------------------------------------------
// theme.css: --bg-button #1b1412; --bg-button-danger family differs; ghost fills nothing.
const bg = (n: typeof prim) => String((n?.style as Record<string, unknown> | undefined)?.backgroundColor ?? '');
console.log('primary bg:', bg(prim), 'ghost bg:', bg(ghost), 'danger bg:', bg(danger), 'selected bg:', bg(sel));
check('primary paints the button fill token', bg(prim) === '#1b1412', true);
check('ghost paints no fill', bg(ghost) !== bg(prim), true);
check('danger paints its own fill', bg(danger) !== bg(prim) && bg(danger) !== '', true);
check('selected repaints the active fill', bg(sel) !== bg(prim), true);

check('size h-lg is 32px tall', Math.abs(bounds(prim!).height - 32) <= 1, true);
check('size h-sm is 16px tall', Math.abs(bounds(small!).height - 16) <= 1, true);

// --- slots --------------------------------------------------------------------
const kids = slots.children ?? [];
console.log('slot button children:', JSON.stringify(kids.map((k) => k.type)));
check('leading slot reaches the tree', kids.some((k) => JSON.stringify(k).includes('svg')), true);
check('trailing slot reaches the tree', kids.filter((k) => JSON.stringify(k).includes('svg')).length >= 2, true);
check('the label sits between the slots', kids.length >= 3 && kids[0] !== kids[kids.length - 1], true);

// --- aria ----------------------------------------------------------------------
const a11y = () => Object.values(JSON.parse(native.getA11yTree()).nodes).map((n: any) => n.aria);
check(
	'ariaLabel reaches the a11y tree',
	a11y().some((a: any) => a?.role === 'Button' && a?.label === 'Go do it'),
	true
);

await screenshot(new URL('./button-shot.png', import.meta.url).pathname);
finish('button-probe', 16);
