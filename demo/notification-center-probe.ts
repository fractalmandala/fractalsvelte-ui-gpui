import '../src/lib/index.ts';
import '../src/lib/styles/ports/NotificationCenter.css';
import '../src/lib/styles/ports/Popover.css';
import '../src/lib/styles/ports/Tooltip.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	find_test_id,
	bounds,
	wait,
	press,
	click_test_id,
	click_at
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './NotificationCenterProbe.svelte';

mount_headless(Probe, { width: 980, height: 538 });
await wait(80);
const text = () => all_text().join(' ');

/** Text inside one subtree: the tree node carries no class field, so readouts ride their own text. */
function nodeText(id: string): string {
	const node = find_test_id(id);
	if (!node) return '';
	const out: string[] = [];
	const walk = (n: { text?: string; children?: unknown[] }) => {
		if (typeof n.text === 'string' && n.text) out.push(n.text);
		for (const child of (n.children ?? []) as { text?: string; children?: unknown[] }[]) walk(child);
	};
	walk(node);
	return out.join(' ');
}
// The two readout lines: the main instances share one, the keyboard instance reports on its own so every
// assertion reads a value that only the action under test could have written.
const state = () => nodeText('state');
const bare = () => nodeText('barestate');

// --- closed state: the trigger chrome is host-owned, the panel is not in the tree at all ---
check(
	'triggers paint',
	['nc', 'ncbig', 'ncdot', 'ncnone', 'ncplain', 'ncempty', 'ncbare'].every((id) => find_test_id(`${id}-trigger`) !== null),
	true
);
check('badge counts unread', nodeText('nc-badge') === '3', true);
check('dot rung paints a dot not a badge', find_test_id('ncdot-dot') !== null && find_test_id('ncdot-badge') === null, true);
check('none rung paints neither', find_test_id('ncnone-dot') === null && find_test_id('ncnone-badge') === null, true);
check('badge caps at 9+', nodeText('ncbig-badge') === '9+', true);
check('panel absent while closed', find_test_id('nc-panel') === null && !text().includes('Render finished'), true);

// --- open: the panel rides the Popover primitive and the feed renders, grouped ---
await click_test_id('nc-trigger');
await wait(80);
check('panel opens with the feed', find_test_id('nc-panel') !== null && text().includes('Render finished') && text().includes('Deploy failed'), true);
// The scroll cap is an inline `max-height` on the list. GPUI has no scroll container for a column whose
// children still fit the frame, so a cap that is looser than the panel's own height must not be allowed to
// flex the rows into slivers: every row keeps a height a real notification needs.
const rowHeights = ['n1', 'n2', 'n3', 'n4'].map((id) => {
	const n = find_test_id(`nc-item-${id}`);
	return n ? bounds(n).height : 0;
});
console.log('DIAG row heights:', JSON.stringify(rowHeights));
check('the capped list does not crush its rows', rowHeights.every((h) => h >= 28), true);
check('onOpenChange reports open', state().includes('open:true'), true);
check('heading and summary line', text().includes('Notifications') && text().includes('3 updates waiting for you'), true);
check('consecutive groups collapse', find_test_id('nc-group-Today') !== null && find_test_id('nc-group-Earlier') !== null, true);
check('unread marker only on unread rows', find_test_id('nc-marker-n1') !== null && find_test_id('nc-marker-n3') === null, true);
check(
	'maxHeight rung lands as an inline px cap on the scroll box',
	JSON.stringify((find_test_id('nc-list') as unknown as { style?: unknown })?.style ?? {}).includes('320'),
	true
);
check('body slot sees the open handle', text().includes('slot open:true'), true);

// --- expand: onSelect carries the entry (href included as data) and the action row appears ---
await click_test_id('nc-item-n1');
await wait(80);
check('expanding reports the entry', state().includes('select=n1/#render-24'), true);
check(
	'expanded row paints its actions',
	find_test_id('nc-read-n1') !== null && find_test_id('nc-open-n1') !== null && find_test_id('nc-dismiss-n1') !== null,
	true
);

// --- per-entry read toggle: the host feed stays untouched, the family's delta flips marker and footer ---
await screenshot(new URL('./notification-center-open-shot.png', import.meta.url).pathname);
await click_test_id('nc-read-n1');
await wait(80);
check('mark read reports and clears the marker', state().includes('read=n1:read') && find_test_id('nc-marker-n1') === null, true);
check('read footer counts read entries', text().includes('2 read') && find_test_id('nc-clear-read') !== null, true);

// --- dismiss: the row leaves the list and its action row goes with it ---
await click_test_id('nc-dismiss-n1');
await wait(80);
check('dismiss drops the row and reports', state().includes('dismiss=n1') && find_test_id('nc-item-n1') === null, true);
check('dismissing collapses its action row', find_test_id('nc-dismiss-n1') === null, true);

