import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	find_test_id,
	find_text,
	bounds
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './AspectRatioProbe.svelte';

mount_headless(Probe, { width: 720, height: 540 });
await wait(60);

function box(id: string) {
	const node = find_test_id(id);
	return node ? bounds(node) : null;
}
const near = (a: number, b: number, tol = 0.06) => Number.isFinite(a) && Math.abs(a - b) < tol;
const text = () => all_text().join(' ');

// 1. Arbitrary numeric ratios measure back from the rendered bounds.
const b1 = box('ar1');
check('aspect-ratio default 1 width resolved', !!b1 && b1.width >= 140, true);
check('aspect-ratio default 1 measured', b1 && near(b1.width / b1.height, 1), true);
const b169 = box('ar169');
check('aspect-ratio 16/9 measured', b169 && near(b169.width / b169.height, 16 / 9), true);
const btall = box('artall');
check('aspect-ratio 0.6 (portrait) measured', btall && near(btall.width / btall.height, 0.6), true);

// 2. Children render inside the locked box.
const marker = find_text('ARWIDE');
check(
	'media renders inside aspect box',
	!!(b169 && marker) &&
		bounds(marker).x >= b169.x - 1 &&
		bounds(marker).y >= b169.y - 1 &&
		bounds(marker).y + bounds(marker).height <= b169.y + b169.height + 1,
	true
);
check('all markers paint', text().includes('ARSQUARE') && text().includes('ARTALL'), true);

// 3. Ratio changes reactively through the prop.
check('dyn box starts square', near((() => { const b = box('ardyn'); return b ? b.width / b.height : NaN; })(), 1), true);
await click_text('Stretch ratio');
await wait(60);
const bdyn = box('ardyn');
check('dyn box becomes 3:1 after click', !!bdyn && near(bdyn.width / bdyn.height, 3), true);

await screenshot(new URL('./aspect-ratio-shot.png', import.meta.url).pathname);
finish('aspect-ratio-probe', 8);
