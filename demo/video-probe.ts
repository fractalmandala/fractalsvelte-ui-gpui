import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	find_all,
	find_test_id,
	bounds,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './VideoProbe.svelte';

mount_headless(Probe, { width: 1000, height: 400 });
await wait(120);

const collect = (n: TreeNode, acc: TreeNode[] = []): TreeNode[] => {
	acc.push(n);
	for (const c of n.children ?? []) collect(c, acc);
	return acc;
};
// The wrapper is a shrink-to-content flex child; the Video root is its first div child.
const shell = (id: string): TreeNode => (find_test_id(id)!.children ?? []).find((c) => c.type === 'div') as TreeNode;
const sub = (id: string) => collect(shell(id));
const texts = (id: string) => sub(id).filter((n) => n.type === 'text').map((n) => n.text ?? '');
const has = (id: string, t: string) => texts(id).some((x) => x === t);
const imgs = (id: string) => sub(id).filter((n) => n.type === 'img').length;
const svgs = (id: string) => sub(id).filter((n) => n.type === 'svg').length;
// The play affordance is the only 28px circular overlay (bottom-right of a non-image card).
const affordance = (id: string) =>
	sub(id).some((n) => {
		if (n.type !== 'div') return false;
		try {
			const b = bounds(n);
			return Math.abs(b.width - 28) <= 1 && Math.abs(b.height - 28) <= 1;
		} catch {
			return false;
		}
	});

console.log('img counts:', JSON.stringify({ vimg: imgs('vimg'), vmp4: imgs('vmp4'), vposter: imgs('vposter'), vnoctrl: imgs('vnoctrl') }));
console.log('vmp4 texts:', JSON.stringify(texts('vmp4')));

// -- image source: the honest paint path ------------------------------------
check('an image src renders through an <img>', imgs('vimg') === 1, true);
check('the image card shows its title and caption', has('vimg', 'Image source') && has('vimg', 'GPUI shows the path through an img.'), true);
check('a resolved image paints no placeholder filename', !texts('vimg').some((t) => t.includes('.png')), true);

// -- the .mp4 degradation: framed placeholder, no player --------------------
check('a .mp4 renders no <img>', imgs('vmp4') === 0, true);
check('the placeholder reports the file name', has('vmp4', 'live-set.mp4'), true);
check('the placeholder paints a media glyph', svgs('vmp4') >= 1, true);
check('with controls on, a play affordance overlay is present', affordance('vmp4'), true);
check('no <video> element exists anywhere in the tree', find_all((n) => n.type === 'video').length === 0, true);

// -- controls prop removes the affordance -----------------------------------
check('controls={false} drops the play affordance', !affordance('vnoctrl'), true);
check('the controls-off card still shows its placeholder name', has('vnoctrl', 'clip.mov'), true);
check('the default card carries more glyphs than the controls-off one', svgs('vmp4') > svgs('vnoctrl'), true);

// -- poster overrides src for image detection -------------------------------
check('a poster image wins over a video src (paints an img)', imgs('vposter') === 1, true);
check('the poster card never shows the ignored file name', !texts('vposter').some((t) => t.includes('ignored')), true);

// -- geometry ---------------------------------------------------------------
const g = bounds(shell('vimg'));
check('the media card occupies its wrapper width and a real height', g.width >= 200 && g.height >= 80, true);

screenshot(new URL('./video-shot.png', import.meta.url).pathname);
finish('video-probe', 14);
