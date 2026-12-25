import '../src/lib/index.ts';
import '../src/lib/styles/ports/Tooltip.css';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TooltipProbe.svelte';

mount_headless(Probe, { width: 900, height: 620 });
await wait(60);
const text = () => all_text().join(' ');

// triggers paint
check('trigger labels', text().includes('Copy') && text().includes('Archive') && text().includes('Share'), true);
check('icon-only trigger', text().includes('G'), true);
// pinned tips paint through the primitive's anchored layer
check('pinned tip paints', text().includes('Copy the render URL'), true);
check('bottom/surface tip paints', text().includes('wrap onto several lines'), true);
check('right/end tip paints', text().includes('Right aligned tip'), true);
check('left-side tip paints', text().includes('Icon trigger'), true);
// uncontrolled stays shut until hover/focus, and `disabled` beats the force
check('hover tip hidden until hovered', !text().includes('Hover-to-reveal tip'), true);
check('disabled suppresses open', !text().includes('Never shown'), true);
check('open reported through attach', text().includes('open:true'), true);

// the close path: unpin and the tip must leave the tree
await click_text('Toggle pin');
await wait(40);
check('unpinned tip closes', !text().includes('Copy the render URL'), true);
check('close reported through attach', text().includes('open:false'), true);
// and a click that focuses the trigger opens the uncontrolled one
await click_text('Archive');
await wait(60);
check('focus opens the uncontrolled tip', text().includes('Hover-to-reveal tip'), true);

await screenshot(new URL('./tooltip-shot.png', import.meta.url).pathname);
finish('tooltip-probe', 12);
