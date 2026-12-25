import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	all_text,
	click_text,
	click_test_id,
	focus,
	type,
	press,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './DataTableProbe.svelte';

mount_headless(Probe, { width: 700, height: 500 });
await wait(200);

type Node = ReturnType<typeof tree> & { children?: any[]; events?: string[]; customProps?: Record<string, unknown> };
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
const NAMES = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf'];
const page = () => all_text().filter((t) => NAMES.includes(t));
const marks = () => under('dt').filter((n) => n.text === '↕' || n.text === '↑' || n.text === '↓').map((n) => n.text);
const sel = () => (all_text().join(' ').match(/sel=([^\s]+)/) ?? [, ''])[1].split('+').filter(Boolean).sort();

// --- the first page ------------------------------------------------------------
check('the caption and headers paint', all_text().includes('Renders') && all_text().includes('NAME'), true);
check('only the first page of rows is drawn', JSON.stringify(page()) === JSON.stringify(['delta', 'alpha', 'golf']), true);
check('the footer counts the whole set, not the page', all_text().includes('1–3 of 7 rows'), true);
check('rows beyond the page stay hidden', !all_text().includes('bravo') && !all_text().includes('charlie'), true);
check('a non-sortable header draws no sort control', find_test_id('sort-kind') === null, true);

// --- sorting runs over the whole filtered list, before the slice -----------------
await click_test_id('sort-name');
await wait(60);
check('sorting brings off-page rows onto page one', JSON.stringify(page()) === JSON.stringify(['alpha', 'bravo', 'charlie']), true);
check('the active column shows the ascending mark', JSON.stringify(marks()) === JSON.stringify(['↑', '↕']), true);

await click_test_id('sort-name');
await wait(60);
check('the same header reverses the whole list', JSON.stringify(page()) === JSON.stringify(['golf', 'foxtrot', 'echo']), true);
check('the mark flips to descending', JSON.stringify(marks()) === JSON.stringify(['↓', '↕']), true);

// --- paging ------------------------------------------------------------------------
await click_text('2');
await wait(60);
check('page two shows the next slice of the sorted list', JSON.stringify(page()) === JSON.stringify(['delta', 'charlie', 'bravo']), true);
await click_text('1');
await wait(60);
check('page one returns', JSON.stringify(page()) === JSON.stringify(['golf', 'foxtrot', 'echo']), true);

// --- select all covers only the visible rows ------------------------------------------
await click_test_id('select-all');
await wait(60);
check('select-all takes the visible page only', JSON.stringify(sel()) === JSON.stringify(['r5', 'r6', 'r7']), true);
check('the selection count surfaces in the toolbar', all_text().includes('3 selected'), true);

await click_text('2');
await wait(60);
await click_test_id('select-all');
await wait(60);
check('a second page adds only its own rows', JSON.stringify(sel()) === JSON.stringify(['r2', 'r3', 'r4', 'r5', 'r6', 'r7']), true);

await click_test_id('row-r4');
await wait(60);
check('a row checkbox toggles just that row', JSON.stringify(sel()) === JSON.stringify(['r2', 'r3', 'r5', 'r6', 'r7']), true);

await click_text('1');
await wait(60);
await click_test_id('select-all');
await wait(60);
check('select-all on a fully selected page clears it', JSON.stringify(sel()) === JSON.stringify(['r2', 'r3']), true);

// --- search -----------------------------------------------------------------------------
const field = under('dt').find((n) => n.type === 'input');
focus(field!);
await wait(40);
type('f o x');
await wait(80);
check('the query filters across the columns', JSON.stringify(page()) === JSON.stringify(['foxtrot']), true);
	console.log('DBG', JSON.stringify(all_text()));
	// DOM dataTableRangeLabel reads `1–1 of 1 row` for a single match, and the footer survives the filter
	// (DataTableRoot.svelte:329 renders Pagination whenever paginate is on). Scoped to the instance because
	// the fixture's own selection readout still carries the r2+r3 ids from the earlier leg.
	const foot = under('dt')
		.filter((n) => typeof n.text === 'string' && /row/.test(n.text as string))
		.map((n) => n.text);
	console.log('DBG footer:', JSON.stringify(foot));
	check('a one-row result reads its range label', foot.includes('1–1 of 1 row'), true);
	check('a single match offers no second page', !foot.some((t) => /\bof [2-9]\d* rows\b/.test(String(t))), true);

type('z z z');
await wait(80);
check('an empty result renders the empty snippet', all_text().includes('NOTHING MATCHES') && page().length === 0, true);

for (let i = 0; i < 6; i += 1) press('backspace');
await wait(120);
check('clearing the query brings the whole set back', page().length === 3 && all_text().includes('1–3 of 7 rows'), true);

await screenshot(new URL('./data-table-shot.png', import.meta.url).pathname);
finish('data-table-probe', 21);
