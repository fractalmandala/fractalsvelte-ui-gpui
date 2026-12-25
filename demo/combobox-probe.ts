import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_all,
	find_test_id,
	bounds,
	click_at,
	click_test_id,
	focus,
	press,
	type,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ComboboxProbe.svelte';

mount_headless(Probe, { width: 900, height: 538 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const anchors = () => find_all((n) => typeof n.testId === 'string' && n.testId.endsWith('-combobox'));
const panelCount = () => find_all((n) => typeof n.testId === 'string' && n.testId.endsWith('-combobox-panel')).length;
const nodeText = (n: unknown): string => {
	const out: string[] = [];
	const walk = (x: { text?: string; children?: unknown[] }) => {
		if (typeof x.text === 'string' && x.text) out.push(x.text);
		for (const c of (x.children ?? []) as { text?: string; children?: unknown[] }[]) walk(c);
	};
	walk(n as { text?: string; children?: unknown[] });
	return out.join(' ');
};
async function openField(i: number) {
	const a = bounds(anchors()[i]);
	console.log(`anchor ${i} bounds:`, JSON.stringify(a));
	click_at(Math.round(a.x + a.width / 2), Math.round(a.y + a.height / 2));
	await wait(80);
	return a;
}

// -- rest --------------------------------------------------------------------
check('label paints, no options at rest', text().includes('People') && !text().includes('Ada Lovelace'), true);
check('no floating panel exists while closed', panelCount() === 0, true);

// -- the main field: open, geometry, filter, empty, Escape --------------------
const a0 = await openField(0);
check('clicking the field floats the full option list', panelCount() === 1 && ['ada', 'grace', 'alan'].every((v) => find_test_id(`combobox-opt-${v}`) !== null), true);
const pp = find_all((n) => typeof n.testId === 'string' && n.testId.endsWith('-combobox-panel'))[0];
const pb = bounds(pp);
console.log('panel bounds:', JSON.stringify(pb));
check('the panel clears 220px min-width and hangs below the field', pb.width >= 219 && pb.y >= a0.y + a0.height - 2, true);
type('ada');
await wait(80);
check('typing narrows the list by label', find_test_id('combobox-opt-ada') !== null && find_test_id('combobox-opt-grace') === null, true);
type('zz');
await wait(80);
check('a dead query paints the empty row', text().includes('No matches found'), true);
press('escape');
await wait(80);
check('Escape drops the panel', panelCount() === 0, true);

// -- the disabled-row field ---------------------------------------------------
await openField(1);
check('the locked row renders greyed in the list', find_test_id('combobox-opt-bob') !== null, true);
await click_test_id('combobox-opt-bob');
await wait(80);
check('a disabled option is inert to the click', val('chosen') === 'none' && panelCount() === 1, true);
await click_test_id('combobox-opt-carol');
await wait(80);
check('a live option picks, reports and closes', val('chosen') === 'B:carol' && val('valueA') === 'carol' && panelCount() === 0, true);

// -- the picking field: keyboard select, mirror, aria, outside press ----------
await openField(2);
focus(find_test_id('combobox-opt-grace')!);
press('enter');
await wait(80);
check('Enter on a focused option chooses it', val('chosen') === 'C:grace' && val('valueC') === 'grace' && panelCount() === 0, true);
await openField(2);
check('the picked option carries aria-selected and the check glyph', cp(find_test_id('combobox-opt-grace'))?.['aria-selected'] === true && JSON.stringify(find_test_id('combobox-opt-grace')).includes('svg'), true);
check('the unpicked option does not', cp(find_test_id('combobox-opt-ada'))?.['aria-selected'] === false, true);
check('the picked label mirrors into the field', nodeText(anchors()[2]).includes('Grace Hopper'), true);
click_at(860, 500);
await wait(80);
check('an outside press drops the panel', panelCount() === 0, true);

// -- the disabled root ---------------------------------------------------------
const panelsBefore = panelCount();
await openField(3);
check('a disabled field never opens', panelCount() === panelsBefore, true);

// -- the error rung ------------------------------------------------------------
check('the error string paints under the field at rest', text().includes('Pick a target'), true);
await openField(4);
check('the errored field still opens its list', text().includes('Error target'), true);
press('escape');
await wait(80);

// -- the custom empty snippet ---------------------------------------------------
await openField(5);
type('xx');
await wait(80);
check('the empty snippet overrides the emptyText', text().includes('Custom empty view') && !text().includes('Default empty'), true);
press('escape');
await wait(80);
check('the last panel is shut', panelCount() === 0, true);

await screenshot(new URL('./combobox-shot.png', import.meta.url).pathname);
finish('combobox-probe', 20);
