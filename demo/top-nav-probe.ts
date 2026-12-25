import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	settle,
	check,
	finish,
	all_text,
	wait,
	click_text,
	find_text,
	element_of,
	find_test_id,
	bounds
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TopNavProbe.svelte';

mount_headless(Probe, { width: 720, height: 320 });
settle();
await wait(60);
const text = () => all_text().join(' ');
const box = (id: string) => {
	const n = find_test_id(id);
	return n ? bounds(n) : null;
};

check('nav labels paint', text().includes('Home') && text().includes('Docs') && text().includes('Pro'), true);
check('badge paints', text().includes('2'), true);

// Clicking an entry moves the bindable activeId.
await click_text('Blog');
await wait(40);
check('click activates entry', text().includes('active=blog'), true);
// A disabled entry stays inert.
await click_text('Locked');
await wait(40);
check('disabled entry inert', text().includes('active=blog'), true);

// --- the underline rule -----------------------------------------------------------
// Reported defect: the active underline button carried an inline `border-bottom: 2px solid`,
// which GPUI paints as a FULL border box (see demo/top-nav-before-shot.png), not a single edge.
// The port expresses the underline as its own hairline div (ports/TopNav.css recipe); assert it
// is a thin wide rule sitting under the active label, not a box around it.
const rule = find_test_id('topnav-underline-blog');
check('the active underline is its own element', rule !== null, true);
if (rule) {
	const rb = bounds(rule);
	const label = element_of('Blog');
	const lb = label ? bounds(label) : null;
	console.log('rule box:', JSON.stringify(rb), 'label box:', JSON.stringify(lb));
	check('the underline is a hairline (height <= 3px)', rb.height > 0 && rb.height <= 3, true);
	check('the underline spans the label', rb.width >= (lb ? Math.min(lb.width, 40) : 20), true);
	check(
		'the underline sits under the label',
		lb !== null && rb.y >= lb.y + lb.height - 2,
		true
	);
} else {
	// Red before the fix: no such element exists while the border-bottom paints a box.
	check('the underline is a hairline (height <= 3px)', false, true);
	check('the underline spans the label', false, true);
	check('the underline sits under the label', false, true);
}
await screenshot(new URL('./top-nav-before-shot.png', import.meta.url).pathname);

// The underline follows the active entry after a switch.
await click_text('Home');
await wait(40);
check(
	'underline follows the new active entry',
	find_test_id('topnav-underline-home') !== null && find_test_id('topnav-underline-blog') === null,
	true
);

// Pills variant: the active entry carries a fill (secondary class), no underline rule.
check('pills variant paints no underline', find_text('Docs') !== null && find_test_id('topnav-underline-docs') === null, true);

await screenshot(new URL('./top-nav-shot.png', import.meta.url).pathname);
finish('top-nav-probe', 10);
