// Scratch walk of the display gallery page: mount the Gallery at `display`, screenshot the
// viewport, wheel down, repeat, so every family section can be eyeballed. Run from package root:
//   node ../gpuix-fractalsvelte/bin/gpuix-fractalsvelte.js demo/display-shot.ts
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount_headless, wait, screenshot, wheel, painted, finish } from '@fractaldesign/gpuix-fractalsvelte/test';
import Gallery from './display-shot-wrapper.svelte';

const HERE = path.dirname(fileURLToPath(import.meta.url));

mount_headless(Gallery, { props: { start: 'display' }, width: 1100, height: 900 });
await wait(120);
console.log('TEXTS:', JSON.stringify(painted()));

for (let i = 0; i < 10; i++) {
	wheel({ x: 600, y: 500 }, 0, -560);
	await wait(90);
	await screenshot(path.join(HERE, 'gallery', `display-${i}.png`));
}
finish('display-shot', 0);
