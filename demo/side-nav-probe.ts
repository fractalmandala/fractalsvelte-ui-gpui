import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	click_test_id,
	find_test_id,
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SideNavProbe.svelte';

mount_headless(Probe, { width: 720, height: 500 });
await wait(80);

function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
const textsUnder = (id: string) => collect(find_test_id(id), (n) => n.type === 'text').map((n) => n.text);
const text = () => all_text().join(' ');

check('item labels paint', textsUnder('nav').includes('House Entry') && textsUnder('nav').includes('Bin Trash'), true);
check('group heading paints', textsUnder('nav').includes('Main'), true);
check('badge paints', textsUnder('nav').includes('4'), true);

// Active reporting: clicking an item sets the bindable activeId (the DOM
// api.md onActiveChange channel is absent on the port; the bindable is the
// only report path — reported as a divergence).
await click_text('Drawer Files');
await wait(60);
check('click reports the active item', text().includes('active=files'), true);

// A disabled item never takes activation.
await click_text('Bin Trash');
await wait(60);
check('disabled item inert', text().includes('active=files'), true);

// Collapse: the icon rail drops labels, badges and group headings
// (api.md SideNav.Root collapsed; GPUI has no tooltips to keep labels announced).
await click_test_id('fold');
await wait(60);
const folded = textsUnder('nav');
check('collapse hides labels', !folded.includes('House Entry'), true);
check('collapse hides badges', !folded.includes('4'), true);
check('collapse hides group headings', !folded.includes('Main'), true);
check('collapse is reported', text().includes('collapsed=true'), true);

// Unfolding restores them.
await click_test_id('fold');
await wait(60);
check('unfold restores the labels', textsUnder('nav').includes('Drawer Files'), true);

// Per-item `active` marks the current entry while activeId is empty
// (api.md fallback); observable face: the active entry is drawn as the
// secondary variant and its label ink is the theme colour — verify by
// screenshot; the tree here proves both labels mount.
check('fallback-active rail mounts both items', textsUnder('nav2').includes('Solo Item') && textsUnder('nav2').includes('Twin Item'), true);

await screenshot(new URL('./side-nav-shot.png', import.meta.url).pathname);
finish('side-nav-probe', 11);
