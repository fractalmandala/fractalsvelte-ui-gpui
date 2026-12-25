import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_test_id,
	find_all,
	bounds,
	center,
	click_at,
	drag,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './BeforeAfterProbe.svelte';

mount_headless(Probe, { width: 700, height: 538 });
await wait(90); // onlayout lands a frame late; the split maths depend on it
const text = () => all_text().join(' ');
const val = (k: string) => Number((text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1]);

const box = bounds(find_test_id('ba')!);
check('the comparison surface measures itself', box.width >= 400, true);

// Both panes and their corner chips compose.
check('both panes paint', text().includes('BPane') && text().includes('APane'), true);
check('label chips paint', text().includes('BEFORECHIP') && text().includes('AFTERCHIP'), true);

// Click-to-position: the panes paint backgrounds (occluders), so this also proves the container's
// hitbox="self" leg — a click at a quarter of the width must set ~25 even though it lands on a pane.
await click_at(box.x + box.width * 0.25, box.y + 110);
await wait(60);
const q = val('split');
check('a click moves the split to its position', q > 20 && q < 30, true);

await click_at(box.x + box.width * 0.88, box.y + 110);
await wait(60);
check('a click near the right edge pushes it past 80', val('split') > 80, true);

// Held-drag: mouse down, move, up — the split tracks the pointer, not just the press point.
drag({ x: box.x + box.width * 0.8, y: box.y + 110 }, { x: box.x + box.width * 0.4, y: box.y + 110 }, { steps: 6 });
await wait(60);
const d = val('split');
check('a drag carries the split to its end', d > 34 && d < 46, true);

// The knob rides the divider: find the 28 px circle and check its centre tracks the percentage.
const knob = find_all((n) => n.style?.width === 28 && n.style?.height === 28);
check('the handle knob paints (one per surface)', knob.length === 2, true);
const kc = center(knob[0]); // document order: [0] is the live surface's knob
check('the knob sits at the split', Math.abs(kc.x - (box.x + (box.width * d) / 100)) < 10, true);

// disabled: neither clicks nor drags move it.
const off = bounds(find_test_id('ba-off')!);
await click_at(off.x + off.width * 0.05, off.y + 110);
await wait(60);
check('a disabled surface ignores clicks', val('fixed') === 30, true);

// DOM parity gaps (measured, reported, not encoded as correct): the port ships no role="slider"
// handle button, no Arrow-key `step`, and no `frame` aspect prop — the surface is a fixed 220 px box.
check('no role=slider handle exists yet (gap vs DOM contract)', find_all((n) => (n as { customProps?: Record<string, unknown> }).customProps?.role === 'slider').length === 0, true);
check('the surface is a fixed 220px box, no frame ratio prop (gap)', Math.abs(box.height - 220) <= 2, true);

screenshot(new URL('./before-after-shot.png', import.meta.url).pathname);
finish('before-after-probe', 11);
