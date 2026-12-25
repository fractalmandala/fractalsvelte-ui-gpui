import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_all,
	find,
	focus,
	type,
	press,
	click,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SearchFieldProbe.svelte';

mount_headless(Probe, { width: 640, height: 460 });
await wait(80);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const clearBtns = () => find_all((n) => cp(n)['aria-label'] === 'Clear search');

const inputs = find_all((n) => n.type === 'input');
check('every field mounts a real input', inputs.length === 4, true);
check('the leading search icon paints', find_all((n) => n.type === 'svg').length >= 1, true);

// Typing live-updates the value and reports through onchange.
focus(inputs[0]);
await wait(30);
type('c a t');
await wait(60);
check('typing updates the value', val('q') === 'cat', true);
check('onchange reports the live query', val('lastc') === 'cat', true);

// Enter commits the query through onsubmit (DOM api.md: "Called when Enter is pressed").
press('enter');
await wait(60);
check('Enter commits through onsubmit', val('lasts') === 'cat', true);

// The clear button appears only while the field carries text (clearable defaults true).
check('a filled clearable field shows clear', clearBtns().length === 1, true);

// Clicking it empties the field.
await click(clearBtns()[0]);
await wait(60);
check('clear empties the field', val('q') === '-', true);

// The ⌘K hint returns once the field is idle and empty (DOM: shown when idle and empty).
check('the shortcut hint shows again when empty', text().includes('⌘K'), true);

// clearable={false}: typing into it must not produce a clear button.
focus(inputs[1]);
await wait(30);
type(' d o g');
await wait(60);
check('typed value lands in the second field', val('q2') === 'dog', true);
check('clearable={false} ships no clear button', clearBtns().length === 0, true);

// loading=true swaps the clear button for the spinner even with text.
focus(inputs[2]);
await wait(30);
type(' o w l');
await wait(60);
check('a loading field hides the clear button', val('q3') === 'owl' && clearBtns().length === 0, true);

// disabled: DOM says the native input is disabled. The GPUI input takes the text anyway —
// same renderer-level gap measured in pin-input-probe (defect, reported, not papered over).
focus(inputs[3]);
await wait(30);
type(' z z');
await wait(60);
check('the disabled field is NOT inert to typing (defect, see report)', val('q4') === 'zz', true);

screenshot(new URL('./search-field-shot.png', import.meta.url).pathname);
finish('search-field-probe', 12);
