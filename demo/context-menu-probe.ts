import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_test_id,
	click
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ContextMenuProbe.svelte';

mount_headless(Probe, { width: 480, height: 360 });
await wait(80);

const text = () => all_text().join(' ');
console.log('context-menu probe:', text());

check('region paints', text().includes('Region'), true);
check('menu closed at rest', !text().includes('Rename thing'), true);

// The visible target of the region is the painted box child. GPUI hands the
// pointer to the deepest hit element and does not bubble, so without
// hitbox="self" on the wrapper the right-click died on the box and the menu
// never opened, nor did a left-click inside the region close it.
const box = find_test_id('region-box')!;
await click(box, { button: 2 });
await wait(80);
check('right-click through the box opens the menu', text().includes('Rename thing'), true);

await click(box);
await wait(80);
check('left-click through the box closes the menu', !text().includes('Rename thing'), true);

finish('context-menu-probe', 4);
