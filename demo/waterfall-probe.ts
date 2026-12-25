// Waterfall lane gate. `../src/lib/index.ts` is the house idiom for registering the canonical
// sheets; Waterfall is imported by path in WaterfallProbe.svelte because this family's barrel
// export line belongs to the orchestrator. No ports/Waterfall.css exists: every class the
// component composes (box/row, wfull/min0/wmin0/grow, wrap, state-selected, overflow-hidden,
// xbetween, pad-xs, the h-* ladder, the shape presets, text-*/weight-*/tabular-nums,
// text-success/text-danger) is already vendored, and the fill geometry rides inline px/% like
// display/Progress.svelte.
import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	find_all,
	find_test_id,
	bounds
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './WaterfallProbe.svelte';

mount_headless(Probe, { width: 720, height: 538 });
await wait(40);

const text = () => all_text().join(' ');
const id = (s: string) => find_test_id(s);
const box = (s: string) => {
	const n = find_test_id(s);
	return n ? bounds(n) : null;
};
const count = (prefix: string) => find_all((n) => (n.testId ?? '').startsWith(prefix)).length;
/** Everything a subtree dumps as text — a `text` node wraps its string one level deeper. */
const words = (s: string) => {
	const n = find_test_id(s);
	if (!n) return null;
	const out: string[] = [];
	const walk = (x: { text?: string; children?: unknown[] }) => {
		if (typeof x.text === 'string' && x.text !== '') out.push(x.text);
		for (const c of (x.children ?? []) as Parameters<typeof walk>[0][]) walk(c);
	};
	walk(n);
	return out.join('');
};
const style_of = (s: string) => find_test_id(s)?.style ?? {};

// --- reveal first, before any other waiting eats the stagger window ------------------------------
// w3 rows: column index i enters at i*60ms (two columns share the ladder); at t<420ms the deep
// rows are still unmounted in each column.
const earlyRows = count('w3-row-');
check('reveal holds the later rows back', earlyRows > 0 && earlyRows < 16, true);
check('a static ladder mounts all its rows', count('w1-row-sell-') === 3 && count('w1-row-buy-') === 3, true);

await wait(800);
check('reveal completes the whole book', count('w3-row-') === 16, true);

// --- captions + formatting ------------------------------------------------------------------------
check('probe paints', text().includes('Waterfall probe'), true);
check('the header captions render', (words('w1-header') ?? '').includes('Price') && (words('w1-header') ?? '').includes('Size'), true);
check('price rides the decimals rung', words('w1-price-buy-0') === '500.25', true);
check('decimals=0 drops the fraction', words('w2-price-buy-0') === '500', true);
check('size compacts to K', text().includes('1.5K'), true);
check('size compacts to M', text().includes('2.40M'), true);
check('custom captions land in the header', (words('w4-header') ?? '').includes('BID') && (words('w4-header') ?? '').includes('ASK'), true);

// --- geometry: the fill against the shared axis ---------------------------------------------------
check('both columns paint their fills', count('w1-fill-buy-') === 3 && count('w1-fill-sell-') === 3, true);
const buy0 = box('w1-fill-buy-0')!;
const track0 = box('w1-track-buy-0')!;
console.log('DIAG w1 fill/track widths:', buy0.width, track0.width);
check('fill width is size / maxVolume (1500/3000)', Math.abs(buy0.width / track0.width - 0.5) < 0.05, true);
const w4fill = box('w4-fill-buy-0')!;
const w4track = box('w4-track-buy-0')!;
console.log('DIAG w4 fill/track widths:', w4fill.width, w4track.width);
check('a pinned maxVolume rescales the axis (4000/10000)', Math.abs(w4fill.width / w4track.width - 0.4) < 0.05, true);
check('the largest ask clamps to the full axis', (box('w4-fill-sell-1')!.width / box('w4-track-sell-1')!.width) > 0.95, true);

// --- side gate ------------------------------------------------------------------------------------
check('side=buy drops the ask column', count('w2-fill-sell-') === 0 && count('w2-fill-buy-') === 1, true);
check('showHeader=false drops the caption row', id('w2-header') === null, true);

// --- ink and shape --------------------------------------------------------------------------------
console.log('DIAG buy fill style:', JSON.stringify(style_of('w1-fill-buy-0')));
check('buys paint the success token', style_of('w1-fill-buy-0').backgroundColor === '#45a903', true);
check('sells paint the danger token', style_of('w1-fill-sell-0').backgroundColor === '#ef0028', true);
check('shape=round carries onto the track', Number(style_of('w4-track-buy-0').borderRadius ?? 0) > 0, true);
check('the default rung is square', Number(style_of('w1-track-buy-0').borderRadius ?? -1) === 0, true);

// --- animate: the fills breathe on the 1.6s cycle; a static ladder holds still --------------------
const opA = JSON.stringify(style_of('w4-fill-buy-0').opacity);
const opS = JSON.stringify(style_of('w1-fill-buy-0').opacity);
await wait(400);
const opB = JSON.stringify(style_of('w4-fill-buy-0').opacity);
const opT = JSON.stringify(style_of('w1-fill-buy-0').opacity);
console.log('DIAG opacity A/B (animated):', opA, opB, 'static:', opS, opT);
check('animate breathes the fills', opA !== opB, true);
check('a non-animated book holds its fill opacity', opS === opT, true);

await screenshot(new URL('./waterfall-shot.png', import.meta.url).pathname);
finish('waterfall-probe', 22);
