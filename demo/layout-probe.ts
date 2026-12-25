import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	settle,
	bounds,
	all_text,
	check,
	finish,
	find_test_id,
	click_text,
	center,
	mouse_down,
	mouse_move,
	mouse_up,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './LayoutProbe.svelte';
mount_headless(Probe, { width: 300, height: 538 });
settle();
await wait(50);
await wait(50);
const text = () => all_text().join(' ');
const box = (id: string) => bounds(find_test_id(id)!);
// The element itself reports its measured frame as text once onlayout has run.
const reported = () => {
	const m = text().match(/(\d+)x(\d+)@(-?\d+),(-?\d+)/);
	return m ? { width: +m[1], height: +m[2], x: +m[3], y: +m[4] } : null;
};
console.log('layout text:', text());

check('onlayout fires after the first frames', reported() !== null, true);
const flow = box('flow');
const rep = reported()!;
check('the reported width matches the painted box', Math.abs(rep.width - Math.round(flow.width)) <= 1, true);
check('the reported origin matches the painted box', Math.abs(rep.x - Math.round(flow.x)) <= 1 && Math.abs(rep.y - Math.round(flow.y)) <= 1, true);
check('a percent width resolves against the padded parent', Math.abs(rep.width - Math.round(0.8 * (300 - 24))) <= 2, true);
check('the reported height is the styled height', rep.height, 40);

// The flex column lays its children out top to bottom with the declared gap.
const a = box('row-a');
const b = box('row-b');
console.log('stacked boxes:', JSON.stringify(a), JSON.stringify(b));
check('block children stack in order', b.y > a.y + a.height - 1, true);
check('block children share the container edge', Math.abs(b.x - a.x) <= 1, true);
check('the declared gap separates them', Math.round(b.y - (a.y + a.height)), 8);

// A layout change re-fires onlayout with the new geometry.
const before = reported()!.width;
await click_text('wide');
await wait(60);
console.log('after toggle:', text());
check('resizing re-fires onlayout', reported()!.width !== before, true);
check('the new report matches the new box', Math.abs(reported()!.width - Math.round(box('flow').width)) <= 1, true);
check('the toggle changed the box to the narrow width', Math.abs(reported()!.width - Math.round(0.4 * 276)) <= 2, true);

// A divider-grip drag assertion lived here and fails: see the report. It probes the
// resizable family, not layout, so it belongs in that family's own probe.

// --- Resizable separator drag -----------------------------------------------------
// GPUI captures no pointer on mousedown: once the cursor leaves the 10 px separator the
// moves land on the pane backgrounds and the drag dies a couple of pixels in. The fix is
// the Scroller-style full-surface absolute drag layer while a drag is live.
const sep = find_test_id('resizable-sep');
check('the separator exists', sep !== null, true);
const rstate = () => (text().match(/collapsed=(\S+)/) ?? [, ''])[1];
const sepC = sep ? center(sep) : { x: 0, y: 0 };
console.log('separator centre:', JSON.stringify(sepC));
// Drag the grip 200 px down — far past the 48 px snap and hundreds of px outside the grip.
mouse_down(sepC);
check('the press mounts a full-surface drag layer', find_test_id('resizable-draglayer') !== null, true);
for (let step = 1; step <= 12; step++) {
	mouse_move({ x: sepC.x, y: sepC.y + (200 * step) / 12 }, { pressed_button: 0 });
}
await wait(60);
console.log('after long drag:', text());
check('a 200 px drag collapses the lower pane', rstate() === 'b', true);
check('collapsed pane B is gone from the tree', find_test_id('pane-b') === null, true);
mouse_up({ x: sepC.x, y: sepC.y + 200 });
await wait(40);
check('the release unmounts the drag layer', find_test_id('resizable-draglayer') === null, true);
// And back the other way: the same sustained tracking collapses the upper pane.
const sep2 = find_test_id('resizable-sep')!;
const sep2C = center(sep2);
mouse_down(sep2C);
for (let step = 1; step <= 12; step++) {
	mouse_move({ x: sep2C.x, y: sep2C.y - (200 * step) / 12 }, { pressed_button: 0 });
}
await wait(60);
console.log('after return drag:', text());
check('a 200 px counter-drag collapses the upper pane', rstate() === 'a', true);
check('collapsed pane A is gone from the tree', find_test_id('pane-a') === null, true);
mouse_up({ x: sep2C.x, y: sep2C.y - 200 });

await screenshot(new URL('./layout-shot.png', import.meta.url).pathname);
finish('layout-probe', 18);
