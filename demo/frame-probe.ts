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
import Probe from './FrameProbe.svelte';

mount_headless(Probe, { width: 720, height: 540 });
await wait(60);

/** Measured width/height of a testid anchor; NaN if the node is missing. */
function box(id: string) {
	const node = find_test_id(id);
	if (!node) return null;
	return bounds(node);
}
function ratioOf(id: string) {
	const b = box(id);
	return b ? b.width / b.height : NaN;
}
const near = (a: number, b: number, tol = 0.06) => Number.isFinite(a) && Math.abs(a - b) < tol;

const text = () => all_text().join(' ');

// 1. Ratio boxes measure ratio-appropriate against their px-wide parents.
const b169 = box('f169');
check('frame 16-9 width resolved', !!b169 && b169.width >= 150, true);
check('frame 16-9 measured ratio', b169 && near(b169.width / b169.height, 16 / 9), true);
check('frame 1-1 measured ratio', near(ratioOf('f11'), 1), true);
check('frame 9-16 measured ratio', near(ratioOf('f916'), 9 / 16), true);
check('frame 4-3 measured ratio', near(ratioOf('f43'), 4 / 3), true);

// 2. Children render inside the ratio box (geometry, not just text presence).
const m169 = find_text('MEDIA169');
check(
	'media renders inside ratio frame',
	!!(b169 && m169) &&
		bounds(m169).x >= b169.x - 1 &&
		bounds(m169).y >= b169.y - 1 &&
		bounds(m169).y + bounds(m169).height <= b169.y + b169.height + 1,
	true
);

// 3. pad-md insets the media region from the frame edge.
const b43 = box('f43');
const mpad = find_text('PADMED');
check(
	'pad-md insets media',
	!!(b43 && mpad) && bounds(mpad).x >= b43.x + 10,
	true
);

// 4. Free-height frame sizes to content and paints the caption bar.
const bfree = box('ffree');
check('free-height frame has size', !!bfree && bfree.width >= 200 && bfree.height >= 40, true);
check('caption title paints', text().includes('Frame title'), true);
check('caption text paints', text().includes('Hand-rolled surface'), true);
const btitle = find_text('Frame title');
const body = find_text('FREEBODY');
check(
	'caption sits under the media body',
	!!(bfree && btitle && body) && bounds(btitle).y >= bounds(body).y,
	true
);
check(
	'caption xcenter centres the title',
	!!(bfree && btitle) &&
		Math.abs(bounds(btitle).x + bounds(btitle).width / 2 - (bfree.x + bfree.width / 2)) < 8,
	true
);

// 5. Ratio swaps reactively through the prop (first measured pass is pre-click).
check('dyn frame starts at 2-3', near(ratioOf('fdyn'), 2 / 3), true);
await click_text('Swap ratio');
await wait(60);
check('dyn frame becomes 3-2 after click', near(ratioOf('fdyn'), 3 / 2), true);

await screenshot(new URL('./frame-shot.png', import.meta.url).pathname);
finish('frame-probe', 14);
