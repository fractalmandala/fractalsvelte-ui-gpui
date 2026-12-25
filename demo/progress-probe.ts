import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	bounds,
	all_text,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ProgressProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(120);

type Node = ReturnType<typeof tree> & { children?: any[]; customProps?: Record<string, unknown> };
const cp = (n: Node) => (n.customProps ?? {}) as Record<string, unknown>;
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
/** Progress puts role="progressbar" on the track box itself; the fill is its single child. */
function bar(id: string) {
	const track = under(id).find((n) => cp(n).role === 'progressbar');
	return { track, fill: (track?.children ?? [])[0] };
}
const texts = () => all_text();

// --- geometry: the bar is there and sized by the ladder ----------------------
const half = bar('p-half');
const hbox = half.track ? bounds(half.track) : null;
check('the track paints a bar of the ladder thickness', !!hbox && hbox.width === 300 && hbox.height === 6, true);
check('the fill spans the whole track height', half.fill?.style.height === 1, true);

// --- determinate fill follows value / max, clamped both ends ------------------
check('the fill is value over max', half.fill?.style.width === 0.45, true);
check('a value past max clamps to a full bar', bar('p-over').fill?.style.width === 1, true);
check('a negative value clamps to an empty bar', bar('p-under').fill?.style.width === 0, true);
check('a custom max rescales the fill', bar('p-max').fill?.style.width === 0.75, true);

// --- the readout --------------------------------------------------------------
check('showValue paints the rounded percent', texts().includes('45%'), true);
check('a clamped bar reads 0%', texts().includes('0%'), true);
check('a rescaled bar reads its percent of max', texts().includes('75%'), true);
check('the label paints beside the bar', texts().includes('Upload'), true);

// --- indeterminate ------------------------------------------------------------
const ind = bar('p-indet');
check('an indeterminate bar paints a running fill, not the value', ind.fill?.style.width === 0.3, true);
check('indeterminate drops the value readout', texts().filter((t) => t === '45%').length === 1, true);
check('indeterminate keeps the label', texts().includes('Syncing'), true);

// --- ink ----------------------------------------------------------------------
check('the untouched bar takes the theme colour', half.fill?.style.backgroundColor === '#d84a00', true);
check('an explicit tone repaints the bar', bar('p-tone').fill?.style.backgroundColor === '#ef0028', true);

// --- vertical -----------------------------------------------------------------
const vert = bar('p-v');
const vbox = vert.track ? bounds(vert.track) : null;
check('a vertical bar is thick across and fixed tall', !!vbox && vbox.width === 16 && vbox.height === 160, true);
check('a vertical fill grows from the base', vert.fill?.style.height === 0.8, true);

await screenshot(new URL('./progress-shot.png', import.meta.url).pathname);
finish('progress-probe', 17);
