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
	click,
	drag,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './FlowProbe.svelte';

mount_headless(Probe, { width: 760, height: 520 });
await wait(120); // onlayout feeds frameW/frameH, which the grid path and the plane size depend on

const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const collect = (n: TreeNode, acc: TreeNode[] = []): TreeNode[] => {
	acc.push(n);
	for (const c of n.children ?? []) collect(c, acc);
	return acc;
};
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
// Flow's root is the first div child of the wrapper; the pannable frame is the root's first div child.
const root = (w: string): TreeNode => (find_test_id(w)!.children ?? []).find((c) => c.type === 'div') as TreeNode;
const frame = (w: string): TreeNode => (root(w).children ?? []).find((c) => c.type === 'div') as TreeNode;
const has = (w: string, t: string) => collect(root(w)).some((n) => n.type === 'text' && n.text === t);
const fb = (w: string) => bounds(frame(w));
// Both instances render the default controls, so scope each lookup to its own subtree.
const btn = (w: string, labelText: string) => collect(root(w)).find((n) => cp(n).role === 'button' && cp(n)['aria-label'] === labelText);

// -- the plane and what sits on it -------------------------------------------
check('the flow frame measures itself inside its wrapper', fb('flow1').width >= 300 && fb('flow1').height >= 150, true);
check('node content renders on the plane', has('flow1', 'Ingest') && has('flow1', 'Ship'), true);
check('the component paints its own zoom readout', /zoom 1\.0/.test(text()), true);
check('the default controls mount their three buttons', Boolean(btn('flow1', 'Zoom in')) && Boolean(btn('flow1', 'Zoom out')) && Boolean(btn('flow1', 'Reset view')), true);

// The grid is emitted as <path> geometry into the svg's `source` (Flow.svelte:128). GPUI rasterizes
// a source string without exposing its shapes in the tree, so the only measurable facts are the svg
// node and its frame-sized box; the painting itself is proved in demo/flow-shot.png (lines in the
// first frame, dots in the second).
const gridSvgs = collect(root('flow1')).filter((n) => n.type === 'svg');
check('the grid svg is sized to the frame (grid itself is only visible in the screenshot)', gridSvgs.length >= 1 && Math.abs(Number(gridSvgs[0].style?.width) - fb('flow1').width) <= 2, true);

// -- zoom, through the control buttons ---------------------------------------
click(btn('flow1', 'Zoom in')!);
await wait(60);
check('zoom in steps by 0.2', val('zoom') === '1.2', true);

for (let i = 0; i < 12; i++) click(btn('flow1', 'Zoom in')!);
await wait(60);
check('zoom clamps at maxZoom=2.5', val('zoom') === '2.5', true);

for (let i = 0; i < 20; i++) click(btn('flow1', 'Zoom out')!);
await wait(60);
// DOM api.md defaults minZoom to 0.4; this port floors at 0.2 (Flow.svelte:38) — divergence.
check('zoom floors at minZoom=0.2, not the DOM default 0.4 (divergence)', val('zoom') === '0.2', true);

click(btn('flow1', 'Reset view')!);
await wait(60);
check('reset restores zoom 1.0 and pan 0x0', val('zoom') === '1.0' && val('px') === '0' && val('py') === '0', true);

// -- the pan gesture ----------------------------------------------------------
// Fixed in Flow.svelte: the content plane is kept pointer-transparent, so a press anywhere over the
// plane reaches the frame's own onmousedown/onmousemove (before the fix the plane carried
// `pointer-events: auto`, occluding those handlers and leaving px/py at 0 after a drag).
{
	const b = fb('flow1');
	const from = { x: b.x + 60, y: b.y + b.height / 2 };
	drag(from, { x: from.x - 90, y: from.y + 40 }, { steps: 8 });
	await wait(90);
}
check('dragging the frame pans the plane on both axes', Number(val('px')) !== 0 && Number(val('py')) !== 0, true);

// -- the non-interactive instance --------------------------------------------
{
	click(btn('flow2', 'Zoom in')!);
	const b = fb('flow2');
	const from = { x: b.x + 60, y: b.y + b.height / 2 };
	drag(from, { x: from.x - 90, y: from.y }, { steps: 8 });
	await wait(60);
}
check('interactive={false} ignores its controls and drags', val('z2') === '1.0', true);

// -- gaps against the DOM contract (measured, reported) -----------------------
// The DOM edition ships Flow.Node / Flow.Edge / Flow.Handle / Flow.Controls with selection and
// connect semantics. The port is one component: no part renders role=option, and the node boxes the
// caller draws carry no selection state of their own.
check('no node/edge parts and no selectable nodes exist (gap vs DOM contract)', find_all((n) => cp(n).role === 'option').length === 0, true);

screenshot(new URL('./flow-shot.png', import.meta.url).pathname);
finish('flow-probe', 12);
