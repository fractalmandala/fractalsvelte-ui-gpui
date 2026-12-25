import '../src/lib/index.ts';
import '../src/lib/styles/ports/Toggle.css';
import '../src/lib/styles/ports/ToggleGroup.css';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ToggleProbe.svelte';

console.log('---- compiled ToggleProbe ----');

mount_headless(Probe, { width: 720, height: 720 });
await wait(60);

const text = () => all_text().join(' ');

// Both families render.
check('toggle renders', text().includes('Sound FX'), true);
check('toggle tone renders', text().includes('Loud Mode'), true);
check('toggle group single renders', text().includes('Center Point'), true);
check('toggle group multiple renders', text().includes('Dec Bold'), true);

// Single toggle: press fires onPressedChange, unpress too.
await click_text('Sound FX');
await wait(60);
check('toggle press callback', text().includes('tg:on'), true);
await click_text('Sound FX');
await wait(60);
check('toggle unpress callback', text().includes('tg:off'), true);

// Disabled toggle stays inert.
await click_text('Locked Tool');
await wait(60);
check('disabled toggle inert', text().includes('tg:off'), true);

// Single group: select, then deselect.
await click_text('Center Point');
await wait(60);
check('single group select', text().includes('sg:center'), true);
await click_text('Center Point');
await wait(60);
check('single group deselect', text().includes('sg:none'), true);

// Disabled group item is inert.
await click_text('Edge Left');
await wait(60);
check('single group first item', text().includes('sg:left'), true);
await click_text('Edge Right');
await wait(60);
check('group disabled item inert', text().includes('sg:left'), true);

// Multiple group: accumulate, then toggle one off.
await click_text('Dec Bold');
await wait(60);
check('multiple group first', text().includes('mg:bee'), true);
await click_text('Dec Italic');
await wait(60);
check('multiple group second', text().includes('mg:bee+eye'), true);
await click_text('Dec Bold');
await wait(60);
check('multiple group toggle off', text().includes('mg:eye'), true);

await screenshot(new URL('./toggle-shot.png', import.meta.url).pathname);
finish('toggle-probe', 14);
