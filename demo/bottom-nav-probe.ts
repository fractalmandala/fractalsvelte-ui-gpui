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
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './BottomNavProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(80);

function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
const textsUnder = (id: string) => collect(find_test_id(id), (n) => n.type === 'text').map((n) => n.text);
const text = () => all_text().join(' ');

check('tab labels paint', textsUnder('bnav').includes('Map Home') && textsUnder('bnav').includes('Face Me'), true);
check('badge pill paints', textsUnder('bnav').includes('2'), true);
check('every item is a button face', collect(find_test_id('bnav'), (n) => Boolean(n.events?.includes('click'))).length === 4, true);

// Active reporting: a tap moves the bindable activeId (the DOM api.md
// onActiveChange callback is absent on the port — reported divergence).
await click_text('Find Search');
await wait(60);
check('tap reports the active tab', text().includes('active=search'), true);

// Re-tapping the active tab keeps it active (no toggle-off in a nav bar).
await click_text('Find Search');
await wait(60);
check('re-tap stays active', text().includes('active=search'), true);

// A disabled tab never activates.
await click_text('Bell Alerts');
await wait(60);
check('disabled tab inert', text().includes('active=search'), true);

// Per-item `active` fallback when the bar itself has no activeId: both faces
// mount; the marking is visual (screenshot).
check('fallback-active bar paints both tabs', textsUnder('bnav2').includes('Plain One') && textsUnder('bnav2').includes('Plain Two'), true);

await screenshot(new URL('./bottom-nav-shot.png', import.meta.url).pathname);
finish('bottom-nav-probe', 7);
