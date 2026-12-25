import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	bounds,
	all_text,
	click_test_id,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './MeterProbe.svelte';

mount_headless(Probe, { width: 720, height: 400 });
await wait(120);

type Node = ReturnType<typeof tree> & { children?: any[]; customProps?: Record<string, unknown> };
const cp = (n: Node) => (n.customProps ?? {}) as Record<string, unknown>;
/** Everything below a testid wrapper, so each gauge is addressed by its own instance. */
function under(id: string): Node[] {
	const root = find_test_id(id) as Node | null;
	const out: Node[] = [];
	const walk = (n: Node) => {
		out.push(n);
		(n.children ?? []).forEach(walk);
	};
	if (root) walk(root);
	return out;
}
/** The Meter root is the only node carrying role="meter"; its track is the 0.15-opacity box. */
function gauge(id: string) {
	const root = under(id).find((n) => cp(n).role === 'meter');
	const track = (root?.children ?? []).find((n) => n.style?.opacity === 0.15);
	return { track, fill: (track?.children ?? [])[0] };
}
const text = () => all_text().join(' ');

// --- the bar paints, at the size the ladder asks for -------------------------
const live = gauge('m-live');
const box = live.track ? bounds(live.track) : null;
check('the track paints a measurable bar', !!box && box.width > 250 && box.height === 6, true);
check('the fill sits inside the track', !!live.fill && live.fill.style.height === 1, true);

// --- zone colouring follows value vs low / high / optimum ---------------------
check('at the optimum the bar is success ink', live.fill?.style.backgroundColor === '#45a903', true);
check('the fill width is the value over the range', live.fill?.style.width === 0.5, true);

await click_test_id('bump');
await wait(60);
const mid = gauge('m-live');
check('25 away from optimum drops to sub-optimum', mid.fill?.style.backgroundColor === '#f7c900', true);
check('the fill follows the new value', mid.fill?.style.width === 0.75 && text().includes('value=75'), true);

await click_test_id('bump');
await wait(60);
const hot = gauge('m-live');
check('above high the bar is critical', hot.fill?.style.backgroundColor === '#ef0028', true);
check('the fill clamps at the top of the range', hot.fill?.style.width === 1 && text().includes('value=100'), true);

// --- showValue runs formatValue, and the default formatter is the raw number --
check('showValue paints the formatValue output', /100\.0 pct/.test(text()), true);
check('the label paints beside the bar', text().includes('Load'), true);
check('with no formatValue the raw number shows', all_text().includes('12'), true);

// --- an untouched meter with no thresholds still colours by distance to centre -
check('a plain meter near the centre reads optimum', gauge('m-plain').fill?.style.backgroundColor === '#45a903', true);
check('a plain meter fill is its fraction of the range', gauge('m-plain').fill?.style.width === 0.4, true);

// --- explicit tone wins over the zone ----------------------------------------
check('an explicit tone overrides the zone colour', gauge('m-tone').fill?.style.backgroundColor === '#f7c900', true);

// `tone='text-theme'` used to strip to `--theme`, which the palette does not define (the token is
// `--theme-color`), so GPUI logged an undefined var and the bar lost its ink. A run that emits that
// warning fails this probe's own-warnings budget in verify-all; this pins the resolved colour itself.
check(
	'the theme tone rides the theme-color token',
	gauge('m-theme').fill?.style.backgroundColor === '#d84a00',
	true
);

// --- vertical gauges size the thickness across, not down ----------------------
const vert = gauge('m-v');
const vbox = vert.track ? bounds(vert.track) : null;
check('a vertical track is thick across and tall up', !!vbox && vbox.width === 12 && vbox.height === 160, true);
check('a vertical fill grows from the base', vert.fill?.style.height === 0.5, true);

await screenshot(new URL('./meter-shot.png', import.meta.url).pathname);
finish('meter-probe', 17);
