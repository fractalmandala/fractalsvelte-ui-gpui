// Timeline lane gate. `../src/lib/index.ts` is the house idiom for registering the canonical sheets;
// Timeline itself is imported by path in TimelineProbe.svelte because this family's barrel export line
// belongs to the orchestrator. ports/Timeline.css is this lane's own sheet, imported here only.
import '../src/lib/index.ts';
import '../src/lib/styles/ports/Timeline.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	find_all,
	find_text,
	find_test_id,
	bounds
} from '@fractaldesign/gpuix-fractalsvelte/test';
import { get_native } from '@fractaldesign/gpuix-fractalsvelte';
import Probe from './TimelineProbe.svelte';

mount_headless(Probe, { width: 1000, height: 538 });
await wait(80);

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
const a11y = () => {
	const json = (get_native() as unknown as { getA11yTree?: () => string }).getA11yTree?.();
	return json ? (Object.values(JSON.parse(json).nodes).map((n) => (n as { aria?: unknown }).aria) as Array<
		{ role?: string; level?: number; label?: string; description?: string }
	>) : [];
};

check('probe paints', text().includes('Timeline probe'), true);

// --- the default recipe ---------------------------------------------------------------------------
check('every entry mounts an item', count('t1-item-') === 3, true);
check('shortcut rows render', text().includes('Kickoff') && text().includes('Charter signed'), true);
check('the date row carries its text', words('t1-date-0') === '2026-01-12', true);
check('vertical ladder stacks the items downward', box('t1-item-1')!.y > box('t1-item-0')!.y + 20, true);
check('the last rung drops its connector', id('t1-connector-0') !== null && id('t1-connector-2') === null, true);
check('a Content panel mounts with its copy', id('t1-content-0') !== null && text().includes('PANEL-COPY-ALPHA'), true);

// --- geometry: the dense rung versus the regular one ------------------------------------------------
check('a dense dot is the h-xs rung', Math.round(box('t1-bead-0')!.width) === 12, true);
check('a regular dot is the h-sm rung', Math.round(box('t3-bead-0')!.width) === 16, true);

// The rail column has no width of its own: it is only as wide as the bead, so the body column has to
// start clear of the bead's right edge or the date text paints under the dot.
const rail = box('t1-rail-0')!,
	bd = box('t1-bead-0')!,
	dy = box('t1-date-0')!;
console.log(
	'DIAG rail0 x/w:',
	Math.round(rail.x),
	Math.round(rail.width),
	'bead0 x/w:',
	Math.round(bd.x),
	Math.round(bd.width),
	'date0 x:',
	Math.round(dy.x)
);
check('the body column starts clear of the bead', dy.x >= bd.x + bd.width, true);

// --- marker styles ---------------------------------------------------------------------------------
check('number beads carry the ordinals', words('t2-bead-0') === '1' && words('t2-bead-1') === '2', true);
check(
	'marker=none drops both beads and connectors',
	count('t4-bead-') === 0 && count('t4-connector-') === 0 && id('t4-title-0') !== null,
	true
);
check(
	'the marker snippet replaces the built-in bead',
	words('t7-custom-bead') === 'B1' && count('t7-bead-') === 0,
	true
);

// --- ink: connectors, bead fills, the current ring ---------------------------------------------------
check(
	'a solid connector is the subtle hairline',
	(style_of('t1-connector-0').borderColor ?? style_of('t1-connector-0').borderLeftColor) === '#f1ebea' &&
		style_of('t1-connector-0').borderStyle === 'solid',
	true
);
check(
	'a dashed connector swaps to the border token',
	style_of('t9-connector-0').borderStyle === 'dashed' &&
		(style_of('t9-connector-0').borderColor ?? null) === '#e6e0de',
	true
);
check('a toned bead rides its message token', style_of('t1-bead-1').backgroundColor === '#45a903', true);
check('the current bead takes the flat glow ring', style_of('t6-bead-0').outlineWidth === 2, true);
check(
	'the neutral bead keeps bg-button',
	style_of('t3-bead-0').backgroundColor === '#1b1412' && style_of('t3-bead-0').outlineWidth == null,
	true
);

// --- the date row's own props ------------------------------------------------------------------------
check('dateCaps upper-cases in JS', words('t6-date-0') === 'MAR 02', true);
check('dateMono rides Menlo by default', style_of('t6-date-0').fontFamily === 'Menlo', true);
check('dateMono=false leaves the family alone', style_of('t4-date-0').fontFamily == null, true);

// --- snippets, surfaces, the horizontal ladder and the spacing rungs ----------------------------------
check('the body snippet lands after the shortcuts', text().includes('BODY-SNIPPET-0') && text().includes('BODY-SNIPPET-1'), true);
check('the content snippet lands in the panel', text().includes('CONTENT-SNIPPET-1'), true);
check('the paneled surface flattens to bg-panel', style_of('t7-content-0').backgroundColor === '#f6f0ee', true);
check(
	'horizontal lays the ladder sideways',
	box('t5-item-1')!.x > box('t5-item-0')!.x + 20 && Math.abs(box('t5-item-1')!.y - box('t5-item-0')!.y) < 2,
	true
);
const tight = box('t8-body-1')!.y - box('t8-body-0')!.y;
const loose = box('t9-body-1')!.y - box('t9-body-0')!.y;
check('spacing=xl blocks further apart than xs', loose - tight >= 18, true);

// --- the roles that reach the accessibility tree ------------------------------------------------------
// titleLevel=2 on t6, `label` on t1's root and the entry's machine stamp on its date row: the three
// props that only exist if GPUI's AccessKit pass carries them.
check('the list keeps its accessible name', a11y().some((a) => a.role === 'List' && a.label === 'Release history'), true);
check('titleLevel becomes the heading level', a11y().some((a) => a.role === 'Heading' && a.level === 2), true);
check(
	'the datetime stamp rides aria-description',
	a11y().some((a) => a.description === '2026-01-12T09:00'),
	true
);

await screenshot(new URL('./timeline-shot.png', import.meta.url).pathname);
finish('timeline-probe', 29);
