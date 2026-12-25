import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click,
	click_test_id,
	find_test_id,
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './StepperProbe.svelte';

mount_headless(Probe, { width: 720, height: 500 });
await wait(80);

function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
// Completed markers are <button>s once clickable; the rest are plain divs.
const markers = () => collect(find_test_id('st'), (n) => Boolean(n.events?.includes('click')));
const ordinals = () => collect(find_test_id('st'), (n) => n.type === 'text').map((n) => n.text);
const state = () => all_text().join(' ');

check('step labels paint', state().includes('Account') && state().includes('Payment'), true);
check('descriptions paint', state().includes('Sign in'), true);

// At step 1: step 0 is completed (check glyph replaces its ordinal "1"), the
// error step shows the X glyph (no ordinal "3"), current/upcoming show 2 and 4.
const o1 = ordinals();
check('completed step loses its ordinal', !o1.includes('1'), true);
check('current and upcoming keep ordinals', o1.includes('2') && o1.includes('4'), true);
check('error step shows the alert glyph, not an ordinal', !o1.includes('3'), true);
check('one completed marker is a button', markers().length === 1, true);

// Advance: the caller drives the bindable value (the DOM root's bindable
// `value`); statuses re-mark.
await click_test_id('adv');
await wait(60);
check('advance moves to step 2', state().includes('step=2'), true);
check('two completed markers now clickable', markers().length === 2, true);

// Retreat through the component's own completed-marker activation, with
// onStepClick reporting the index.
await click(markers()[0]); // step 0's bead
await wait(60);
check('retreat via marker click', state().includes('step=0 last=0'), true);

// Back at 0: nothing is completed, so no marker is a button; the current
// step's ordinal "1" is printed again.
const o2 = ordinals();
check('no completed markers at the first step', markers().length === 0, true);
check('current step regains its ordinal', o2.includes('1'), true);

// clickable={false} (the default, second instance): completed steps are not
// clickable either way.
check('non-clickable steps are inert', collect(find_test_id('stf'), (n) => Boolean(n.events?.includes('click'))).length === 0, true);

await screenshot(new URL('./stepper-shot.png', import.meta.url).pathname);
finish('stepper-probe', 12);
