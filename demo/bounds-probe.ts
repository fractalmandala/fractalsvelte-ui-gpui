import '../src/lib/index.ts';
import {
	mount_headless,
	bounds,
	center,
	check,
	finish,
	find_test_id,
	all_text,
	click_text,
	wait,
	automation_tree
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './BoundsProbe.svelte';

mount_headless(Probe, { width: 720, height: 320 });
await wait(50);
const box = (id: string) => {
	const el = find_test_id(id);
	const b = el ? bounds(el) : null;
	console.log(id, JSON.stringify(b));
	return b!;
};
const text = () => all_text().join(' ');

check('every anchor has a painted frame', ['row', 'one', 'two', 'three', 'nested'].every((id) => {
	const b = box(id);
	return b && b.width > 0 && b.height > 0;
}), true);

// In a row the siblings run left to right on one line, with the declared gap.
const one = box('one');
const two = box('two');
check('row siblings sit on the same line', Math.abs(one.y - two.y) < 1, true);
check('row siblings keep their gap', Math.round(two.x - (one.x + one.width)), 8);

const three0 = box('three');

// A nested box is measured inside its parent.
const nested = box('nested');
check('the child sits inside the parent box', nested.x >= one.x && nested.y >= one.y && nested.x + nested.width <= one.x + one.width + 1 && nested.y + nested.height <= one.y + one.height + 1, true);

// center() aims at the middle of the same frame, which is what a click uses.
const c = center(find_test_id('one')!);
check('the click point is the frame centre', [Math.round(c.x), Math.round(c.y)], [Math.round(one.x + one.width / 2), Math.round(one.y + one.height / 2)]);

// The automation tree carries the same painted geometry.
const auto = automation_tree();
const walk = (n: typeof auto): { width: number } | null => {
	if (!n) return null;
	if (n.testId === 'two') return n.bounds as { width: number };
	for (const k of n.children ?? []) {
		const hit = walk(k);
		if (hit) return hit;
	}
	return null;
};
check('the automation tree reports the same width', Math.round(walk(auto)!.width), Math.round(two.width));

// Growth through state changes the measured frame, not just the style string.
await click_text('grow');
await wait(50);
console.log('after grow:', text(), JSON.stringify(box('two')));
check('the clicked control grew the box', Math.round(box('two').width), 160);
check('the grown box kept its own origin', Math.round(box('two').x), Math.round(one.x + one.width + 8));
check('growth pushes the next sibling along by the same amount', Math.round(box('three').x) - Math.round(three0.x), 80);

// An element removed from the tree has no bounds to measure.
await click_text('hide');
await wait(50);
console.log('after hide:', text());
check('the hidden branch leaves the tree', find_test_id('three') === null, true);
check('its siblings survive the removal', bounds(find_test_id('two')!).width > 0, true);
await click_text('show');
await wait(50);
check('re-rendering gives it a frame again', Math.round(box('three').height), 30);

finish('bounds', 12);
