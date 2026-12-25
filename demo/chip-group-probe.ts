import '../src/lib/index.ts';
import '../src/lib/styles/ports/ChipGroup.css';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ChipGroupProbe.svelte';

console.log('---- compiled ChipGroupProbe ----');

mount_headless(Probe, { width: 720, height: 720 });
await wait(60);

const text = () => all_text().join(' ');

// Everything paints.
check('chips render', text().includes('Apple') && text().includes('Banana') && text().includes('Cherry') && text().includes('DurianOff'), true);
check('single group renders', text().includes('Solo One') && text().includes('Solo Two'), true);
check('disabled group renders', text().includes('Locked Chip') && text().includes('Locked Other'), true);

// Fold: maxVisible=2 shows the first two; the pre-selected chip stays in view.
check('fold hides overflow', text().includes('FoldOne') && text().includes('FoldTwo') && !text().includes('FoldThree'), true);
check('selected chip stays in fold', text().includes('FoldFour') && text().includes('+2 more'), true);

// Multiple mode: add, add, remove.
await click_text('Apple');
await wait(60);
check('add first', text().includes('g1:Apple'), true);
await click_text('Banana');
await wait(60);
check('add second', text().includes('g1:Apple+Banana'), true);
await click_text('Apple');
await wait(60);
check('remove keeps other', text().includes('g1:Banana'), true);

// Per-chip disabled is inert.
await click_text('DurianOff');
await wait(60);
check('disabled chip inert', text().includes('g1:Banana'), true);

// Single mode: replaces instead of appending, and pressing the active chip clears.
await click_text('Solo One');
await wait(60);
check('single select', text().includes('g2:One'), true);
await click_text('Solo Two');
await wait(60);
check('single replaces', text().includes('g2:Two'), true);
await click_text('Solo Two');
await wait(60);
check('single re-press clears', text().includes('g2:none'), true);

// Group-disabled: nothing toggles.
await click_text('Locked Chip');
await wait(60);
check('disabled group inert', text().includes('g3:idle'), true);

// Overflow chip expands and collapses, re-pinning the selection.
await click_text('+2 more');
await wait(60);
check('expand shows all', text().includes('FoldThree') && text().includes('FoldFive') && text().includes('Show less'), true);
await click_text('FoldFive');
await wait(60);
check('select while expanded', text().includes('g4:F4+F5'), true);
await click_text('Show less');
await wait(60);
check('collapse re-pins selection', !text().includes('FoldThree') && text().includes('FoldFour') && text().includes('FoldFive'), true);

await screenshot(new URL('./chip-group-shot.png', import.meta.url).pathname);
finish('chip-group-probe', 16);
