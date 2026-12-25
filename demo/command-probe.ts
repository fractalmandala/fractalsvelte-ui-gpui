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
	click_at,
	click_text,
	click_test_id,
	focus,
	press,
	type,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CommandProbe.svelte';

mount_headless(Probe, { width: 980, height: 538 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const panel = () => find((n) => n.style?.width === 560);
const pb = () => {
	const p = panel();
	return p ? bounds(p) : null;
};

check('closed at rest: no palette chrome', !text().includes('Type a command or search') && text().includes('Open palette'), true);

// -- the trigger path --------------------------------------------------------
await click_text('Open palette');
await wait(80);
check('trigger opens the palette with groups and items', val('open') === 'true' && text().includes('Edit') && text().includes('Undo') && text().includes('Zoom in'), true);
const g = pb();
console.log('palette bounds:', JSON.stringify(g));
check(
	'the panel paints 560px wide, centred and top-hugged',
	g !== null && Math.abs(g.width - 560) <= 2 && g.y < 160 && Math.abs(g.x + g.width / 2 - 490) <= 2,
	true
);
check('the ⌘K hint and item shortcuts paint', text().includes('⌘K') && text().includes('⌘Z'), true);
check('the children footer snippet rides the open panel', text().includes('Palette footer'), true);

await click_at(6, 6);
await wait(80);
check('backdrop click closes the palette', val('open') === 'false', true);

// -- the window shortcut -----------------------------------------------------
press('cmd-k');
await wait(80);
check('the ⌘K window shortcut opens it', val('open') === 'true' && text().includes('Undo'), true);
press('escape');
await wait(80);
check('Escape closes the palette', val('open') === 'false', true);
press('cmd-k');
await wait(80);
press('cmd-k');
await wait(80);
check('the same shortcut toggles it shut', val('open') === 'false', true);

// -- typing filters; opening the field ---------------------------------------
press('cmd-k');
await wait(80);
const gp = pb()!;
click_at(Math.round(gp.x + gp.width / 2), Math.round(gp.y + 16));
await wait(60);
type('re');
await wait(80);
check('typing filters the list by label', text().includes('Redo') && !text().includes('Zoom in'), true);
check('the panel is still open while editing', val('open') === 'true', true);

// Escape must dismiss even with the caret in the search field.
press('escape');
await wait(80);
console.log('after escape while editing:', val('open'));
check('Escape closes while the search field is focused', val('open') === 'false', true);

// Reopening through the shortcut resets the draft: the full list is back.
press('cmd-k');
await wait(80);
check('the shortcut reopen resets the query', text().includes('Undo') && text().includes('Zoom in'), true);

// No match -> the empty message.
const gp2 = pb()!;
click_at(Math.round(gp2.x + gp2.width / 2), Math.round(gp2.y + 16));
await wait(60);
type('zzz');
await wait(80);
check('no match shows the empty message', text().includes('No results found.') && !text().includes('Redo'), true);

// -- choosing ----------------------------------------------------------------
// The caret is still in the field, where the ⌘K guard defers to editing; Escape is the way out.
press('escape');
await wait(80);
check('Escape closes from the empty state', val('open') === 'false', true);
press('cmd-k');
await wait(80);
check('reopening with the shortcut resets the list', text().includes('Zoom in') && text().includes('Undo'), true);
await click_test_id('command-undo');
await wait(80);
check('clicking a command runs it and closes the palette', val('picked') === 'undo' && val('open') === 'false', true);
check('the item-level onselect callback fires too', val('itemFired') === 'undo', true);

// Keyboard activation: focus an option row and press Enter.
press('cmd-k');
await wait(80);
focus(find_test_id('command-redo')!);
press('enter');
await wait(80);
check('Enter on a focused row selects it', val('picked') === 'redo' && val('open') === 'false', true);

// -- the custom-shortcut instance, no trigger ---------------------------------
check('the triggerless instance paints nothing at rest', !text().includes('Save all'), true);
press('cmd-j');
await wait(80);
check('the shortcut prop rebinds the toggle key', val('openJ') === 'true' && text().includes('Save all'), true);
const gj = pb()!;
click_at(Math.round(gj.x + gj.width / 2), Math.round(gj.y + 16));
await wait(60);
type('qq');
await wait(80);
check('the custom emptyMessage overrides the default', text().includes('Nothing matches'), true);
press('escape');
await wait(80);
check('the custom instance closes on Escape too', val('openJ') === 'false', true);

await screenshot(new URL('./command-shot.png', import.meta.url).pathname);
finish('command-probe', 23);
