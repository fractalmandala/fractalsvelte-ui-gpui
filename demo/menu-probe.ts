import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	find_test_id,
	bounds,
	click,
	click_at,
	click_test_id,
	focus,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './MenuProbe.svelte';

mount_headless(Probe, { width: 900, height: 538 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const flat = (n: any, out: any[] = []): any[] => {
	out.push(n);
	for (const c of n.children ?? []) flat(c, out);
	return out;
};
const under = (id: string) => flat(find_test_id(id) ?? { children: [] });
const rootIn = (id: string) => under(id).find((n) => cp(n).role === 'menu') ?? null;
const rowsIn = (root: unknown) => flat(root).filter((n) => cp(n).role === 'menuitem');
const rowWith = (root: unknown, label: string) => rowsIn(root).find((n) => JSON.stringify(n).includes(label));

// -- structure -----------------------------------------------------------------
const m1 = rootIn('m1');
check('the list paints a role=menu with heading and every label', m1 !== null && text().includes('Actions') && text().includes('Copy') && text().includes('Paste') && text().includes('Remove'), true);
const m1rows = rowsIn(m1);
check('the separator is a hairline, not a row', m1rows.length === 4, true);
check('row shortcuts paint', text().includes('⌘C'), true);
const m1b = m1 ? bounds(m1) : null;
console.log('menu root bounds:', JSON.stringify(m1b));
check('the list honours its 180px min-width', m1b !== null && m1b.width >= 179, true);
const r0 = m1rows[0] ? bounds(m1rows[0]) : null;
const r1 = m1rows[1] ? bounds(m1rows[1]) : null;
console.log('first two rows:', JSON.stringify(r0), JSON.stringify(r1));
check('rows stack downwards, left-aligned, inside the panel', r0 !== null && r1 !== null && r1.y > r0.y && Math.abs(r1.x - r0.x) <= 1 && m1b !== null && r0.x >= m1b.x - 1 && r0.x + r0.width <= m1b.x + m1b.width + 1, true);

// -- callbacks -----------------------------------------------------------------
await click(rowWith(m1, 'Copy')!);
await wait(80);
check('clicking a row reports it and fires onclose', val('sel') === 'copy@0' && val('closeN') === '1', true);
await click(rowWith(m1, 'Paste')!);
await wait(80);
check('the index passed to onselect is the raw items index', val('sel') === 'paste@2', true);
const before = val('sel');
await click(rowWith(m1, 'Rename')!);
await wait(80);
check('a disabled row carries no handler and stays inert', val('sel') === before, true);
await click(rowWith(m1, 'Remove')!);
await wait(80);
check('a danger row is fully live', val('sel') === 'remove@4' && val('closeN') === '3', true);
focus(rowWith(m1, 'Copy')!);
press('enter');
await wait(80);
check('Enter on a focused row activates it once', val('sel') === 'copy@0', true);

// -- the empty boundary -----------------------------------------------------------
const m2 = rootIn('m2');
check('an empty list keeps its heading and paints no rows', m2 !== null && text().includes('Empty shelf') && rowsIn(m2).length === 0, true);

// -- hosted in the floating layer --------------------------------------------------
check('closed at rest: the hosted menu is not in the tree', !text().includes('Alpha move'), true);
await click_test_id('mn-trigger');
await wait(80);
const hp = rootIn('mn-pop-panel');
const hrows = hp ? rowsIn(hp) : [];
check('the trigger floats the list into the panel layer', hp !== null && hrows.length === 2 && text().includes('Alpha move'), true);
const tb = bounds(find_test_id('mn-trigger')!);
const hb = hp ? bounds(hp) : null;
console.log('hosted trigger/panel:', JSON.stringify(tb), JSON.stringify(hb));
check('the hosted panel hangs below the trigger at the floor width', hb !== null && hb.y >= tb.y + tb.height - 2 && hb.width >= 179, true);
press('escape');
await wait(80);
check('Escape closes the hosted list through the layer', rootIn('mn-pop-panel') === null, true);
await click_test_id('mn-trigger');
await wait(80);
click_at(860, 500);
await wait(80);
check('an outside press closes it too', rootIn('mn-pop-panel') === null, true);
await click_test_id('mn-trigger');
await wait(80);
await click(rowWith(rootIn('mn-pop-panel'), 'Alpha move')!);
await wait(80);
check('a hosted pick reports and dismisses', val('hostSel') === 'alpha' && rootIn('mn-pop-panel') === null, true);

await screenshot(new URL('./menu-shot.png', import.meta.url).pathname);
finish('menu-probe', 17);
