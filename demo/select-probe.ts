import '../src/lib/index.ts';
import {
	mount_headless,
	click_text,
	click_test_id,
	click,
	find,
	find_text,
	all_text,
	wait,
	press,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SelectProbe.svelte';

mount_headless(Probe, { width: 400, height: 420 });
await wait(40);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
// `role`/`aria-*` live on the node's custom props, not on the TreeNode interface.
const props = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
console.log('mounted:', all_text());

check('the trigger shows the selected label', text().includes('Beta'), true);
check('the initial value is the bound one', val('picked'), 'b');
check('an unselected trigger shows its placeholder', text().includes('Pick a colour'), true);
check('closed selects paint no options', find_text('Alpha') === null && find_text('Gamma') === null, true);

// A disabled select never opens its list.
await click_text('Nothing here');
await wait(40);
console.log('after disabled open:', all_text());
check('a disabled select stays shut', find_text('Solo') === null && val('frozen'), '');

// Open the list by clicking the trigger.
await click_text('Beta');
await wait(40);
console.log('after open:', all_text());
check('the option list opens', find_text('Alpha') !== null && find_text('Gamma') !== null, true);
check('the current option is flagged selected', props(find((n) => n.testId === 'select-opt-b'))['aria-selected'], true);

// Picking an option commits value + onchange and closes the list.
await click_test_id('select-opt-c');
await wait(40);
console.log('after pick:', all_text());
check('picked value lands', val('picked'), 'c');
check('onchange reports the picked value', val('last'), 'c');
check('the trigger relabels to the pick', text().includes('Gamma') && !text().includes('Alpha'), true);

// Re-open and pick from the other end of the list.
await click_text('Gamma');
await wait(40);
await click_test_id('select-opt-a');
await wait(40);
check('a second pick lands', [val('picked'), val('last')], ['a', 'a']);

// Optgroup headings render as labels and a disabled option cannot be chosen.
await click_text('Pick a colour');
await wait(40);
console.log('grouped open:', all_text());
check('optgroup headings paint', text().includes('Warm') && text().includes('Cool'), true);
await click_test_id('select-opt-g3');
await wait(40);
check('a disabled option is inert', [val('colour'), text().includes('Blue')], ['', true]);
await click_test_id('select-opt-g2');
await wait(40);
console.log('after group pick:', all_text());
check('a grouped option lands', val('colour'), 'g2');

// The clearable select hands an empty value back to the caller.
const clearBtn = find((n) => props(n)['aria-label'] === 'Clear selection');
check('a selected clearable field offers a clear control', clearBtn !== null, true);
await click(clearBtn!);
await wait(40);
console.log('after clear:', all_text());
check('clear empties the bound value', val('clr'), '');
check('the cleared trigger falls back to its placeholder', text().includes('Select an option'), true);
// Defect: the clear button was nested inside the trigger `<button>`, and a clickable child with no
// background fires ALONG WITH its clickable parent (gpuix-fractalsvelte starter/AGENTS.md), so the
// same press flipped `open` and reopened the list. Clearing must leave the popover shut.
check('clearing does not reopen the list', find_text('Three') === null, true);
// Escape closes the list: open it deliberately first, then dismiss.
await click_text('Select an option');
await wait(40);
check('the list opens for the escape path', find_text('Three') !== null, true);
press('escape');
await wait(40);
console.log('after escape:', all_text());
check('escape shuts the open list', find_text('Three') === null, true);

await screenshot(new URL('./select-shot.png', import.meta.url).pathname);
finish('select-probe', 20);
