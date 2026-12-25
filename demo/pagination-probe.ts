import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click,
	focus,
	press,
	find_test_id,
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './PaginationProbe.svelte';

mount_headless(Probe, { width: 720, height: 500 });
await wait(80);

// Pagination buttons carry no testid of their own, so anchor on the wrapper's
// subtree (the documented GPUI pattern: testid on the element that paints).
function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
// `<button>` is the renderer's div alias: in the tree it is a `div` node
// whose events carry `click`, which is how this probe finds the controls
// (the bar's buttons have no testid of their own).
const bar = () => collect(find_test_id('pg'), (n) => Boolean(n.events?.includes('click')));
const state = () => all_text().join(' ');

check('bar paints prev + 7 pages + next', bar().length === 9, true);
check('initial page is 1', state().includes('page=1 last=none'), true);

// A page click sets the page and reports it through onPageChange.
await click(bar()[5]); // the button labelled "5"
await wait(60);
check('page click sets 5', state().includes('page=5 last=5'), true);

// Clicking the current page reports nothing new (go() bails on page === current).
await click(bar()[5]);
await wait(60);
check('re-click of current page is silent', state().includes('page=5 last=5'), true);

// First-page clamp: Prev is disabled at 1 and clicking it neither moves nor fires.
const pageBtn = (p: number) => bar()[p]; // bar()[1..7] are pages 1..7
await click(pageBtn(1));
await wait(60);
check('back to page 1', state().includes('page=1 last=1'), true);
await click(bar()[0]); // Prev at the first page
await wait(60);
check('prev clamps at the first page', state().includes('page=1 last=1'), true);

// Last-page clamp: Next is disabled at 7.
await click(pageBtn(7));
await wait(60);
check('page click sets 7', state().includes('page=7 last=7'), true);
await click(bar()[8]); // Next at the last page
await wait(60);
check('next clamps at the last page', state().includes('page=7 last=7'), true);

// Ellipsis windowing on the 12-page bar: 1 … 5 6 7 … 12, the middle hidden.
// Read only the pg2 subtree; pg1 legitimately shows a 2.
const pg2texts = () => collect(find_test_id('pg2'), (n) => n.type === 'text').map((n) => n.text);
const ts2 = pg2texts();
check('windowed range shows siblings of 6', ts2.includes('5') && ts2.includes('6') && ts2.includes('7'), true);
check('windowed range ellipses the middle', !ts2.includes('2') && ts2.includes('12') && ts2.includes('…'), true);

// The tail jump: clicking the last page button moves there.
const pg2 = collect(find_test_id('pg2'), (n) => Boolean(n.events?.includes('click'))); // prev,1,5,6,7,12,next
await click(pg2[5]);
await wait(60);
check('jump to last page through the tail', state().includes('wide=12'), true);

// Canonical contract (api.md Pagination.Root loop / arrow-key navigation):
// focus a page button and press right. Measured: navigation/Pagination.svelte
// has no keydown handling at all, and the port exposes no `loop` prop —
// this check failing is the reported divergence, not a probe to relax.
// State is 12 now and the window shows 1 … 10 11 12, so slot 2 is page 10
// and a live ArrowRight must land 11 (the broken port stays at 12).
const pg2b = collect(find_test_id('pg2'), (n) => Boolean(n.events?.includes('click'))); // prev,1,10,11,12,next
focus(pg2b[2]);
await wait(40);
press('right');
await wait(60);
check('ArrowRight advances a page', state().includes('wide=11'), true);

await screenshot(new URL('./pagination-shot.png', import.meta.url).pathname);
finish('pagination-probe', 12);
