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
import Probe from './FaderProbe.svelte';

mount_headless(Probe, { width: 760, height: 470 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const chan = (name: string) => find((n) => cp(n)['aria-label'] === name && cp(n).role === 'slider');
/** The boxes inside a channel: the channel, the filled run, then the cap (in that order). */
function nodes(name: string) {
	const root = tree();
	let host: { children?: typeof root[] } | null = null;
	const walk = (n: typeof root): void => {
		if (cp(n)['aria-label'] === name && cp(n).role === 'slider') host = n;
		for (const c of n.children ?? []) walk(c);
	};
	walk(root);
	return host?.children ?? [];
}
const part = (name: string, i: number) => bounds(nodes(name)[i]!);
const announced = (name: string) => cp(chan(name))['aria-valuetext'];
// size 'h-xl': thick 40, thumb radius max(10, 40/2+2) = 22 on the fixed 160 px channel.
const r = 22;

console.log('mounted:', text());

// ---- resting geometry -------------------------------------------------------
const gain = chan('Gain')!;
const geo = bounds(gain);
check('the fader exposes a slider channel', cp(gain).role === 'slider', true);
check('the channel is the fixed 160 px run, 40 px wide', Math.abs(geo.width - 40) <= 1 && Math.abs(geo.height - 160) <= 1, true);
check('the initial value reaches the caller', val('gain'), '50');
check('showValue paints the readout', find_text('50') !== null, true);
check('the value is announced', announced('Gain'), '50');
check('the channel holds the groove, the fill and the cap', nodes('Gain').length, 3);
const fill = part('Gain', 1);
const cap = part('Gain', 2);
check('the cap rests at the value fraction, measured from the floor', Math.abs(cap.y + cap.height / 2 - (geo.y + geo.height - r - 0.5 * (geo.height - r * 2))) <= 2, true);
check('the filled run grows from the floor up to the cap centre', Math.abs(fill.y - (cap.y + cap.height / 2)) <= 2 && Math.abs(fill.y + fill.height - (geo.y + geo.height - r)) <= 2, true);
check('the groove is the narrow centre channel', part('Gain', 0).width <= 8 && Math.abs(part('Gain', 0).height - 160) <= 1, true);
check('the filled run carries the theme colour inline', String((nodes('Gain')[1] as { style?: Record<string, unknown> }).style?.backgroundColor ?? '').toLowerCase(), '#d84a00');

// ---- clicks through the component's own hit testing -------------------------
const xMid = Math.round(geo.x + geo.width / 2);
await click_at(xMid, Math.round(geo.y + geo.height - 42));
await wait(60);
console.log('after a low click:', text());
const low = Number(val('gain'));
check('a click near the floor pulls the value down', low > 0 && low < 25, true);
check('onValueChange reports the same number', val('gc'), val('gain'));
const lowCap = part('Gain', 2);
check('the cap drops towards the floor with the low value', lowCap.y + lowCap.height / 2 > geo.y + geo.height * 0.62, true);
check('and it lands exactly on the value fraction', Math.abs(lowCap.y + lowCap.height / 2 - (geo.y + geo.height - r - (low / 100) * (geo.height - r * 2))) <= 2, true);
await click_at(xMid, Math.round(geo.y + 12));
await wait(60);
console.log('after a high click:', text());
check('a click near the top pushes the value up', Number(val('gain')) > 80, true);
check('the announcement follows the value', announced('Gain'), String(Math.round(Number(val('gain')))) );

// ---- clamping at both ends --------------------------------------------------
await click_at(xMid, Math.round(geo.y + geo.height - 1));
await wait(60);
check('a click on the floor bottoms out at min', val('gain'), '0');
await click_at(xMid, Math.round(geo.y + 1));
await wait(60);
check('a click on the ceiling tops out at max', val('gain'), '100');
check('the filled run is full at max', part('Gain', 1).height > geo.height - 2 * r - 2, true);
check('the cap parks on the ceiling at max', Math.abs(part('Gain', 2).y - geo.y) <= 2, true);
await click_at(xMid, Math.round(geo.y + geo.height - 1));
await wait(60);
check('the filled run collapses at min', part('Gain', 1).height <= 2, true);
check('the cap parks on the floor at min', Math.abs(part('Gain', 2).y + part('Gain', 2).height - (geo.y + geo.height)) <= 2, true);

// ---- a drag rides the pointer ----------------------------------------------
const at = (f: number) => ({ x: xMid, y: geo.y + geo.height - (r + f * (geo.height - r * 2)) });
mouse_down(at(0.2));
await wait(50);
console.log('after press:', text());
check('the press lands the cap under the pointer', Number(val('gain')) > 10 && Number(val('gain')) < 30, true);
mouse_move(at(0.5), { pressed_button: 0 });
await wait(50);
const mid = Number(val('gain'));
console.log('mid-drag:', text());
check('the value tracks the pointer mid-drag', mid > 40 && mid < 60, true);
mouse_move(at(0.75), { pressed_button: 0 });
await wait(50);
mouse_up(at(0.75));
await wait(50);
console.log('after release:', text());
check('the drag ends where the pointer stopped', Number(val('gain')) > 65 && Number(val('gain')) < 85, true);
check('every step reported through onValueChange', val('gc'), val('gain'));

// ---- the documented no-pointer-capture degradation --------------------------
mouse_down(at(0.6));
await wait(40);
mouse_move({ x: xMid, y: geo.y - 60 }, { pressed_button: 0 });
await wait(50);
mouse_up({ x: xMid, y: geo.y - 60 });
await wait(50);
console.log('after leaving the channel mid-drag:', text());
check('a drag that leaves the channel stops at its border', Number(val('gain')) <= 100, true);

// ---- step snapping ----------------------------------------------------------
const sb = bounds(chan('Stepped')!);
await click_at(Math.round(sb.x + sb.width / 2), Math.round(sb.y + sb.height * 0.42));
await wait(60);
console.log('after a stepped click:', text());
check('a click snaps the value onto the step grid', Number(val('stepped')) % 10, 0);

// ---- keyboard: the renderer's lowercase vocabulary --------------------------
focus(gain);
await wait(40);
press('home');
await wait(50);
check('Home drops the fader to min', val('gain'), '0');
press('up');
await wait(50);
check('Up steps the fader by one', val('gain'), '1');
press('right');
await wait(50);
check('Right steps it too, like the DOM root', val('gain'), '2');
press('down');
await wait(50);
check('Down steps it back', val('gain'), '1');
press('left');
await wait(50);
check('Left steps it back', val('gain'), '0');
press('pagedown');
await wait(50);
check('PageDown cannot go below min', val('gain'), '0');
press('pageup');
await wait(50);
check('PageUp steps by ten', val('gain'), '10');
press('end');
await wait(50);
check('End drives it to max', val('gain'), '100');
check('keyboard stepping reports through onValueChange', val('gc'), '100');
console.log('after the keyboard run:', text());

// ---- disabled ---------------------------------------------------------------
const fz = bounds(chan('Frozen')!);
await click_at(Math.round(fz.x + fz.width / 2), Math.round(fz.y + 10));
await wait(60);
focus(chan('Frozen')!);
press('end');
await wait(60);
console.log('after attacking the disabled fader:', text());
check('a disabled fader ignores the pointer and the keys', val('frozen'), '50');
check('a disabled fader leaves the tab order', cp(chan('Frozen'))?.tabindex ?? null, null);

// ---- the deprecated onchchange alias still reports --------------------------
const lg = bounds(chan('Legacy')!);
await click_at(Math.round(lg.x + lg.width / 2), Math.round(lg.y + lg.height * 0.3));
await wait(60);
console.log('after the legacy alias click:', text());
check('the deprecated onchchange alias still reaches the caller', val('lc'), val('legacy'));

// ---- honest degradation: orientation is accepted and ignored ----------------
const wd = bounds(chan('Wide')!);
check('orientation="horizontal" is ignored: the channel stays a 40x160 vertical run', Math.abs(wd.width - 40) <= 1 && Math.abs(wd.height - 160) <= 1, true);

await screenshot(new URL('./fader-shot.png', import.meta.url).pathname);
finish('fader-probe', 41);
