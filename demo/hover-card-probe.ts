import '../src/lib/index.ts';
import '../src/lib/styles/ports/HoverCard.css';
import '../src/lib/styles/ports/Popover.css';
import '../src/lib/styles/ports/Tooltip.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	hover,
	find_text,
	press
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './HoverCardProbe.svelte';

mount_headless(Probe, { width: 900, height: 620 });
await wait(60);
const text = () => all_text().join(' ');

// closed state: the uncontrolled card is not in the tree at all
check('trigger labels', text().includes('byline link') && text().includes('Pinned card') && text().includes('Press card'), true);
check('hover card closed', !text().includes('Posts mandelbrot frames'), true);
check('disabled card never paints', !text().includes('Locked card body'), true);
check('press card closed', !text().includes('Press card body'), true);
check('forced card painted', text().includes('Pinned card body') && text().includes('Close card'), true);

// the built-in HoverCard.Close, pressed inside the anchored layer
await click_text('Close card');
await wait(60);
check('close button unpins', !text().includes('Pinned card body'), true);

// press mode (DOM openOnHover={false}) then Escape
await click_text('Press card');
await wait(80);
check('press opens the card', text().includes('Press card body'), true);
press('escape');
await wait(80);
check('escape settles the card', !text().includes('Press card body'), true);

// the family's own path: hover opens after openDelay, leaving closes after the primitive's grace
hover(find_text('byline link'));
await wait(140);
check('hover opens', text().includes('Posts mandelbrot frames'), true);
check('open reported through attach', text().includes('state open:true'), true);
await screenshot(new URL('./hover-card-open-shot.png', import.meta.url).pathname);

hover({ x: 780, y: 560 });
await wait(200);
check('pointer leave closes', !text().includes('Posts mandelbrot frames'), true);
check('close reported through attach', text().includes('state open:false'), true);

// and the force channel still wins over the pointer
await click_text('Toggle pin');
await wait(80);
check('repinned card paints', text().includes('Pinned card body'), true);

await screenshot(new URL('./hover-card-shot.png', import.meta.url).pathname);
finish('hover-card-probe', 13);
