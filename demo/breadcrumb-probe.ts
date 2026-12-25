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
import Probe from './BreadcrumbProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(80);

function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
const textsUnder = (id: string) => collect(find_test_id(id), (n) => n.type === 'text').map((n) => n.text);
// Face buttons: the renderer gives every <button> alias a keyDown listener,
// whether or not the component wired a click handler. (Measured: the crumb
// faces here carry keyDown but NO click listener — navigation/Breadcrumb.svelte
// renders href crumbs as buttons with no onclick, so a crumb cannot report
// activation at all; the DOM api.md Item.onclick/href navigation has no port.
// That is a reported divergence; these checks count faces by their alias
// signature, which is what the "current crumb is not a button" contract uses.)
const faceButtons = (id: string) => collect(find_test_id(id), (n) => Boolean(n.events?.includes('keyDown')));

// The whole short trail paints.
check('short trail paints', textsUnder('bc2').includes('Alpha Row') && textsUnder('bc2').includes('Gamma Row'), true);

// The collapsed budget: keep the first crumb plus the last maxItems-1, with a
// disclosure button in the middle (api.md Breadcrumb.Root maxItems).
const bcCollapsed = textsUnder('bc');
check('collapse keeps head and tail', bcCollapsed.includes('Root Crumb') && bcCollapsed.includes('Leaf Crumb'), true);
check('collapse hides the middle', !bcCollapsed.includes('Folder One') && !bcCollapsed.includes('Folder Two'), true);
check('collapse keeps the last sibling window', bcCollapsed.includes('Folder Three'), true);
check('disclosure button paints', bcCollapsed.includes('…'), true);

// Expanding is one-way inside the component: the toggle reveals the hidden
// middle and disappears itself.
await click_text('…');
await wait(60);
const bcExpanded = textsUnder('bc');
check('disclosure expands the trail', bcExpanded.includes('Folder One') && bcExpanded.includes('Folder Two'), true);
check('toggle retires after expanding', !bcExpanded.includes('…'), true);

// maxItems = 1 disables collapsing entirely (api.md: 0 or 1 never collapses).
check('maxItems=1 never collapses', !textsUnder('bc2').includes('…') && textsUnder('bc2').length >= 3, true);

// The current crumb (auto tail, and an explicit current flag) is not an
// interactive face: the href crumbs render buttons, the current ones plain text.
check('tail crumb is not a button', faceButtons('bc2').length === 2, true);
check('forced current crumb is not a button', faceButtons('bc3').length === 0, true);

await screenshot(new URL('./breadcrumb-shot.png', import.meta.url).pathname);
finish('breadcrumb-probe', 10);
