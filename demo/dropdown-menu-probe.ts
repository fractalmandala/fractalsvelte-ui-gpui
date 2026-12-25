import '../src/lib/index.ts';
import '../src/lib/styles/ports/Popover.css';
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
import Probe from './DropdownMenuProbe.svelte';

mount_headless(Probe, { width: 900, height: 538 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const num = (k: string) => Number(val(k));
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const flat = (n: any, out: any[] = []): any[] => {
	out.push(n);
	for (const c of n.children ?? []) flat(c, out);
	return out;
};
const panelNode = () => find((n) => n.testId === 'dropdown-menu-panel');
const rows = () => (panelNode() ? flat(panelNode()).filter((n) => cp(n).role === 'menuitem') : []);
const rowWith = (label: string) => rows().find((n) => JSON.stringify(n).includes(label));
const trig = (id: string) => bounds(find_test_id(id)!);

// -- rest ---------------------------------------------------------------------
check('closed at rest: triggers paint, no panel exists', panelNode() === null && text().includes('Menu actions'), true);

// -- open, structure, geometry -------------------------------------------------
await click_test_id('dm-open1');
await wait(80);
check('the trigger opens the menu with label and every row', panelNode() !== null && text().includes('Clipboard') && text().includes('Copy') && text().includes('Paste') && text().includes('Rename') && text().includes('Remove'), true);
const p = panelNode();
check('the panel root is a role=menu', p !== null && flat(p).some((n) => cp(n).role === 'menu'), true);
check('the separator paints as a hairline, not a row', rows().length === 4, true);
const t1 = trig('dm-open1');
const pb = p ? bounds(p) : null;
console.log('trigger bounds:', JSON.stringify(t1), 'panel bounds:', JSON.stringify(pb));
check('the panel hangs below and left-aligned to the trigger', pb !== null && pb.y >= t1.y + t1.height - 2 && Math.abs(pb.x - t1.x) <= 6, true);
check('row shortcuts paint', text().includes('⌘C'), true);

// -- select, and the disabled row ----------------------------------------------
await click(rowWith('Copy')!);
await wait(80);
check('choosing a row runs its onclick and closes the menu', val('fired') === 'copy' && panelNode() === null, true);
check('a select-close is not an onclose gesture', num('close1') === 0, true);
await click_test_id('dm-open1');
await wait(80);
await click(rowWith('Rename')!);
await wait(80);
check('a disabled row is inert and keeps the menu open', val('fired') === 'copy' && panelNode() !== null, true);

// -- Escape, outside press, trigger toggle, keyboard ---------------------------
press('escape');
await wait(80);
check('Escape closes and reports through onclose', panelNode() === null && num('close1') === 1, true);
await click_test_id('dm-open1');
await wait(80);
click_at(860, 500);
await wait(80);
check('an outside press closes and reports too', panelNode() === null && num('close1') === 2, true);
await click_test_id('dm-open1');
await wait(80);
await click_test_id('dm-open1');
await wait(80);
check('the trigger toggles the menu shut without an onclose call', val('open1') === 'false' && num('close1') === 2, true);
await click_test_id('dm-prog');
await wait(80);
check('bind:open from the host reveals the panel unprompted', val('open1') === 'true' && panelNode() !== null, true);
focus(rowWith('Paste')!);
press('enter');
await wait(80);
check('Enter on a focused row activates it', val('fired') === 'paste' && panelNode() === null, true);

// -- closeOnSelect={false} -------------------------------------------------------
await click_test_id('dm-open2');
await wait(80);
check('the second trigger opens its own panel', panelNode() !== null && text().includes('Pin'), true);
await click(rowWith('Pin')!);
await wait(80);
check('closeOnSelect=false runs the row and keeps the panel up', val('fired') === 'pin' && panelNode() !== null, true);
press('escape');
await wait(80);
check('the second instance reports its own closes', panelNode() === null && num('close2') === 1, true);

// -- children snippet body -------------------------------------------------------
await click_test_id('dm-open3');
await wait(80);
check('the children snippet replaces the items list', text().includes('Inside the custom body.') && rows().length === 0, true);
await click_test_id('dm-done3');
await wait(80);
check('the snippet close handle shuts the panel', panelNode() === null, true);

// -- placements and the empty boundary -------------------------------------------
await click_test_id('dm-open4');
await wait(80);
const t4 = trig('dm-open4');
const p4 = panelNode();
const pb4 = p4 ? bounds(p4) : null;
console.log('right placement trigger:', JSON.stringify(t4), 'panel:', JSON.stringify(pb4));
check('right-start hangs the panel off the trigger edge', pb4 !== null && pb4.x >= t4.x + t4.width - 2 && Math.abs(pb4.y - t4.y) <= t4.height, true);
await click(rowWith('Go east')!);
await wait(80);
check('the placed menu still selects', val('fired') === 'east' && panelNode() === null, true);
await click_test_id('dm-open5');
await wait(80);
check('an empty items list opens a label-only panel', panelNode() !== null && text().includes('Empty shelf') && rows().length === 0, true);
press('escape');
await wait(80);
check('the boundary instance closes on Escape', panelNode() === null, true);

await screenshot(new URL('./dropdown-menu-shot.png', import.meta.url).pathname);
finish('dropdown-menu-probe', 23);
