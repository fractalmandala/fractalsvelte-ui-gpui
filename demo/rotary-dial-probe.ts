import '../src/lib/index.ts';
import {
	mount_headless,
	all_text,
	bounds,
	check,
	click_at,
	drag,
	finish,
	find,
	focus,
	find_text,
	mouse_down,
	mouse_move,
	mouse_up,
	press,
	screenshot,
	tree,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './RotaryDialProbe.svelte';

mount_headless(Probe, { width: 700, height: 300 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const knob = (name: string) => find((n) => cp(n)['aria-label'] === name && cp(n).role === 'slider');
/** The svg the knob paints, with its markup source. */
function dialSvg(name: string) {
	const root = tree();
	let host: Record<string, unknown> | null = null;
	const walk = (n: typeof root): void => {
		if (cp(n)['aria-label'] === name && cp(n).role === 'slider') {
			const kid = (n.children ?? []).find((c) => String(cp(c).source ?? '').includes('viewBox'));
			if (kid) host = kid as unknown as Record<string, unknown>;
		}
		for (const c of n.children ?? []) walk(c);
	};
	walk(root);
	return host;
}
const src = (name: string) => String(cp(dialSvg(name))?.source ?? '');
const announced = (name: string) => cp(knob(name))['aria-valuetext'];

console.log('mounted:', text());

// ---- resting geometry -------------------------------------------------------
const dial = knob('Drive')!;
const geo = bounds(dial);
check('the dial exposes a slider knob', cp(dial).role === 'slider', true);
check('the knob is a 72 px square (size h-xl)', Math.abs(geo.width - 72) <= 1 && Math.abs(geo.height - 72) <= 1, true);
check('the initial value reaches the caller', val('drive'), '0');
check('showValue paints the readout', find_text('0') !== null, true);
check('the value is announced through the one aria channel GPUI carries', announced('Drive'), '0');
check('the ring is drawn as an svg source', src('Drive').includes('viewBox="0 0 72 72"'), true);
check('every stroke rides currentColor, never a literal hex', src('Drive').includes('currentColor') && !/(?:stroke|fill)="#/.test(src('Drive')), true);
check('an untouched dial paints no swept arc', src('Drive').includes('<path'), false);

// ---- a press alone does not steer the knob ---------------------------------
await click_at(Math.round(geo.x + 6), Math.round(geo.y + 60));
await wait(60);
console.log('after a click on the ring corner:', text());
check('the pointer only trims by travel, so a click leaves the value alone', val('drive'), '0');

// ---- the drag path (vertical trim: up increases) ----------------------------
const grab = { x: Math.round(geo.x + geo.width / 2), y: Math.round(geo.y + geo.height - 6) };
drag(grab, { x: grab.x, y: grab.y - 40 }, { steps: 5 });
await wait(60);
console.log('after a 40 px upward drag:', text());
const up = Number(val('drive'));
check('dragging up raises the value by the travelled pixels', up > 25 && up < 45, true);
check('onValueChange reports the same number', val('dc'), val('drive'));
check('the swept arc appears once the value leaves min', src('Drive').includes('<path'), true);
const needle = (src('Drive').match(/<line[^>]*x2="([\d.]+)"/) ?? [, ''])[1];
check('the needle turns with the value', needle !== '' && Math.abs(Number(needle) - 36) > 1, true);
drag({ x: grab.x, y: Math.round(geo.y + 6) }, { x: grab.x, y: Math.round(geo.y + geo.height - 6) }, { steps: 5 });
await wait(60);
console.log('after a downward drag:', text());
const down = Number(val('drive'));
check('dragging down pulls the value back', down < up, true);
check('the announced value follows the drag', announced('Drive'), val('drive'));

// ---- clamping ---------------------------------------------------------------
for (let n = 0; n < 4; n++) {
	drag(grab, { x: grab.x, y: geo.y + 2 }, { steps: 4 });
	await wait(40);
}
console.log('after driving to the top:', text());
check('repeated upward travel tops out at max', val('drive'), '100');
check('a sweep past 180 degrees flips the arc flag', /A \d+ \d+ 0 1 1 /.test(src('Drive')), true);
for (let n = 0; n < 5; n++) {
	drag({ x: grab.x, y: geo.y + 2 }, { x: grab.x, y: geo.y + geo.height - 2 }, { steps: 4 });
	await wait(40);
}
console.log('after driving to the bottom:', text());
check('repeated downward travel bottoms out at min', val('drive'), '0');
check('the arc disappears again on min', src('Drive').includes('<path'), false);

// ---- the documented no-pointer-capture degradation --------------------------
focus(dial);
press('pageup');
await wait(50);
const before = Number(val('drive'));
mouse_down(grab);
await wait(40);
for (let n = 1; n <= 8; n++) {
	mouse_move({ x: grab.x, y: grab.y - n * 24 }, { pressed_button: 0 });
}
mouse_up({ x: grab.x, y: grab.y - 200 });
await wait(60);
console.log('after a drag that leaves the knob:', text());
// Honest measurement, and a caveat: the headless harness routes every held-button move to the
// mousedown target (PORTING.md), so the real window's "the drag stops once the pointer leaves the
// knob" degradation cannot be reproduced here — what the probe CAN prove is that the value the caller
// gets never escapes the range however far the pointer travels.
const left = Number(val('drive'));
check('a drag that leaves the knob keeps travelling in the harness', left > before + 60, true);
check('and the value clamps instead of running past max', val('drive'), '100');
check('the caller never sees a number outside min..max', Number(val('dc')) >= 0 && Number(val('dc')) <= 100, true);

// ---- min / max / step on a bounded dial --------------------------------------
const fine = knob('Fine')!;
const fg = bounds(fine);
const fgrab = { x: Math.round(fg.x + fg.width / 2), y: Math.round(fg.y + fg.height - 6) };
drag(fgrab, { x: fgrab.x, y: fg.y + 2 }, { steps: 4 });
await wait(60);
console.log('after the bounded drag:', text());
check('a bounded dial snaps onto its step grid', Number(val('fine')) % 5, 0);
check('a bounded dial respects its max', Number(val('fine')) <= 90, true);
focus(fine);
press('home');
await wait(50);
check('Home lands on the dial min, not on zero', val('fine'), '10');
press('pagedown');
await wait(50);
check('PageDown cannot go under the min', val('fine'), '10');
press('end');
await wait(50);
check('End lands on the dial max', val('fine'), '90');
press('left');
await wait(50);
check('Left steps down by the step', val('fine'), '85');
check('the formatted value is what gets announced', announced('Fine'), '85%');

// ---- keyboard on the plain dial ---------------------------------------------
focus(dial);
await wait(40);
press('home');
await wait(50);
check('Home drops the knob to min', val('drive'), '0');
press('up');
await wait(50);
check('Up steps by one', val('drive'), '1');
press('right');
await wait(50);
check('Right steps it too, like the DOM root', val('drive'), '2');
press('down');
await wait(50);
check('Down steps back', val('drive'), '1');
press('left');
await wait(50);
check('Left steps back', val('drive'), '0');
press('pagedown');
await wait(50);
check('PageDown cannot go below min', val('drive'), '0');
press('pageup');
await wait(50);
check('PageUp steps by ten', val('drive'), '10');
press('end');
await wait(50);
check('End drives it to max', val('drive'), '100');
check('keyboard stepping reports through onValueChange', val('dc'), '100');

// ---- disabled ---------------------------------------------------------------
const fz = bounds(knob('Frozen')!);
drag({ x: Math.round(fz.x + fz.width / 2), y: fz.y + fz.height - 6 }, { x: Math.round(fz.x + fz.width / 2), y: fz.y + 4 }, { steps: 4 });
focus(knob('Frozen')!);
press('end');
await wait(60);
console.log('after attacking the disabled dial:', text());
check('a disabled knob ignores the pointer and the keys', val('frozen'), '50');
check('a disabled knob leaves the tab order', cp(knob('Frozen'))?.tabindex ?? null, null);

// ---- the deprecated alias ---------------------------------------------------
const lg = bounds(knob('Legacy')!);
drag({ x: Math.round(lg.x + lg.width / 2), y: lg.y + lg.height - 6 }, { x: Math.round(lg.x + lg.width / 2), y: lg.y + 6 }, { steps: 5 });
await wait(60);
console.log('after the legacy alias drag:', text());
check('the deprecated onchchange alias still reaches the caller', val('lc'), val('legacy'));

await screenshot(new URL('./rotary-dial-shot.png', import.meta.url).pathname);
finish('rotary-dial-probe', 41);
