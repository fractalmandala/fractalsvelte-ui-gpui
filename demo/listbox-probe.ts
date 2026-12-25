import '../src/lib/index.ts';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ListboxProbe.svelte';

console.log('---- compiled ListboxProbe ----');

mount_headless(Probe, { width: 720, height: 720 });
await wait(60);

const text = () => all_text().join(' ');

// 1. The list renders: rows, group headings, shortcut meta and the empty state.
check('listbox renders rows', text().includes('Orbit') && text().includes('Helix') && text().includes('Lissajous'), true);
check('listbox renders group heading', text().includes('Presets') && text().includes('Curves'), true);
check('listbox renders shortcut', text().includes('⌘O'), true);
check('listbox empty state', text().includes('No options'), true);

// 2. Selecting an item reports the right value.
await click_text('Orbit');
await wait(40);
check('selection reports value', text().includes('[orbit]'), true);

// 3. A disabled item is inert: clicking Helix leaves the value untouched.
await click_text('Helix');
await wait(40);
check('disabled item inert', text().includes('[orbit]') && !text().includes('[helix]'), true);

// 4. allowDeselect: a repeat activation of the selected row clears the single selection.
await click_text('Alpha');
await wait(40);
check('allowDeselect picks', text().includes('[alpha]'), true);
await click_text('Alpha');
await wait(40);
check('allowDeselect clears', text().includes('[] ['), true);

// 5. Multiple selection drives the Listbox.Value readout.
check('multi value readout', text().includes('Teal, Amber'), true);
await click_text('Violet');
await wait(40);
check('multi click replaces', text().includes('[teal+amber]') === false && text().includes('[violet]'), true);

await screenshot(new URL('./listbox-shot.png', import.meta.url).pathname);
finish('listbox-probe', 10);
