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
import Probe from './ToastProbe.svelte';

mount_headless(Probe, { width: 720, height: 530 });
await wait(80);

function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
const closeBtns = (id: string) => collect(find_test_id(id), (n) => Boolean(n.events?.includes('click')));
const text = () => all_text().join(' ');

check('toast paints title and description', text().includes('Deploy done') && text().includes('Shipping on a short clock'), true);
check('stack toasts paint', text().includes('Build passed') && text().includes('Disk low'), true);

// dismissible governs the close button, not the countdown.
check('dismissible toast has one close button', closeBtns('t1').length === 1, true);
check('dismissible={false} drops the close button', closeBtns('t3').length === 0, true);

// The countdown: 1200 ms duration auto-dismisses and reports through onclose.
// Measured note: core/Toast.svelte ticks with setInterval + performance.now
// (host wall clock), so the harness motion-clock helpers (clock_pause /
// clock_set / clock_fast_forward) do NOT advance it — wait() is the only
// driver in headless. That timer-source divergence is reported, not asserted.
await wait(1500);
check('duration auto-dismisses', !text().includes('Deploy done'), true);
check('auto-dismiss reports onclose', text().includes('closed=timer'), true);
check('duration=0 keeps its toast', text().includes('Pinned note'), true);
check('the undismissible card expired on its own duration', !text().includes('Silent card'), true);

// The close button dismisses the survivor and reports the manual path.
await click(closeBtns('t2')[0]);
await wait(60);
check('close button dismisses', !text().includes('Pinned note') && text().includes('closed=close'), true);

// ToastStack: a pushed record renders, and dismissing it prunes only itself.
await click_test_id('push');
await wait(60);
check('stack push renders', text().includes('Fresh toast'), true);

const stkBtns = closeBtns('stk');
check('stack shows one close button per toast', stkBtns.length === 3, true);
await click(stkBtns[2]); // the fresh toast is last in the inline stack
await wait(60);
check('stack dismiss prunes the record', !text().includes('Fresh toast') && text().includes('stack=c'), true);
check('siblings survive the prune', text().includes('Build passed') && text().includes('Disk low'), true);

await screenshot(new URL('./toast-shot.png', import.meta.url).pathname);
finish('toast-probe', 13);
