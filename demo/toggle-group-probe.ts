import '../src/lib/index.ts';
import '../src/lib/styles/ports/ToggleGroup.css';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ToggleGroupProbe.svelte';

mount_headless(Probe, { width: 720, height: 480 });
await wait(80);
const text = () => all_text().join(' ');

check('both groups paint', text().includes('Bold One') && text().includes('Italic Multi'), true);
check('single starts empty (api.md default "")', text().includes('sg:none'), true);
check('multiple starts empty (api.md default [])', text().includes('mg:none'), true);

// Single: selecting one item replaces the other (one active value, not a set).
await click_text('Bold One');
await wait(60);
check('single selects', text().includes('sg:b'), true);
await click_text('Italic One');
await wait(60);
check('single replaces, never accumulates', text().includes('sg:i') && !text().includes('sg:b+i'), true);
// Bits/Radix toggle semantics: pressing the pressed item unsets it.
await click_text('Italic One');
await wait(60);
check('single deselects the pressed item', text().includes('sg:none'), true);

// Multiple: values accumulate into the array, and one press removes only its own.
await click_text('Bold Multi');
await wait(60);
check('multiple selects first', text().includes('mg:b'), true);
await click_text('Italic Multi');
await wait(60);
check('multiple accumulates where single replaced', text().includes('mg:b+i'), true);
await click_text('Bold Multi');
await wait(60);
check('multiple removes only the pressed value', text().includes('mg:i'), true);

// Per-item disabled is inert in both modes.
await click_text('Under One');
await click_text('Under Multi');
await wait(60);
check('disabled items inert', text().includes('sg:none') && text().includes('mg:i'), true);

// Group disabled: nothing fires at all.
await click_text('Locked Item');
await wait(60);
check('disabled group inert', text().includes('frozen=x'), true);

await screenshot(new URL('./toggle-group-shot.png', import.meta.url).pathname);
finish('toggle-group-probe', 11);
