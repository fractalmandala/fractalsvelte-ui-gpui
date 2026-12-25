// `../src/lib/index.ts` is the house idiom for registering the canonical sheets; the barrel is live
// again now sibling lanes landed. ScrollArea itself is imported by path in ScrollAreaProbe.svelte
// because this family's barrel export line belongs to the orchestrator.
import '../src/lib/index.ts';
import '../src/lib/styles/ports/ScrollArea.css';
import { mount_headless, screenshot, check, finish, all_text, wait, wheel, find, find_text, find_all, bounds } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ScrollAreaProbe.svelte';

mount_headless(Probe, { width: 720, height: 540 });
await wait(60);

const tree = () => all_text().join(' ');
const col_of = (id: string) => {
	const n = find((x) => x.testId === id);
	return n ? bounds(n) : null;
};
const b_of = (text: string) => {
	const n = find_text(text);
	return n ? bounds(n) : null;
};
// GPUI's text dumps report clipped nodes, so the clipping proof is geometric: the marker's laid-out
// y sits at/below the scroll band's bottom edge until a wheel event moves the primitive's offset.
const below = (m: { y: number; height: number } | null, col: { y: number; height: number } | null) =>
	!!m && !!col && m.y >= col.y + col.height - 1;

check('probe paints', tree().includes('ScrollArea probe'), true);

const sa = col_of('sa');
check('viewport keeps its px height (no zero size)', !!sa && sa.height >= 160 && sa.width > 0, true);

const thumb = find((x) => x.testId === 'sa-thumb');
check('overflow draws a draggable thumb', !!thumb && bounds(thumb).height >= 24, true);

const omega0 = b_of('MARKER-BOTTOM-OMEGA');
check('clipped bottom marker sits below the fold', below(omega0, sa), true);

const sb = col_of('sb');
const far0 = b_of('MARKER-LOCKED-FAR');
check('never-instance clips too', below(far0, sb), true);

check('type=always mounts the track channel once', find_all((n) => n.testId === 'fsui-scrollarea-track').length === 1, true);
check('always instance paints content', tree().includes('MARKER-ALWAYS-VISIBLE'), true);

// Wheel over an in-view marker drives the Scroller primitive's own scroll position.
// The anchor point is captured once; after scrolling the old anchor leaves the fold.
if (omega0 && sa) {
	const anchor = b_of('MARKER-TOP-ALPHA')!;
	const pt = { x: anchor.x + anchor.width / 2, y: anchor.y + anchor.height / 2 };
	for (let i = 0; i < 3; i++) {
		wheel(pt, 0, -400);
		await wait(60);
	}
	check('wheel scroll reveals the bottom marker', !below(b_of('MARKER-BOTTOM-OMEGA'), col_of('sa')), true);

	for (let i = 0; i < 4; i++) {
		wheel(pt, 0, 400);
		await wait(60);
	}
	check('wheel back to top re-folds it', below(b_of('MARKER-BOTTOM-OMEGA'), col_of('sa')), true);
} else {
	check('wheel scroll reveals the bottom marker', false, true);
	check('wheel back to top re-folds it', false, true);
}

const near = b_of('MARKER-LOCKED-NEAR');
if (near) {
	const pt = { x: near.x + near.width / 2, y: near.y + near.height / 2 };
	for (let i = 0; i < 3; i++) {
		wheel(pt, 0, -400);
		await wait(60);
	}
}
check('scrollbars=never never reveals', below(b_of('MARKER-LOCKED-FAR'), col_of('sb')), true);

await screenshot(new URL('./scroll-area-shot.png', import.meta.url).pathname);
finish('scroll-area-probe', 10);
