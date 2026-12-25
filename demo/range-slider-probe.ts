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
	mouse_down,
	mouse_move,
	mouse_up,
	press,
	screenshot,
	tree,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './RangeSliderProbe.svelte';

mount_headless(Probe, { width: 420, height: 520 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
/** The control node, found the way `demo/slider-probe.ts` finds it: by its accessible name. */
const track = (name: string) => find((n) => cp(n)['aria-label'] === name);
/** The boxes inside a track: the ghost, the span fill, then the two thumbs (in that order). */
function nodes(name: string) {
	const root = tree();
	let host: { children?: typeof root[] } | null = null;
	const walk = (n: typeof root): void => {
		if (cp(n)['aria-label'] === name) host = n;
		for (const c of n.children ?? []) walk(c);
	};
	walk(root);
	return host?.children ?? [];
}
const part = (name: string, i: number) => bounds(nodes(name)[i]!);
const styleOf = (name: string, i: number) => (nodes(name)[i] as { style?: Record<string, unknown> } | undefined)?.style ?? {};
/** State must be read back fresh: a captured node is a snapshot of the tree at that moment. */
const announced = (name: string) => cp(track(name))['aria-valuetext'];

console.log('mounted:', text());

// ---- resting geometry -------------------------------------------------------
const span = track('Span')!;
const geo = bounds(span);
check('the range slider exposes one slider per control', cp(span).role === 'slider', true);
check('the track is painted', geo.width > 200 && geo.height >= 16, true);
check('the lower thumb starts where it was bound', val('from'), '10');
check('the upper thumb starts where it was bound', val('to'), '60');
check('showValue paints the span', text().includes('10 – 60'), true);
check('the span is announced as the value text', announced('Span'), '10 – 60');
check('the track holds a ghost, a span fill and two thumbs', nodes('Span').length, 4);
const r = 10; // size 'h-sm' => thick 16, thumb radius max(8, 16/2+2)
const run = geo.width - r * 2;
check('the ghost spans the whole track', Math.abs(part('Span', 0).width - geo.width) <= 1, true);
check('the span fill rests between the thumbs', Math.abs(part('Span', 1).width - (60 - 10) / 100 * geo.width) <= 2, true);
check('the lower thumb rests at the low end of the fill', Math.abs(part('Span', 2).x - (geo.x + (10 / 100) * run)) <= 2, true);
check('the upper thumb rests at the high end of the fill', Math.abs(part('Span', 3).x + part('Span', 3).width - (geo.x + (60 / 100) * run + r * 2)) <= 2, true);

// ---- a real click through the component's own hit testing -------------------
const yMid = Math.round(geo.y + geo.height / 2);
await click_at(Math.round(geo.x + r + run * 0.05), yMid);
await wait(60);
console.log('after a left-of-centre click:', text());
check('a click left of the span midpoint moves the lower thumb', Number(val('from')) > 0 && Number(val('from')) < 10, true);
check('and leaves the upper thumb alone', val('to'), '60');
check('onchange reports the pair the caller now holds', val('last'), `${val('from')}-${val('to')}`);
await click_at(Math.round(geo.x + r + run * 0.95), yMid);
await wait(60);
console.log('after a right-of-centre click:', text());
check('a click right of the span midpoint moves the upper thumb', Number(val('to')) > 90, true);
check('the announced value text follows the pair', announced('Span'), `${val('from')} – ${val('to')}`);
check('the span fill widens with the pair', part('Span', 1).width > (60 - 10) / 100 * run - 2, true);

// ---- clamping at both ends --------------------------------------------------
await click_at(Math.round(geo.x + geo.width - 1), yMid);
await wait(60);
check('a click past the far end maxes the upper thumb', val('to'), '100');
await click_at(Math.round(geo.x + 1), yMid);
await wait(60);
check('a click before the near end bottoms the lower thumb out', val('from'), '0');

// ---- the thumbs may not cross ----------------------------------------------
// Walk the pair to a known 40–80 span: a click left of the midpoint between the thumbs takes the lower
// one, a click right of it takes the upper one.
await click_at(Math.round(geo.x + r + run * 0.4), yMid);
await wait(60);
await click_at(Math.round(geo.x + r + run * 0.8), yMid);
await wait(60);
console.log('after walking the pair to 40-80:', text());
check('a click on each side walks the pair', Math.abs(Number(val('from')) - 40) <= 2 && Math.abs(Number(val('to')) - 80) <= 2, true);
const upperBefore = val('to');
// press on the lower thumb's side, then travel far past the upper one
drag({ x: geo.x + r + run * 0.55, y: yMid }, { x: geo.x + r + run * 0.95, y: yMid }, { steps: 8 });
await wait(60);
console.log('after dragging the lower thumb through the upper one:', text());
check('the dragged lower thumb stops on the upper one', val('from'), upperBefore);
check('the release does not drag the untouched thumb along', val('to'), upperBefore);
check('the pair stays ordered', Number(val('from')) <= Number(val('to')), true);
check('the crossing drag still reports through onchange', val('last'), `${val('from')}-${val('to')}`);

// ---- a drag rides the pointer the whole way --------------------------------
await click_at(Math.round(geo.x + r + run * 0.1), yMid);
await wait(60);
console.log('after pulling the lower thumb back:', text());
const at = (f: number) => ({ x: geo.x + r + run * f, y: yMid });
mouse_down(at(0.55));
await wait(40);
mouse_move(at(0.7), { pressed_button: 0 });
await wait(50);
console.log('mid-drag:', text());
const midDrag = Number(val('to'));
check('the thumb tracks the pointer mid-drag', midDrag > 60 && midDrag < 80, true);
mouse_move(at(0.9), { pressed_button: 0 });
await wait(50);
mouse_up(at(0.9));
await wait(50);
console.log('after dragging the upper thumb:', text());
const dragged = Number(val('to'));
check('a drag leaves the thumb where the pointer stopped', dragged > midDrag + 8 && dragged < 95, true);
check('the drag commits through onchange', val('last'), `${val('from')}-${val('to')}`);
check('the thumb box follows the value', Math.abs(part('Span', 3).x - (geo.x + (dragged / 100) * run)) <= 3, true);

// ---- step snapping ----------------------------------------------------------
await click_at(Math.round(geo.x + r + run * 0.3), Math.round(bounds(track('Stepped')!).y + bounds(track('Stepped')!).height / 2));
await wait(60);
console.log('after a stepped click:', text());
check('a click snaps to the step grid', Number(val('stepFrom')) % 25, 0);
await click_at(Math.round(bounds(track('Stepped')!).x + bounds(track('Stepped')!).width - 4), Math.round(bounds(track('Stepped')!).y + bounds(track('Stepped')!).height / 2));
await wait(60);
check('the far click snaps onto a step too', Number(val('stepTo')) % 25, 0);

// ---- keyboard: the renderer's lowercase key vocabulary ----------------------
focus(span);
await wait(40);
press('home');
await wait(50);
console.log('after Home:', text());
check('Home parks the lower thumb on min', val('from'), '0');
press('right');
await wait(50);
check('Right steps the touched thumb up by one', val('from'), '1');
press('up');
await wait(50);
check('Up steps the touched thumb up by one', val('from'), '2');
press('left');
await wait(50);
check('Left steps it back down', val('from'), '1');
press('down');
await wait(50);
check('Down steps it back down', val('from'), '0');
press('pagedown');
await wait(50);
check('PageDown cannot push the lower thumb below min', val('from'), '0');
press('pageup');
await wait(50);
check('PageUp steps by ten', val('from'), '10');
press('end');
await wait(50);
console.log('after End:', text());
check('End cannot push the lower thumb past the upper one', val('from'), val('to'));
// touch the upper thumb, then End belongs to it
await click_at(Math.round(geo.x + r + run * 0.95), yMid);
await wait(50);
press('end');
await wait(50);
console.log('after End on the upper thumb:', text());
check('End maxes the thumb the pointer last touched', val('to'), '100');
check('keyboard stepping reports through onchange', val('last'), `${val('from')}-${val('to')}`);

// ---- disabled -------------------------------------------------------------
const fz = bounds(track('Frozen')!);
await click_at(Math.round(fz.x + fz.width * 0.5), Math.round(fz.y + fz.height / 2));
await wait(60);
console.log('after clicking the disabled track:', text());
check('a disabled track ignores a click on the span', val('frozen'), '20-80');
check('a disabled track leaves the tab order', cp(track('Frozen'))?.tabindex ?? null, null);
check('a disabled track dims its ghost to the resolved muted ink', String(styleOf('Frozen', 0).backgroundColor ?? '').toLowerCase(), '#817875');

// ---- vertical: the documented fixed-length degradation ----------------------
const v = bounds(track('Vert')!);
check('the vertical track measures a fixed 160 px run, not its parent height', Math.abs(v.height - 160) <= 1 && v.width < v.height, true);
await click_at(Math.round(v.x + v.width / 2), Math.round(v.y + v.height * 0.5));
await wait(60);
console.log('after a vertical middle click:', text());
check('a vertical middle click moves a thumb to the middle', Number(val('vto')) > 40 && Number(val('vto')) < 70, true);
await click_at(Math.round(v.x + v.width / 2), Math.round(v.y + 3));
await wait(60);
check('a click at the vertical top maxes the upper thumb', val('vto'), '100');
await click_at(Math.round(v.x + v.width / 2), Math.round(v.y + v.height - 3));
await wait(60);
check('a click at the vertical bottom bottoms the lower thumb', val('vfrom'), '0');
check('the vertical span fill carries its tone colour inline', String(styleOf('Vert', 1).backgroundColor ?? '').includes('f7c900'), true);
focus(track('Vert')!);
await wait(40);
press('up');
await wait(50);
check('arrow keys step the vertically touched thumb', Number(val('vfrom')) > 0, true);

await screenshot(new URL('./range-slider-shot.png', import.meta.url).pathname);
finish('range-slider-probe', 49);
