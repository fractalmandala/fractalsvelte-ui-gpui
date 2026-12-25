import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	click_at,
	click_test_id,
	drop_files,
	find,
	bounds,
	drag,
	focus,
	type
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './FormsProbe.svelte';
console.log('---- compiled FormsProbe ----');

// Capture renderer warnings so the ColorPicker `var(--)` ghost can be asserted, not just eyeballed.
const warnings: string[] = [];
const originalWarn = console.warn;
console.warn = (...args: unknown[]) => {
	warnings.push(args.map(String).join(' '));
	originalWarn(...(args as []));
};

mount_headless(Probe, { width: 760, height: 520 });
await wait(60);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};

check('select shows selection', text().includes('Beta'), true);
check('multiselect shows selection', text().includes('Alpha'), true);
check('search shows value', text().includes('fra'), true);
check('number shows value', text().includes('7'), true);
check('slider shows value', text().includes('40'), true);
check('range shows values', text().includes('10 – 60'), true);
check('tags render', text().includes('svelte') && text().includes('gpui'), true);

// interactions
await click_text('Beta'); // open the select's popover
check('select popover open', text().includes('Gamma'), true);
await click_test_id('select-opt-c');
await wait(40);
check('select picked gamma', text().includes('Gamma') && !text().includes('Beta'), true);

await click_test_id('num-inc'); // number stepper
check('number stepped', text().includes('8'), true);

// slider: click at ~80% of the measured track
const lvl = find((n) => cp(n)['aria-label'] === 'Level');
const lb = bounds(lvl!);
await click_at(Math.round(lb.x + 10 + (lb.width - 20) * 0.8), Math.round(lb.y + lb.height / 2));
await wait(60);
check('slider dragged to a new value', val('level') !== '40', true);

// ---- RotaryDial / XYPad / Fader / PinInput: the canonical `onValueChange` must reach the caller
const dial = find((n) => cp(n)['aria-label'] === 'DC');
const dialBox = bounds(dial!);
drag({ x: dialBox.x + dialBox.width / 2, y: dialBox.y + dialBox.height - 8 }, { x: dialBox.x + dialBox.width / 2, y: dialBox.y + 8 }, { steps: 5 });
await wait(60);
check('rotary dial change reaches the caller through onValueChange', val('dc') !== 'none', true);

const padBox = find((n) => n.style?.width === 100 && n.style?.height === 100);
const pb = bounds(padBox!);
await click_at(Math.round(pb.x + pb.width * 0.8), Math.round(pb.y + pb.height * 0.5));
await wait(60);
// 80% of the box is 87% of the point's travel: XYPad now divides by the thumb-inset run (the way Slider
// does and the way the DOM root's `positioning: contain` does), so the point can sit under the cursor.
check('xy pad change reaches the caller through onValueChange', Math.abs(Number(val('pc')) - 87) <= 2, true);

const fader = find((n) => cp(n)['aria-label'] === 'Gain' && cp(n).role === 'slider');
const fb = bounds(fader!);
await click_at(Math.round(fb.x + fb.width / 2), Math.round(fb.y + fb.height * 0.25));
await wait(60);
check('fader change reaches the caller through onValueChange', Number(val('fc')) > 60, true);

// ---- FileUpload: the accept list gives the error state a live path (dead before).
// NOTE: this section runs BEFORE the pin-input focus/type block on purpose. In the
// headless harness, once a text input has keyboard focus (focus() + type()), later
// drop_files() calls are silently not delivered to any node (renderer limitation,
// reproduced in isolation — it is not a FileUpload defect). Keep the drops first.
const dropzone = find((n) => cp(n)['aria-label'] === 'Evid' && cp(n).role === 'button');
check('the dropzone announces itself to a11y', Boolean(dropzone), true);
if (dropzone) drop_files(dropzone, ['/tmp/notes.txt']);
await wait(60);
check('a dropped file the accept list rejects is reported', text().includes('not accepted'), true);
check('the rejected file never joins the list', val('up'), '');
if (dropzone) drop_files(dropzone, ['/tmp/pic.png']);
await wait(60);
check('an accepted drop lands in the list', val('up'), 'pic.png');
check('the rejection message clears after a good drop', text().includes('not accepted'), false);

const pin = find((n) => n.type === 'input' && cp(n)['aria-label'] === 'Code');
if (pin) {
	focus(pin);
	type('5150');
	await wait(60);
}
check('pin input change reaches the caller through onValueChange', val('pin'), '5150');

// ---- RotaryDial ring: the svg engine paints shapes in currentColor and ignores literal hex strokes
const dialSvg = find((n) => String(cp(n).source ?? '').includes('viewBox="0 0 72 72"'));
const src = String(cp(dialSvg).source ?? '');
check('the dial svg source is observable in the tree', src.length > 0, true);
check('the dial paints strokes in currentColor, not literal hex', src.includes('currentColor') && !/(?:stroke|fill)="#/.test(src), true);

// ---- ColorPicker: no `var(--)` ghost declaration, and the swatch carries the picked colour
check('the colour picker emits no undefined-var warning', warnings.filter((w) => w.includes('var(--)')).length, 0);
const swatch = find((n) => n.style?.width === 14 && n.style?.height === 14 && n.style?.borderRadius === 3);
check('the colour swatch paints the picked colour', String(swatch?.style?.backgroundColor ?? '').toLowerCase().includes('3b82f6'), true);

await screenshot(new URL('./forms-shot.png', import.meta.url).pathname);
finish('forms-probe', 24);
