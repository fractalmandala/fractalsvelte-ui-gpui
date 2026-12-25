import '../src/lib/index.ts';
import '../src/lib/styles/ports/Accordion.css';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './AccordionProbe.svelte';

mount_headless(Probe, { width: 720, height: 640 });
await wait(60);
const text = () => all_text().join(' ');

check('single headers render', text().includes('First thing') && text().includes('Second thing'), true);
check('multiple headers render', text().includes('Many-open one') && text().includes('Many-open two'), true);
check('panels closed initially', !text().includes('Alpha panel body'), true);

await click_text('First thing');
await wait(40);
check('first panel opens', text().includes('Alpha panel body'), true);
check('single value binding', text().includes('single:"one"'), true);

await click_text('Second thing');
await wait(40);
check('second panel opens', text().includes('Beta panel body'), true);
check('single mode closes first', !text().includes('Alpha panel body'), true);

await click_text('Second thing');
await wait(40);
check('collapsible closes on re-click', !text().includes('Beta panel body'), true);

await click_text('Third thing');
await wait(40);
check('disabled item stays closed', !text().includes('Gamma panel body'), true);

await click_text('Many-open one');
await wait(40);
check('multiple opens one', text().includes('Open one body'), true);
await click_text('Many-open two');
await wait(40);
check('multiple keeps both open', text().includes('Open one body') && text().includes('Open two body'), true);
check('multiple value binding', text().includes('multi:["m1","m2"]'), true);
check('onValueChange fired', text().includes('changes:3'), true);

await screenshot(new URL('./accordion-shot.png', import.meta.url).pathname);
finish('accordion-probe', 13);
