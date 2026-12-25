import '../src/lib/index.ts';
import {
	mount_headless,
	all_text,
	bounds,
	click_at,
	finish,
	find,
	find_all,
	find_text,
	wait,
	check,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SliderProbe.svelte';

mount_headless(Probe, { width: 400, height: 260 });
await wait(80);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const track = (name: string) => find((n) => cp(n)['aria-label'] === name);
const aim = (name: string, ratio: number) => {
	const g = bounds(track(name)!);
	return { x: Math.round(g.x + 10 + (g.width - 20) * ratio), y: Math.round(g.y + g.height / 2) };
};

const bars = find_all((n) => cp(n).role === 'slider');
console.log('mounted:', text(), 'tracks:', bars.length);
check('every slider paints its own track', bars.length, 5);
check('the stepped field starts at its bound value', val('stepv'), '0');

// step=25: any pointer position snaps to the grid rather than the raw ratio.
const first = aim('Stepped', 0.42);
await click_at(first.x, first.y);
await wait(40);
console.log('after 42% click:', text());
check('a click snaps to the step grid', val('stepv'), '50');
const at = aim('Stepped', 0.1);
await click_at(at.x, at.y);
await wait(40);
check('a near-end click still snaps to a multiple of the step', Number(val('stepv')) % 25, 0);
const past = aim('Stepped', 1);
await click_at(past.x, past.y);
await wait(40);
console.log('after overshot click:', text());
check('an overshoot clamps to max', val('stepv'), '100');

// Sliders do not share state: the other two kept their own values.
check('the neighbours are untouched', [val('level'), val('frozen')], ['40', '50']);

// A disabled slider ignores the pointer entirely.
const hot = aim('Frozen', 0.9);
await click_at(hot.x, hot.y);
await wait(40);
const cold = aim('Frozen', 0.05);
await click_at(cold.x, cold.y);
await wait(40);
console.log('after clicking the disabled slider:', text());
check('a disabled slider does not move', val('frozen'), '50');
check('a disabled slider keeps painting its readout', find_text('50') !== null, true);
check('a disabled slider is not a tab stop', cp(track('Frozen')).tabIndex === undefined, true);
check('an enabled slider is a tab stop', cp(track('Level'))['tabIndex'], 0);
check('the disabled track still announces its value', cp(track('Frozen'))['aria-valuetext'], '50');

await screenshot(new URL('./slider2-shot.png', import.meta.url).pathname);
finish('slider2-probe', 11);
