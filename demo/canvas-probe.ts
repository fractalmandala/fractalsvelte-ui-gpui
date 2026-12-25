import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	tree,
	find_all,
	bounds,
	center,
	drag,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CanvasProbe.svelte';

mount_headless(Probe, { width: 700, height: 538 });
await wait(90); // onlayout lands a frame late; the ratio maths depend on it
const text = () => all_text().join(' ');
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const val = (k: string) => Number((text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1]);

const root = tree();
function chainTo(want: (n: TreeNode) => boolean): TreeNode[] | null {
	const path: TreeNode[] = [];
	let found: TreeNode[] | null = null;
	const walk = (n: TreeNode): void => {
		if (found) return;
		path.push(n);
		if (want(n)) {
			found = [...path];
			return;
		}
		for (const c of n.children ?? []) walk(c);
		if (!found) path.pop();
	};
	walk(root);
	return found;
}
const frameOf = (t: string) => chainTo((n) => n.type === 'text' && n.text === t)!.find((n) => n.style?.overflow === 'hidden')!;

// HONESTY TEST. GPUI registers no <canvas> element (native 0.11 has none), so the port ships the
// frame only: blocks/Canvas.svelte:34-42 renders two divs and never touches the `draw` prop.
check('no canvas element exists in the tree (GPUI has none)', find_all((n) => n.type === 'canvas').length === 0, true);
check('the draw callback never runs, even though the prop is accepted', val('draws') === 0, true);

// The frame is still a real, measurable box that clips: the aspect ratio survives the port.
check('the frame divs paint and clip', find_all((n) => n.style?.overflow === 'hidden').length === 2, true);
const wide = bounds(frameOf('CANVASCHILD'));
const portrait = bounds(frameOf('PORTCHILD'));
check('the default ratio frame-16-9 measures 16:9', Math.abs(wide.width / wide.height - 16 / 9) < 0.25, true);
check('ratio="frame-3-4" measures a portrait 3:4', Math.abs(portrait.width / portrait.height - 3 / 4) < 0.15, true);
check('children render inside the frame', text().includes('CANVASCHILD') && text().includes('PORTCHILD'), true);

// The one accessible contract the port does keep: label -> role=img + aria-label on the wrapper.
const imgNodes = find_all((n) => cp(n).role === 'img');
check('label mounts an img-role node carrying the name', imgNodes.length === 1 && cp(imgNodes[0])['aria-label'] === 'Draw here', true);
check('the unlabelled canvas gets no accessible name (gap vs DOM default "Draw here")', chainTo((n) => n.type === 'text' && n.text === 'PORTCHILD')!.every((n) => cp(n).role !== 'img'), true);

// Nothing under the frame is interactive: no Canvas.Root/Surface/Toolbar/ToolButton/ActionButton
// parts exist in GPUI, so the tool / strokeWidth / color / strokeCount / disabled props have no
// counterpart and a stroke gesture cannot be drawn at all.
const wideCenter = center(frameOf('CANVASCHILD'));
drag({ x: wideCenter.x - 60, y: wideCenter.y - 20 }, { x: wideCenter.x + 60, y: wideCenter.y + 20 }, { steps: 6 });
check('dragging across the surface draws nothing (no 2D context, no stroke state)', val('draws') === 0, true);
check('no toolbar buttons mount at all (gap vs Canvas.Toolbar parts)', find_all((n) => cp(n).role === 'button').length === 0, true);

// The styling contract the port does keep: surface / border / shape land on the wrapper.
const wrapper = chainTo((n) => n.type === 'text' && n.text === 'CANVASCHILD')!.find((n) => n.style?.borderWidth === 1)!;
check('surface, border and shape paint on the wrapper', typeof wrapper.style?.backgroundColor === 'string' && wrapper.style?.borderRadius === 6, true);

screenshot(new URL('./canvas-shot.png', import.meta.url).pathname);
finish('canvas-probe', 11);
