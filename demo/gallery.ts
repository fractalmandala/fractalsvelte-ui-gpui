// The live gallery window: node ../gpuix-fractalsvelte/bin/gpuix-fractalsvelte.js demo/gallery.ts
// Pass a group to land on it directly: … demo/gallery.ts forms
import { render } from '@fractaldesign/gpuix-fractalsvelte';
import Gallery from './Gallery.svelte';

const start = process.argv[2];

render(Gallery, {
	title: 'fractalsvelte-ui-gpui gallery',
	width: 1180,
	height: 900,
	props: start ? { start } : {}
});
