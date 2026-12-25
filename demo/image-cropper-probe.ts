import '../src/lib/index.ts';
import '../src/lib/styles/ports/ImageCropper.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	bounds,
	click_test_id,
	find_test_id,
	focus,
	mouse_down,
	mouse_move,
	mouse_up,
	press,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ImageCropperProbe.svelte';

mount_headless(Probe, { width: 980, height: 520 });
await wait(150);

const text = () => all_text().join(' ');
const num = (k: string) => parseFloat((text().match(new RegExp(`${k}=([\\d.]+)`)) ?? [, 'nan'])[1]);
const box = (id: string) => bounds(find_test_id(id)!);
const sel = () => box('ic-selection');
const img = () => box('ic-image');
const stage = () => box('ic-viewport');

/** Press at `from`, travel in `steps`, assert nothing strands, release. Manual so the drag
 *  layer can be inspected mid-gesture (the swipe-actions-probe drag idiom). */
async function dragBy(prefix: string, from: { x: number; y: number }, dx: number, dy: number, steps = 6) {
	mouse_down(from, { button: 0 });
	await wait(30);
	for (let t = 1; t <= steps; t++) {
		mouse_move({ x: from.x + (dx * t) / steps, y: from.y + (dy * t) / steps }, { pressed_button: 0 });
	}
	await wait(40);
	const s = find_test_id(`${prefix}-layer`);
	mouse_up({ x: from.x + dx, y: from.y + dy }, { button: 0 });
	await wait(60);
	return s !== null;
}
const centerOf = (id: string) => {
	const b = box(id);
	return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

console.log('mounted:', text());

// -- structure ---------------------------------------------------------------
const st = stage();
check('the 16-9 frame paints a measured stage', st.width >= 470 && Math.abs(st.height - st.width * (9 / 16)) <= 2, true);
const im = img();
check('the 2:1 image contains itself exactly in the stage', Math.abs(im.width - 480) <= 3 && Math.abs(im.height - 240) <= 3, true);
const s0 = sel();
check(
	'the selection sits at the crop fractions of the image box',
	Math.abs(s0.x - (im.x + 0.1 * im.width)) <= 2 &&
		Math.abs(s0.y - (im.y + 0.1 * im.height)) <= 2 &&
		Math.abs(s0.width - 0.8 * im.width) <= 2 &&
		Math.abs(s0.height - 0.8 * im.height) <= 2,
	true
);
const handles = ['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((c) => find_test_id(`ic-handle-${c}`));
check('all four corner handles render', handles.every((h) => h !== null), true);
const hbr = box('ic-handle-bottom-right');
const htl = box('ic-handle-top-left');
check(
	'the bottom-right handle straddles the selection corner',
	Math.abs(hbr.x + hbr.width / 2 - (s0.x + s0.width)) <= 2 && Math.abs(hbr.y + hbr.height / 2 - (s0.y + s0.height)) <= 2,
	true
);
check(
	'the top-left handle straddles the opposite corner',
	Math.abs(htl.x + htl.width / 2 - s0.x) <= 2 && Math.abs(htl.y + htl.height / 2 - s0.y) <= 2,
	true
);
const line0 = box('ic-line-0');
check('the rule-of-thirds vertical lines sit at the thirds', Math.abs(line0.x - (s0.x + s0.width / 3)) <= 2 && line0.width <= 2, true);
const bandL = box('ic-band-2');
const bandR = box('ic-band-3');
check(
	'the left scrim band runs from far outside up to the selection edge',
	bandL.x < s0.x - 500 && Math.abs(bandL.x + bandL.width - s0.x) <= 2 && Math.abs(bandL.height - s0.height) <= 2,
	true
);
check('the right scrim band starts at the selection edge', Math.abs(bandR.x - (s0.x + s0.width)) <= 2, true);
check('the readout starts at the centered 80% crop', num('cw') === 0.8 && num('cx') === 0.1, true);
check(
	'a handle carries the DOM default resize/arrow-key label',
	(handles[0] as { customProps?: Record<string, unknown> })?.customProps?.['aria-label'] ===
		'Resize crop from the top-left corner. Arrow keys resize, Shift+arrows move.',
	true
);
check(
	'the 1-1 aspect lock re-normalizes the external crop on mount',
	Math.abs(num('acw') - 0.5) <= 0.005 && Math.abs(num('ach') - 1) <= 0.005,
	true
);
check('a cropper with no src paints no image layer but keeps the selection', find_test_id('ic-nosrc-image') === null && find_test_id('ic-nosrc-selection') !== null, true);
const ns = box('ic-nosrc-viewport');
check('the height step replaces the aspect frame (h-lg = 32px)', Math.abs(ns.height - 32) <= 2, true);
const rim = box('ic-rotate-image');
check('rotate=90 swaps the fit box for the rotated view', rim.height > rim.width * 1.6, true);
check('the scrimless instance paints no bands', find_test_id('ic-aspect-band-0') === null, true);

// -- moving the crop by dragging the selection --------------------------------
const before = sel();
const armedMove = await dragBy('ic', centerOf('ic-selection'), 20, 12);
console.log('after the move drag:', text());
check('the window-wide drag layer arms mid-drag', armedMove, true);
check(
	'the selection travels 1:1 with the pointer',
	Math.abs(sel().x - (before.x + 20)) <= 2 && Math.abs(sel().y - (before.y + 12)) <= 2,
	true
);
check('crop fractions follow the drag', Math.abs(num('cx') - (0.1 + 20 / 480)) <= 0.01 && Math.abs(num('cy') - (0.1 + 12 / 240)) <= 0.01, true);
check('the layer is gone once the drag is released', find_test_id('ic-layer') === null, true);

// -- resizing through the bottom-right corner ---------------------------------
const hbr0 = box('ic-handle-bottom-right');
await dragBy('ic', { x: hbr0.x + hbr0.width / 2, y: hbr0.y + hbr0.height / 2 }, 24, 24);
console.log('after the br resize:', text());
check('the br drag grows the crop (width 0.85, height clamped to the bound)', Math.abs(num('cw') - 0.85) <= 0.015 && Math.abs(num('ch') - 0.85) <= 0.015, true);
check('resizing through br leaves x/y anchored', Math.abs(num('cx') - (0.1 + 20 / 480)) <= 0.005, true);

// -- resizing through the top-left corner, and the bounds clamp ---------------
await dragBy('ic', centerOf('ic-handle-top-left'), -24, -24);
console.log('after the tl resize:', text());
check('the tl drag grows the crop from the anchored bottom-right', Math.abs(num('cw') - 0.9) <= 0.015 && Math.abs(num('ch') - 0.95) <= 0.015, true);
check('and moves x/y the same amount', Math.abs(num('cx') - 0.0917) <= 0.015 && Math.abs(num('cy') - 0.05) <= 0.015, true);
await dragBy('ic', centerOf('ic-handle-bottom-right'), 200, 200);
console.log('after the runaway br drag:', text());
check('a drag past the image edge clamps: x+w and y+h stay <= 1', num('cx') + num('cw') <= 1.01 && num('cy') + num('ch') <= 1.01, true);
await dragBy('ic', centerOf('ic-handle-top-left'), 300, 250);
console.log('after the collapsed tl drag:', text());
check('the height clamps at minSize, not below', num('ch') >= 0.049 && num('ch') <= 0.06, true);
check('the width honours the same floor', num('cw') >= 0.049, true);

// -- a press that never travels is a click, not a drag ------------------------
const cBefore = [num('cx'), num('cy'), num('cw'), num('ch')];
mouse_down(centerOf('ic-selection'), { button: 0 });
await wait(30);
const armedClick = find_test_id('ic-layer') !== null;
mouse_up(centerOf('ic-selection'), { button: 0 });
await wait(40);
check('a press and release with no travel never arms the layer', !armedClick && find_test_id('ic-layer') === null, true);
check('and leaves the crop untouched', [num('cx'), num('cy'), num('cw'), num('ch')].every((v, i) => Math.abs(v - cBefore[i]) < 0.001), true);

// -- external writes are re-normalized ----------------------------------------
click_test_id('ic-set-external');
await wait(80);
console.log('after the external out-of-bounds write:', text());
check('an external crop is clamped back inside the image', Math.abs(num('cx') - 0.2) <= 0.005 && Math.abs(num('cy') - 0.2) <= 0.005 && Math.abs(num('cw') - 0.8) <= 0.005, true);
const im2 = img();
const s2 = sel();
check('the selection box follows the written fractions', Math.abs(s2.x - (im2.x + 0.2 * im2.width)) <= 2 && Math.abs(s2.width - 0.8 * im2.width) <= 2, true);

// -- keyboard operation on the handle buttons ---------------------------------
focus(find_test_id('ic-handle-top-left')!);
press('left');
await wait(60);
console.log('after ArrowLeft on the tl handle:', text());
check('a plain arrow resizes through that corner', Math.abs(num('cw') - 0.82) <= 0.005, true);
check('and slides x the same step', Math.abs(num('cx') - 0.18) <= 0.005, true);
press('up');
await wait(60);
check('the up arrow resizes the height through the corner', Math.abs(num('ch') - 0.82) <= 0.005 && Math.abs(num('cy') - 0.18) <= 0.005, true);
press('shift-left');
await wait(60);
console.log('after Shift+ArrowLeft:', text());
check('Shift+arrow nudges the whole rectangle', Math.abs(num('cx') - 0.16) <= 0.005 && Math.abs(num('cw') - 0.82) <= 0.005, true);
press('shift-up');
await wait(60);
check('and never changes its size', Math.abs(num('cy') - 0.16) <= 0.005 && Math.abs(num('ch') - 0.82) <= 0.005, true);

// -- pan on the zoomed stage ---------------------------------------------------
// The zoomed bitmap's own layout rect is capped to the stage by GPUI, so the fit is
// asserted through the selection, whose px geometry is derived from the full image box.
const zst = box('ic-zoom-viewport');
const zsel = box('ic-zoom-selection');
const zfit = zsel.width / 0.3;
check('zoom 2 fits the image at twice the contained size', Math.abs(zfit - 2 * zst.width) <= 6, true);
const zx0 = box('ic-zoom-image').x;
await dragBy('ic-zoom', { x: zst.x + 30, y: zst.y + 50 }, 40, 0);
console.log('after the pan drag:', text());
check('panning on bare stage moves the image 1:1', Math.abs(box('ic-zoom-image').x - (zx0 + 40)) <= 2, true);
const zst2 = box('ic-zoom-viewport');
await dragBy('ic-zoom', { x: zst2.x + 30, y: zst2.y + 50 }, -500, 0);
const zs1 = box('ic-zoom-selection').x;
await dragBy('ic-zoom', { x: zst2.x + 30, y: zst2.y + 50 }, -200, 0);
check('the pan clamps so the image never uncovers the stage', Math.abs(box('ic-zoom-selection').x - zs1) <= 2, true);
check('panning never touches the zoom or the crop', num('zoom') === 2 && Math.abs(num('zcx') - 0.6) <= 0.005, true);

// -- disabled ------------------------------------------------------------------
const dBefore = [num('dcw'), num('dch')];
const armedDisabled = await dragBy('ic-disabled', centerOf('ic-disabled-selection'), 60, 30);
console.log('after the disabled drag:', text());
check('a disabled cropper ignores the drag', Math.abs(num('dcw') - dBefore[0]) < 0.001 && Math.abs(num('dch') - dBefore[1]) < 0.001, true);
check('and never arms a drag layer', !armedDisabled && find_test_id('ic-disabled-layer') === null, true);
focus(find_test_id('ic-disabled-handle-bottom-right')!);
press('right');
await wait(60);
check('a disabled handle ignores the keyboard too', Math.abs(num('dcw') - dBefore[0]) < 0.001, true);

// -- the aspect lock through a drag ---------------------------------------------
await dragBy('ic-aspect', centerOf('ic-aspect-handle-top-left'), 20, 20);
console.log('after the aspect-lock drag:', text());
check('the locked drag keeps the exported ratio', Math.abs(num('ach') - 2 * num('acw')) <= 0.02, true);
check('and the width really moved', Math.abs(num('acw') - 0.4) <= 0.03, true);

// -- the src-less stage still drags ----------------------------------------------
const nsSel0 = box('ic-nosrc-selection');
await dragBy('ic-nosrc', centerOf('ic-nosrc-selection'), 10, 0);
check('the no-src stage keeps the move gesture alive', box('ic-nosrc-selection').x > nsSel0.x + 1, true);

// Painted children must not eat the stage: a press landing on a scrim band pans the image.
// (Tried on the zoomed stage, where a pan has visible travel.)
const zband = box('ic-zoom-band-2');
const zst3 = box('ic-zoom-viewport');
const zi0 = box('ic-zoom-image').x;
mouse_down({ x: zst3.x + 20, y: zst3.y + 40 }, { button: 0 });
await wait(30);
for (let t = 1; t <= 6; t++) mouse_move({ x: zst3.x + 20 + t * 6, y: zst3.y + 40 }, { pressed_button: 0 });
await wait(40);
mouse_up({ x: zst3.x + 56, y: zst3.y + 40 }, { button: 0 });
await wait(60);
check(
	'the press point was inside the left scrim band and the image still panned',
	zband.x <= zst3.x + 20 && zst3.x + 20 <= zband.x + zband.width && box('ic-zoom-image').x - zi0 >= 20,
	true
);

await screenshot(new URL('./image-cropper-shot.png', import.meta.url).pathname);
finish('image-cropper-probe', 47);
