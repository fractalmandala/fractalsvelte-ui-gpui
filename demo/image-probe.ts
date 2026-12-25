import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	bounds,
	find_test_id,
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ImageProbe.svelte';

mount_headless(Probe, { width: 720, height: 520 });
await wait(120);

function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
const textsUnder = (id: string) => collect(find_test_id(id), (n) => n.type === 'text').map((n) => n.text);
const imgsUnder = (id: string) => collect(find_test_id(id), (n) => n.type === 'img');

// Fallback when the source is missing (api.md Image.Root: "when absent the
// placeholder state renders instead of an img", alt doubles as the label).
check('missing src paints the placeholder with the alt label', textsUnder('ph').includes('Missing Art'), true);
const pbox = collect(find_test_id('ph'), (n) => n.type === 'div')[1] ?? null;
const pb = pbox ? bounds(pbox) : null;
check('placeholder honours the width/height box', pb !== null && Math.abs(pb.width - 240) < 8 && Math.abs(pb.height - 120) < 8, true);

// Custom placeholder snippet replaces the alt label (api.md `fallback` prop;
// the port names it `placeholder` — reported as a naming divergence).
const cusTexts = textsUnder('cus');
check('custom placeholder snippet renders', cusTexts.includes('Custom Frame'), true);
check('custom placeholder suppresses the alt label', !cusTexts.includes('Hidden Alt'), true);

// No alt, no snippet: the port's default label is 'no image'
// (Image.svelte:47). The DOM fallback slot is empty by default — cosmetic
// divergence noted, not gated.
check('empty alt falls back to the default label', textsUnder('nalt').includes('no image'), true);

// With a src the port renders an img node sized by its style box instead
// (GPUI sizes images by style, not intrinsic ratio — Image.svelte:40).
check('src renders an img node, not the placeholder', imgsUnder('im').length === 1 && !textsUnder('im').includes('Dot'), true);
const ib = bounds(imgsUnder('im')[0]!);
check('img honours the width/height box', Math.abs(ib.width - 220) < 8 && Math.abs(ib.height - 110) < 8, true);

// Divergence (reported, not gated): the DOM ImageRoot wires onload/onerror and
// shows the fallback "while there is no image or loading failed"
// (fractalsvelte-ui image/ImageRoot.svelte:78-79, api.md line 16). The GPUI
// port branches only on src truthiness (display/Image.svelte:39), so a present
// but unreadable src renders a bare img box with no fallback state, and no
// onload/onerror/onLoad/onError channel is exposed at all. Likewise the api.md
// `frame`, `lazy` and `ref` props are unported.

// The deprecated Img alias re-exports the same component (components/index.ts:163).
check('Img alias still shows the fallback', textsUnder('al').includes('Alias Frame'), true);

await screenshot(new URL('./image-shot.png', import.meta.url).pathname);
finish('image-probe', 8);
