import '../src/lib/index.ts';
import {
	mount_headless,
	all_text,
	bounds,
	click_at,
	drag,
	screenshot,
	finish,
	find,
	find_all,
	wait,
	check
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './MiniProbe.svelte';
mount_headless(Probe, { width: 700, height: 300 });
await wait(60);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const pads = find_all((n) => n.style?.width === 120 && n.style?.height === 120);
// Both families advertise role="slider" (an XY pad is two axes, and the DOM spells them that way), so
// the dials are the slider nodes that are not pads — otherwise the pads join the dial count by accident.
const dials = find_all((n) => cp(n).role === 'slider' && !(n.style?.width === 120 && n.style?.height === 120));
console.log('T:', all_text().join(' '));
console.log('dials:', dials.length, 'pads:', pads.length);

check('both dials and both pads paint', [dials.length, pads.length], [2, 2]);
check('the dial paints its readout', text().includes('Dial 70'), true);
check('initial state reaches the caller', [val('dial'), val('frozen'), val('x'), val('y')], ['70', '50', '30', '70']);

// Dragging a dial up raises it (vertical drag, 120 px for the full range).
const knob = bounds(dials[0]);
const kx = knob.x + knob.width / 2;
// Stay inside the 72 px knob: leaving it fires mouseleave, which ends the drag.
drag({ x: kx, y: knob.y + knob.height - 8 }, { x: kx, y: knob.y + 8 }, { steps: 5 });
await wait(60);
console.log('after dial drag:', text());
const raised = Number(val('dial'));
check('dragging the dial up raises the value', raised > 70 && raised <= 100, true);

drag({ x: kx, y: knob.y + 8 }, { x: kx, y: knob.y + knob.height - 8 }, { steps: 5 });
await wait(60);
console.log('after dial drag down:', text());
check('dragging down lowers it again', Number(val('dial')) < raised, true);

// A disabled dial does not answer the pointer.
const off = bounds(dials[1]);
drag({ x: off.x + off.width / 2, y: off.y + off.height - 8 }, { x: off.x + off.width / 2, y: off.y + 8 }, { steps: 5 });
await wait(60);
check('a disabled dial ignores drags', val('frozen'), '50');

// The XY pad maps a click to 0-1 per axis, y counted from the bottom edge. The point is drawn inset by
// its own radius (`r` 9), and the pointer maths divides by that same travel, so the contract the user
// sees is "the point lands under the cursor" — not "85% across the box reads 85". Both are pinned here.
const pad = bounds(pads[0]);
const px = Math.round(pad.x + pad.width * 0.85);
const py = Math.round(pad.y + pad.height * 0.15);
click_at(px, py);
await wait(60);
console.log('after pad click:', text());
const travel = pad.width - 18;
check(
	'a click maps x across the inset travel',
	Math.abs(Number(val('x')) - Math.round(((px - pad.x - 9) / travel) * 100)) <= 1,
	true
);
check(
	'a click maps y from the bottom edge',
	Math.abs(Number(val('y')) - Math.round(((pad.y + pad.height - py - 9) / travel) * 100)) <= 1,
	true
);
const dot = find_all((n) => n.style?.width === 18 && n.style?.height === 18)[0];
const dotBox = dot ? bounds(dot) : null;
check(
	'the point lands under the cursor',
	!!dotBox && Math.abs(dotBox.x + dotBox.width / 2 - px) <= 1 && Math.abs(dotBox.y + dotBox.height / 2 - py) <= 1,
	true
);

click_at(Math.round(pad.x + pad.width * 0.1), Math.round(pad.y + pad.height * 0.9));
await wait(60);
check('the point stays inside the unit square', Number(val('x')) >= 0 && Number(val('x')) <= 100 && Number(val('y')) >= 0 && Number(val('y')) <= 100, true);
check('a bottom-left click lands low and left', Number(val('x')) < 20 && Number(val('y')) < 20, true);

// A disabled pad keeps its point.
const still = bounds(pads[1]);
click_at(Math.round(still.x + still.width * 0.9), Math.round(still.y + still.height * 0.1));
await wait(60);
console.log('after disabled pad click:', text());
check('a disabled pad ignores clicks', [val('sx'), val('sy')], ['50', '50']);

// The two pads are independent instances.
check('the live pad kept its own point', Number(val('x')) < 20, true);

await screenshot(new URL('./mini-shot.png', import.meta.url).pathname);
finish('mini', 13);
