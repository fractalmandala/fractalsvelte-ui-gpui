import '../src/lib/index.ts';
import {
	mount_headless,
	all_text,
	bounds,
	click_at,
	drag,
	finish,
	find,
	focus,
	find_text,
	press,
	tree,
	wait,
	check,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SliderProbe.svelte';

mount_headless(Probe, { width: 400, height: 520 });
await wait(80);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const track = (name: string) => find((n) => (n as { customProps?: Record<string, unknown> }).customProps?.['aria-label'] === name);
// The three boxes inside the track are the ghost, the fill and the thumb.
const nodes = (name: string) => {
	const node = tree();
	let host: { children?: typeof node[] } | null = null;
	const walk = (n: typeof node): void => {
		if (n.customProps?.['aria-label'] === name) host = n;
		for (const c of n.children ?? []) walk(c);
	};
	walk(node);
	return host?.children ?? [];
};
const parts = (name: string) => nodes(name).map((c) => bounds(c));
const styleOf = (name: string, i: number) => (nodes(name)[i] as { style?: Record<string, unknown> } | undefined)?.style ?? {};
console.log('mounted:', text());

const bar = track('Level')!;
const geo = bounds(bar);
check('the slider exposes a track', Boolean(bar) && bar.customProps?.role === 'slider', true);
check('the track is painted', geo.width > 200 && geo.height > 8, true);
check('initial value reaches the caller', val('level'), '40');
check('showValue paints the readout', find_text('40') !== null, true);
check('the readout is announced as the value text', bar.customProps?.['aria-valuetext'], '40');

// Centre of the usable run: 24 + thumb radius 10 + half of (352 - 20).
await click_at(Math.round(geo.x + 10 + (geo.width - 20) / 2), Math.round(geo.y + geo.height / 2));
await wait(40);
console.log('after centre click:', text());
check('clicking the middle of the track sets the middle value', val('level'), '50');
check('onchange reports the same value', val('last'), '50');
check('the readout follows the value', find_text('50') !== null, true);

// The extremes clamp.
await click_at(Math.round(geo.x + geo.width - 1), Math.round(geo.y + geo.height / 2));
await wait(40);
console.log('after far click:', text());
check('a click past the end maxes out', val('level'), '100');
const wide = parts('Level')[1];
await click_at(Math.round(geo.x + 1), Math.round(geo.y + geo.height / 2));
await wait(40);
console.log('after near click:', text());
check('a click before the start bottoms out', val('level'), '0');
check('the filled run grows with the value', wide.width > 300 && parts('Level')[1].width < 5, true);

// Press, travel, release: the value rides the pointer the whole way.
const from = { x: geo.x + 10, y: geo.y + geo.height / 2 };
const to = { x: geo.x + 10 + (geo.width - 20) * 0.75, y: geo.y + geo.height / 2 };
drag(from, to, { steps: 6 });
await wait(40);
console.log('after drag:', text());
const dragged = Number(val('level'));
check('a drag leaves the pointer where it stopped', dragged > 60 && dragged < 95, true);
check('the drag commits through onchange', val('last'), val('level'));

// Keyboard stepping in the renderer's real key vocabulary (gpuix-fractalsvelte/src/dom.ts
// key_name lowercases and strips the `arrow` prefix: ArrowRight -> right, PageUp -> pageup).
focus(bar);
await wait(30);
press('home');
await wait(40);
check('Home jumps to min', val('level'), '0');
press('right');
await wait(40);
check('Right steps up by one', val('level'), '1');
press('up');
await wait(40);
check('Up steps up by one', val('level'), '2');
press('end');
await wait(40);
check('End jumps to max', val('level'), '100');
press('left');
await wait(40);
check('Left steps down by one', val('level'), '99');
press('pagedown');
await wait(40);
check('PageDown steps down by ten', val('level'), '89');
check('keyboard stepping reports through onchange', val('last'), val('level'));

// Vertical Slider: the track must measure along its height, not collapse to the thumb row.
const vbox = track('Vertical')!;
const vg = bounds(vbox);
check('the vertical track is measured along its height', vg.height > 100 && vg.width < vg.height, true);
await click_at(Math.round(vg.x + vg.width / 2), Math.round(vg.y + vg.height / 2));
await wait(40);
const vm = Number(val('vlevel'));
check('a vertical middle click sets a middle value', vm >= 40 && vm <= 60, true);
check('the vertical thumb follows the value to the middle', (() => { const t = bounds(nodes('Vertical')[2]!); return Math.abs(t.y + t.height / 2 - (vg.y + vg.height / 2)) < 16; })(), true);
check('the vertical fill paints the tone colour inline', String(styleOf('Vertical', 1).backgroundColor ?? '').includes('45a903'), true);
await click_at(Math.round(vg.x + vg.width / 2), Math.round(vg.y + 4));
await wait(40);
check('a vertical top click maxes out', Number(val('vlevel')) >= 95, true);
await click_at(Math.round(vg.x + vg.width / 2), Math.round(vg.y + vg.height - 4));
await wait(40);
check('a vertical bottom click bottoms out', Number(val('vlevel')) <= 5, true);
check('the vertical thumb parks at the bottom on min', (() => { const t = bounds(nodes('Vertical')[2]!); return t.y > vg.y + vg.height - 34; })(), true);
check('the vertical fill collapses on min', bounds(nodes('Vertical')[1]!).height < 20, true);

// A disabled or message-toned fill rides inline colours (bg-* utilities do not exist for them).
check('the disabled ghost still paints', Boolean(styleOf('Frozen', 0).backgroundColor), true);

// Vertical RangeSlider: same measurement, and the span fill must carry its tone colour.
const rbox = track('VRange')!;
const rg = bounds(rbox);
check('the vertical range track measures its height', rg.height > 100 && rg.width < rg.height, true);
await click_at(Math.round(rg.x + rg.width / 2), Math.round(rg.y + rg.height * 0.5));
await wait(40);
const vt = Number(val('vto'));
check('a vertical range click moves a thumb to a middle value', vt >= 40 && vt <= 60, true);
check('the range fill paints its tone colour inline', String(styleOf('VRange', 1).backgroundColor ?? '').includes('f7c900'), true);
focus(rbox);
await wait(30);
press('left');
await wait(40);
check('arrow keys step the last touched range thumb', Number(val('vto')) < vt, true);

await screenshot(new URL('./slider-shot.png', import.meta.url).pathname);
finish('slider-probe', 33);
