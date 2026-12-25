import '../src/lib/index.ts';
import '../src/lib/styles/ports/Graphs.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_at,
	find_test_id,
	point_of
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './GraphsProbe.svelte';

mount_headless(Probe, { width: 860, height: 538 });
// onlayout reports one frame late; the bullet target needs its measured track width.
await wait(120);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];

// Bars, vertical: the figure paints title, caption, columns and their labels.
check(
	'column chart paints title, values and labels',
	text().includes('Revenue') && text().includes('USD k') && text().includes('Q1') && text().includes('Q4'),
	true
);

// Auto domain: high is null, so the axis top is the registered bars maximum (80).
check(
	'axis spreads the auto domain 0..80',
	text().includes('0') && text().includes('20') && text().includes('40') && text().includes('60') && text().includes('80'),
	true
);

// Selectable bars: clicking column 3 (Q3, index 2) highlights it and reports.
let p = point_of(find_test_id('g1-bar-2')!);
await click_at(p.x, p.y);
await wait(60);
check('clicking a bar highlights it', val('hl') === '2' && val('last') === '2', true);

// Clicking the same bar again clears the highlight.
p = point_of(find_test_id('g1-bar-2')!);
await click_at(p.x, p.y);
await wait(60);
check('re-clicking clears the highlight', val('hl') === '-1' && val('last') === '-1', true);

// A disabled figure ignores clicks (the buttons stay inert).
p = point_of(find_test_id('g2-bar-1')!);
await click_at(p.x, p.y);
await wait(60);
check('disabled figure ignores clicks', val('hlb') === '-1', true);

// Bars, horizontal: values print through the default formatter (1.5 keeps its decimal).
check(
	'horizontal bars print formatted values',
	text().includes('1.5') && text().includes('North') && text().includes('South'),
	true
);

// Stacked: the row total is the summed segment value (segments are aria-hidden fills,
// exactly like the DOM part; only the row label and total print as text).
check(
	'stacked row paints label, normalized fills and total',
	text().includes('Plan') && text().includes('100') && find_test_id('g4-stack-0') !== null,
	true
);

// Spark: latest value and the first-to-last trend delta.
check('spark shows the latest value', text().includes('15'), true);
check('spark trend prints the formatted delta', text().includes('+12'), true);

// Bullet: label and formatted value above the track.
check('bullet paints label and value', text().includes('Latency') && text().includes('240'), true);

// Bullet target: the .thumb becomes a px-left marker; it only exists once the track
// has been measured, so this proves the onlayout path after the frame-late wait.
const target = find_test_id('g6-bullet-target-0');
const targetLeft = Number((target as { style?: { left?: number } })?.style?.left ?? -1);
check(
	'bullet target marker lands at its measured px offset',
	target !== null && targetLeft > 40 && targetLeft < 900,
	true
);

// Gauge: the ring is an svg anchor per datum; both dials and their values paint.
check(
	'gauge rings paint with values and labels',
	find_test_id('g7-gauge-0') !== null && find_test_id('g7-gauge-1') !== null && text().includes('CPU') && text().includes('62') && text().includes('Disk'),
	true
);

// Legend: dot + label rows.
check(
	'legend paints every key row',
	text().includes('Build') && text().includes('Ship') && text().includes('Blocked'),
	true
);

// The bar figure names itself for ATs from the title.
const figure = find_test_id('g1');
const aria = (figure as { customProps?: Record<string, unknown> } | null)?.customProps ?? {};
check('figure keeps its accessible name and role', aria['aria-label'] === 'Revenue' && aria.role === 'figure', true);

await screenshot(new URL('./graphs-shot.png', import.meta.url).pathname);
finish('graphs-probe', 14);
