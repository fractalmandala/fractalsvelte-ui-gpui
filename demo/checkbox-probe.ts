import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_test_id,
	find,
	bounds,
	click_at,
	focus,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CheckboxProbe.svelte';

const { native } = mount_headless(Probe, { width: 480, height: 420 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const find_textNode = (t: string) => find((n) => n.type === 'text' && n.text === t);

// The row div (testid) draws the 18px box as its child; anchor clicks on the box
// itself, not the label, per the family bar.
const boxOf = (row: string) => {
	const r = find_test_id(row)!;
	return (r.children ?? []).find((c) => c.type === 'div' && c.style?.width === 18)!;
};
const clickBox = async (row: string) => {
	const b = bounds(boxOf(row));
	await click_at(b.x + b.width / 2, b.y + b.height / 2);
	await wait(40);
};
const clickTextNode = async (t: string) => {
	const n = find_textNode(t);
	const b = bounds(n!);
	await click_at(b.x + 4, b.y + b.height / 2);
	await wait(40);
};
const ticked = (row: string) => boxOf(row)?.children?.some((c) => JSON.stringify(c).includes('svg')) ?? false;

check('the box paints with a measurable rect', bounds(boxOf('cb-a')).width >= 18, true);
check('labels and descriptions render', text().includes('Accept') && text().includes('the terms'), true);

// Click the box itself -> onchange(!checked).
await clickBox('cb-a');
check('a click on the box toggles on', val('a') === 'true' && val('last') === 'true', true);
check('checked paints the tick icon', ticked('cb-a'), true);
await clickBox('cb-a');
check('a second click toggles off (payload false)', val('a') === 'false' && val('last') === 'false', true);
check('unchecked paints no tick', !ticked('cb-a'), true);

// indeterminate: the minus icon paints inside the box while the caller state stays unchecked.
check('indeterminate paints its own icon (minus)', ticked('cb-ind'), true);
check('indeterminate does not fake a toggle event', val('last') !== 'ind', true);

// The DOM contract carries checked/indeterminate as aria-checked true|false|mixed; the
// attribute ceiling (AGENTS.md) drops aria-checked before it reaches a GPUI node, so the
// a11y tree exposes CheckBox roles with no checked state at all. Pin the measured gap.
const a11y = Object.values(JSON.parse(native.getA11yTree()).nodes).map((n: any) => n.aria);
const boxes = a11y.filter((a: any) => a?.role === 'CheckBox');
console.log('a11y checkboxes:', JSON.stringify(boxes));
check('the a11y tree lists every checkbox', boxes.length === 4, true);
check(
	'DEFECT no checked/indeterminate state (aria-checked ceiling) reaches any CheckBox node',
	boxes.length === 4 && boxes.every((a: any) => a.checked === undefined && a.value !== 'mixed'),
	true
);
// A disabled control must be unreachable. The component's half is measurable on the node: the
// `disabled` class lands pointer-events: none, and the key guard below proves the toggle never
// fires. GPUI's half is a gap: every CheckBox node advertises a Focus action, and no tabIndex
// reaches a node at all (measured: the tree reports none for the enabled box either), so
// "disabled drops the tab stop" is not something the a11y tree can show.
check(
	'the disabled row stops pointer input at the node',
	String((find_test_id('cb-dis')?.style as Record<string, unknown> | undefined)?.pointerEvents) === 'none',
	true
);
check(
	'DEFECT the a11y tree advertises Focus for the disabled box too (tabIndex never reaches a node)',
	boxes.every((a: any) => (a.on_action ?? []).includes('Focus')),
	true
);

// disabled is inert, from the box and from the label.
await clickBox('cb-dis');
check('disabled box click does not toggle', val('d') === 'true' && val('last') === 'false', true);

// error: message text paints and the box borders in danger.
check('error message renders', text().includes('Required field'), true);
const errBox = boxOf('cb-err');
console.log('error box style:', JSON.stringify(errBox?.style));
check('error borders the box in danger', (errBox?.style as Record<string, unknown> | undefined)?.borderColor === '#ef0028', true);

// A click on the label text routes through the row (hitbox="self") and toggles the box.
await clickTextNode('Accept');
check('a click on the label toggles the box too', val('a') === 'true' && val('last') === 'true', true);
await clickTextNode('Off limits');
check('label click cannot bypass disabled', val('d') === 'true', true);

// Keyboard: the box is a focusable div, not the `<button>` alias, so it owes its own Enter/Space
// handler (renderer.ts synthesises the click only for `<button>`).
focus(find_test_id('cb-a')!);
await wait(30);
press('space');
await wait(60);
check('Space toggles the focused box', val('a') === 'false' && val('last') === 'false', true);
press('enter');
await wait(60);
check('Enter toggles it back', val('a') === 'true' && val('last') === 'true', true);
focus(find_test_id('cb-dis')!);
await wait(30);
press('space');
await wait(60);
check('a key cannot bypass disabled', val('d') === 'true' && val('last') === 'true', true);

await screenshot(new URL('./checkbox-shot.png', import.meta.url).pathname);
finish('checkbox-probe', 20);
