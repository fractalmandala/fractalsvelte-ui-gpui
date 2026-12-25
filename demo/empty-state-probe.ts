import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	bounds,
	find_all,
	find_test_id,
	click_text,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './EmptyStateProbe.svelte';

mount_headless(Probe, { width: 640, height: 520 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const collect = (n: TreeNode, acc: TreeNode[] = []): TreeNode[] => {
	acc.push(n);
	for (const c of n.children ?? []) collect(c, acc);
	return acc;
};
// The wrapper div is a stretch-to-full-height flex child, so measure the EmptyState root itself.
const shell = (id: string): TreeNode => (find_test_id(id)!.children ?? []).find((c) => c.type === 'div') as TreeNode;
const sub = (id: string) => collect(shell(id));
const has = (id: string, t: string) => sub(id).some((n) => n.type === 'text' && n.text === t);
const svgCount = (id: string) => sub(id).filter((n) => n.type === 'svg').length;

console.log('geometry:', JSON.stringify({ full: bounds(shell('es-full')), def: bounds(shell('es-default')) }));

// -- resting structure -------------------------------------------------------
check('the title paints', has('es-full', 'No runs yet'), true);
check('the description paints', has('es-full', 'Start a run to see it listed here.'), true);
check('the icon slot renders its svg', svgCount('es-full') >= 1, true);
check('the actions slot renders both CTAs', has('es-full', 'Start a run') && has('es-full', 'Reset'), true);

// -- defaults + slot optionality --------------------------------------------
check('an EmptyState with no title falls back to "No items"', has('es-default', 'No items'), true);
check('a default instance renders no description', !has('es-default', 'Start a run to see it listed here.'), true);
check('the children slot renders when given', has('es-default', 'children slot body'), true);
check('no actions in the default instance', !has('es-default', 'Start a run'), true);
check('the default still draws an icon tile (built-in inbox)', svgCount('es-default') >= 1, true);

// bounds() throws for a node with no layout rect, so probe geometry through a safe wrapper.
const safe = (n: TreeNode) => {
	try {
		return bounds(n);
	} catch {
		return null;
	}
};
// -- geometry: a centered box that occupies the width ------------------------
const g = bounds(shell('es-full'));
check('the frame is the container width and has a real height', g.width > 400 && g.height > 60, true);
// the icon tile is a fixed 40px circle; it must be the narrowest painted box (centered column).
const tile = sub('es-full').find((n) => {
	if (n.type !== 'div') return false;
	const b = safe(n);
	return !!b && Math.abs(b.width - 40) <= 1 && Math.abs(b.height - 40) <= 1;
});
check('the icon tile is a 40px square drawn box', Boolean(tile), true);

// -- the CTA path -------------------------------------------------------------
click_text('Start a run');
await wait(60);
check('a CTA runs through onclick', val('created') === '1', true);
click_text('Reset');
await wait(60);
check('the secondary CTA resets state', val('created') === '0', true);

// -- degradation: shadow is accepted-and-ignored (GPUI has no box-shadow) ----
check('shadow paints nothing (prop ignored)', find_all((n) => (n.style as Record<string, unknown>)?.boxShadow).length === 0, true);

screenshot(new URL('./empty-state-shot.png', import.meta.url).pathname);
finish('empty-state-probe', 14);
