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
	click_at,
	press,
	focus,
	bounds,
	tree,
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './MobileNavProbe.svelte';

mount_headless(Probe, { width: 720, height: 460 });
await wait(80);

function collect(node: TreeNode | null, pred: (n: TreeNode) => boolean, out: TreeNode[] = []): TreeNode[] {
	if (!node) return out;
	if (pred(node)) out.push(node);
	for (const c of node.children ?? []) collect(c, pred, out);
	return out;
}
const text = () => all_text().join(' ');
// The sheet lives in a portal layer above the page; the page's driver buttons
// are excluded by testid, and the sheet's close button is its only small
// clickable node (the scrim measures the whole window).
const sheetButtons = () =>
	collect(tree(), (n) => Boolean(n.events?.includes('click')))
		.filter((n) => n.testId !== 'open1' && n.testId !== 'open2' && n.testId !== 'close1')
		.filter((n) => {
			try {
				return bounds(n).width < 80;
			} catch {
				return false;
			}
		});

// The DOM family (api.md MobileNav.Root/Trigger/Panel/Link) is an activeId
// drawer with a hamburger trigger and link items; the GPUI port is only the
// sheet (Modal-backed) — no Trigger, no Link, no activeId/onActiveChange/
// onOpenChange. That half of the contract is a reported divergence; this
// probe proves the sheet legs that do ship.
check('sheet closed at rest', !text().includes('Sheet Link One'), true);

await click_test_id('open1');
await wait(80);
check('open sheet paints title and links', text().includes('Menu Drawer') && text().includes('Sheet Link Two'), true);
check('caller open state reaches the sheet', text().includes('open=true'), true);
screenshot('demo/mobile-nav-open-shot.png');

// Escape closes the sheet (Modal listens for it through on_window_key).
focus(sheetButtons()[0]);
await wait(40);
press('escape');
await wait(80);
check('escape closes the sheet', !text().includes('Sheet Link One'), true);

// Canonical (api.md): `open` is bindable and onOpenChange fires on Escape.
// Measured defect: core/Modal.svelte:35 declares `open` WITHOUT $bindable,
// so MobileNav.svelte:43's bind:open cannot write back — the page-side flag
// stays true while the sheet is gone (readout still open=true), and the next
// caller-driven open is swallowed. These two checks are that defect, not a
// probe to relax.
check('escape reports the close to the caller', text().includes('open=false'), true);
await click_test_id('open1');
await wait(80);
check('caller can reopen after an escape close', text().includes('Sheet Link One'), true);

// Recovery that proves the desync diagnosis: cycling the flag to false first
// (via the mount page's own Close button) does reopen the sheet.
await click_test_id('close1');
await wait(60);
await click_test_id('open1');
await wait(80);
check('flag cycle revives the sheet', text().includes('Sheet Link One'), true);

// Backdrop press closes when closeOnBackdrop is on.
click_at(700, 400);
await wait(80);
check('backdrop closes the sheet', !text().includes('Sheet Link One'), true);

// closeOnBackdrop={false} holds the sheet against the same press.
await click_test_id('open2');
await wait(80);
check('rigid sheet paints', text().includes('Rigid Sheet Body'), true);
click_at(700, 400);
await wait(80);
check('closeOnBackdrop=false holds the sheet', text().includes('Rigid Sheet Body'), true);

// The built-in close button dismisses it (visual leg; the report-to-caller
// leg is the Modal defect already proven above).
const btns = sheetButtons();
check('sheet carries a close button', btns.length >= 1, true);
await click(btns[0]);
await wait(80);
check('close button dismisses the sheet', !text().includes('Rigid Sheet Body'), true);

await screenshot(new URL('./mobile-nav-shot.png', import.meta.url).pathname);
finish('mobile-nav-probe', 12);
