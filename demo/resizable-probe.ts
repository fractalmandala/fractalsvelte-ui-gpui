import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	tree,
	bounds,
	find,
	find_test_id,
	find_text,
	click_test_id,
	drag,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ResizableProbe.svelte';

mount_headless(Probe, { width: 820, height: 640 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const collect = (n: TreeNode, acc: TreeNode[] = []): TreeNode[] => {
	acc.push(n);
	for (const c of n.children ?? []) collect(c, acc);
	return acc;
};
const sub = (w: string) => collect(find_test_id(w)!);
const has = (w: string, t: string) => sub(w).some((n) => n.type === 'text' && n.text === t);
const sepBox = (id: string) => bounds(find_test_id(`${id}-sep`)!);
const sepCentre = (id: string) => {
	const b = sepBox(id);
	return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
const txtBox = (w: string, t: string) => {
	const node = sub(w).find((n) => n.type === 'text' && n.text === t);
	return node ? bounds(node) : null;
};

console.log('resting sep h:', JSON.stringify(sepBox('h')), 'events:', JSON.stringify(find_test_id('h-sep')!.events));
console.log('panes A/B x:', JSON.stringify({ a: txtBox('res-h', 'PANE-A'), b: txtBox('res-h', 'PANE-B') }));

// -- resting structure (horizontal) -----------------------------------------
check('both panes paint at rest', has('res-h', 'PANE-A') && has('res-h', 'PANE-B'), true);
check('the separator is a thin measurable divider', sepBox('h').width > 0 && sepBox('h').width <= 20, true);
const pa = txtBox('res-h', 'PANE-A')!;
const pb = txtBox('res-h', 'PANE-B')!;
check('horizontal panes sit side by side (A left of B)', pa.x < sepBox('h').x && sepBox('h').x < pb.x, true);
check('the divider is exposed as a vertical separator', find_test_id('h-sep') !== null, true);

// -- a short drag does not snap ---------------------------------------------
{
	const c = sepCentre('h');
	drag(c, { x: c.x + 24, y: c.y }, { steps: 5 });
	await wait(90);
	console.log('after short drag:', val('ch'));
	check('a drag under snapDistance leaves both panes open', val('ch') === 'null' && has('res-h', 'PANE-B'), true);
}

// -- a drag past the snap collapses a pane ----------------------------------
{
	const c = sepCentre('h');
	drag(c, { x: c.x + 120, y: c.y }, { steps: 8 });
	await wait(90);
	console.log('after right drag:', val('ch'));
	check('dragging the divider right collapses the trailing pane', val('ch') === 'b' && !has('res-h', 'PANE-B'), true);
	// now the leading pane fills the width; a single snapDistance of travel back clears the collapse
	// (the divider steps one snap per `snapDistance` px, so overshooting would cycle b -> null -> a).
	const d = sepCentre('h');
	drag(d, { x: d.x - 55, y: d.y }, { steps: 6 });
	await wait(90);
	console.log('after left drag:', val('ch'));
	check('dragging one snapDistance back restores the split', val('ch') === 'null' && has('res-h', 'PANE-B'), true);
}

// -- the vertical stack -------------------------------------------------------
{
	const top = txtBox('res-v', 'TOP')!;
	const bot = txtBox('res-v', 'BOT')!;
	check('vertical panes stack (TOP above BOT)', top.y < sepBox('v').y && sepBox('v').y < bot.y, true);
	const c = sepCentre('v');
	drag(c, { x: c.x, y: c.y + 90 }, { steps: 8 });
	await wait(90);
	console.log('after vertical drag:', val('cv'));
	check('a vertical drag past the snap collapses the lower pane', val('cv') === 'b' && !has('res-v', 'BOT'), true);
}

// -- programmatic collapse driven from outside --------------------------------
click_test_id('rs-collapse-a');
await wait(80);
console.log('after collapse A:', val('forced'));
check('collapsing pane A from state hides it', val('forced') === 'a' && !has('res-x', 'PANE-A') && has('res-x', 'PANE-B'), true);
click_test_id('rs-open');
await wait(80);
check('clearing the state reopens both', val('forced') === 'null' && has('res-x', 'PANE-A'), true);

// -- degradation: keyboard roving was dropped (no key handlers on the divider)
const evs = find_test_id('h-sep')!.events ?? [];
check('the divider carries pointer handlers', evs.some((e) => /mouse/i.test(e)), true);
check('the divider carries no keyboard handler (roving dropped)', !evs.some((e) => /key/i.test(e)), true);

screenshot(new URL('./resizable-shot.png', import.meta.url).pathname);
finish('resizable-probe', 13);