// --- href gating: an entry without href gets no Open affordance, only the read/dismiss pair ---
await click_test_id('nc-item-n2');
await wait(80);
check('entry without href has no open action', state().includes('select=n2/-') && find_test_id('nc-open-n2') === null, true);

// --- filter: the unread rung hides read rows while the counts still read the whole feed ---
await click_test_id('nc-filter-unread');
await wait(80);
check('unread filter hides read rows', state().includes('filter=unread') && !text().includes('New comment') && text().includes('Storage almost full'), true);
check('counts survive the filter', text().includes('1 read') && find_test_id('nc-mark-all') !== null, true);

// --- mark all read: one callback per entry, and the active filter empties out ---
await click_test_id('nc-mark-all');
await wait(80);
check('mark all reports the last toggle it made', state().includes('read=n4:read'), true);
check('mark all settles the summary', text().includes('You are all caught up') && find_test_id('nc-panel-badge') === null, true);
check('unread filter empties to its own state', text().includes('Nothing unread') && find_test_id('nc-view-all') !== null, true);

// --- the empty state's own action returns to All ---
await click_test_id('nc-view-all');
await wait(80);
check('view all returns to the full feed', state().includes('filter=all') && text().includes('New comment') && text().includes('Storage almost full'), true);

// --- clear read sweeps every read entry, one onDismiss each ---
await click_test_id('nc-clear-read');
await wait(80);
check('clear read sweeps the read rows', state().includes('dismiss=n4') && find_test_id('nc-item-n3') === null, true);
check('sweeping everything leaves the empty state', text().includes('All clear') && text().includes('Nothing here yet.'), true);

// --- close paths: the content handle, the trigger toggle, Escape, outside press ---
// the panel is still open on its empty state here, so the handle is the first way out
await click_test_id('nc-slot-close');
await wait(80);
check('the content handle closes the panel', find_test_id('nc-panel') === null && state().includes('open:false'), true);
await click_test_id('nc-trigger');
await wait(80);
check('the trigger reopens it', find_test_id('nc-panel') !== null && state().includes('open:true'), true);
await click_test_id('nc-trigger');
await wait(80);
check('the trigger toggles it back shut', find_test_id('nc-panel') === null, true);
await click_test_id('nc-trigger');
await wait(80);
press('escape');
await wait(80);
check('escape closes the panel', find_test_id('nc-panel') === null, true);
await click_test_id('nc-trigger');
await wait(80);
click_at(900, 500);
await wait(80);
check('outside press closes', find_test_id('nc-panel') === null, true);

// --- the keyboard contract, on a fresh instance with its own readout line ---
await click_test_id('ncbare-trigger');
await wait(80);
check('chrome-off list drops headings and markers', find_test_id('ncbare-group-Today') === null && find_test_id('ncbare-marker-n1') === null, true);
await press('down');
await wait(60);
press('m');
await wait(80);
check('arrow step then m toggles that row', bare().includes('read=n2:read'), true);
await press('enter');
await wait(80);
check('enter activates the focused row', bare().includes('select=n2/-'), true);
await press('end');
await wait(60);
press('delete');
await wait(80);
check('end then delete dismisses the last row', bare().includes('dismiss=n4') && find_test_id('ncbare-item-n4') === null, true);
await press('enter');
await wait(80);
check('dismiss re-seats the stop on the neighbour', bare().includes('select=n3/-'), true);
await press('up');
await wait(60);
press('m');
await wait(80);
check('arrow-up steps back to the previous row', bare().includes('read=n2:unread'), true);
await press('escape');
await wait(80);
check('the second instance closes the same way', find_test_id('ncbare-panel') === null, true);

// --- Panel chrome off, and the empty feed ---
await click_test_id('ncplain-trigger');
await wait(80);
check(
	'panel chrome off drops filter/mark-all/close',
	find_test_id('ncplain-filter-all') === null && find_test_id('ncplain-mark-all') === null && find_test_id('ncplain-close') === null,
	true
);
check('chrome-off panel still lists and footers', text().includes('Merged pull request') && text().includes('1 read'), true);
await click_test_id('ncplain-clear-read');
await wait(80);
check('clear read reports the swept entry', state().includes('dismiss=p1'), true);
check('clear read drops the swept row', find_test_id('ncplain-item-p1') === null, true);
press('escape');
await wait(60);
await click_test_id('ncempty-trigger');
await wait(80);
check('empty feed shows the heading override and empty copy', text().includes('Quiet inbox') && text().includes('All clear') && text().includes('Nothing here yet.'), true);
check('the empty feed hides mark all and the footer', find_test_id('ncempty-mark-all') === null && find_test_id('ncempty-clear-read') === null, true);

await screenshot(new URL('./notification-center-shot.png', import.meta.url).pathname);
finish('notification-center-probe', 47);
