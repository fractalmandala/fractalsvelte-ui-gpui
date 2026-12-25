import '../src/lib/index.ts';
import '../src/lib/styles/ports/RadioGroup.css';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text, bounds, find_text, click_at, find_all, focus, press } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './RadioGroupProbe.svelte';

console.log('---- compiled RadioGroupProbe ----');

mount_headless(Probe, { width: 720, height: 720 });
await wait(60);

const text = () => all_text().join(' ');

// Everything paints.
check('items render', text().includes('Size Small') && text().includes('Size Medium') && text().includes('Size Large') && text().includes('Size XLarge'), true);
check('readonly items render', text().includes('Roast Coffee') && text().includes('Roast Tea'), true);
check('disabled group renders', text().includes('Locked Alpha') && text().includes('Locked Beta'), true);
check('horizontal group renders', text().includes('Horiz Left') && text().includes('Horiz Right'), true);
check('initial selection shown', text().includes('now:Medium'), true);

// Select: onchange payload arrives.
await click_text('Size Small');
await wait(60);
check('select payload', text().includes('rg:Small#1 now:Small'), true);

// Re-click the selected radio: stays selected, fires nothing (radio semantics).
await click_text('Size Small');
await wait(60);
check('re-click keeps selection', text().includes('rg:Small#1 now:Small'), true);

// One at a time: selecting another item moves the selection.
await click_text('Size Large');
await wait(60);
check('one selection at a time', text().includes('rg:Large#2 now:Large'), true);

// Disabled item is inert: no event, no change.
await click_text('Size XLarge');
await wait(60);
check('disabled item inert', text().includes('rg:Large#2 now:Large'), true);

// Readonly group: focus allowed, changes blocked.
await click_text('Roast Tea');
await wait(60);
check('readonly blocks changes', text().includes('rb:idle#0'), true);

// Group-disabled: nothing moves.
await click_text('Locked Beta');
await wait(60);
check('disabled group inert', text().includes('rc:idle'), true);

// Horizontal group is selectable too.
await click_text('Horiz Right');
await wait(60);
check('horizontal select', text().includes('hd:hr'), true);

// The drawn radio box sits left of the label; without hitbox="self" on the
// row this painted div swallows the click and select() never runs.
const medium = bounds(find_text('Size Medium')!);
await click_at(medium.x - 14, medium.y + medium.height / 2);
await wait(60);
check('radio box click selects', text().includes('now:Medium'), true);

// Keyboard: items are `div role="radio"`, not the renderer's `<button>` alias, so the pick has to ride
// the item's own Enter/Space handler.
const radios = find_all((n) => n.type === 'div' && (n.customProps as Record<string, unknown> | undefined)?.role === 'radio');
check('every radio item is its own tab stop', radios.length >= 3, true);
const small = radios.find((n) => JSON.stringify(n).includes('Size Small'));
focus(small!);
await wait(30);
press('space');
await wait(60);
check('Space selects the focused radio', text().includes('now:Small'), true);
const tea = radios.find((n) => JSON.stringify(n).includes('Roast Tea'));
focus(tea!);
await wait(30);
press('enter');
await wait(60);
check('a key cannot bypass readonly', text().includes('rb:idle#0'), true);

await screenshot(new URL('./radio-group-shot.png', import.meta.url).pathname);
finish('radio-group-probe', 16);
