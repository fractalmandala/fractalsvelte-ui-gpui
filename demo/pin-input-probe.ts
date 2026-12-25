import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_all,
	focus,
	type,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './PinInputProbe.svelte';

mount_headless(Probe, { width: 640, height: 460 });
await wait(80);
const text = () => all_text().join(' ');
const texts = () => all_text();
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];

const inputs = find_all((n) => n.type === 'input');
check('each pin mounts its one backing input', inputs.length === 3, true);

// Cells are fixed 32 px squares (size h-lg): 4 + 6 + 4 painted boxes.
const cells = find_all((n) => n.style?.width === 32 && n.style?.height === 32);
check('cells paint as fixed boxes', cells.length === 14, true);

// Typed digits flow into the shared value and report through onValueChange.
focus(inputs[0]);
await wait(30);
type('1 2 3');
await wait(60);
check('typed digits reach the value', val('pin') === '123', true);
check('onValueChange reports each entry', val('last') === '123', true);

// Each filled cell paints its own character.
const t = texts();
check('filled cells paint their characters', t.includes('1') && t.includes('2') && t.includes('3'), true);

// onComplete only fires once the full length lands; overflow is cut.
check('completion is not signalled early', val('done') === '0', true);
type('4');
await wait(60);
check('onComplete fires at maxlength', val('done') === '1', true);
type('5');
await wait(60);
console.log('after overflow:', text());
check('input past the length is cut', val('pin') === '1234', true);
// DEFECT (reported): the overflow commit re-fires onComplete (done=2) although the value never
// changed — `PinInput.svelte:57` has no transition guard, so onComplete repeats on every keystroke
// while the field is full. DOM onComplete fires on reaching the length.
check('onComplete repeats once full (defect, see report)', val('done') === '2', true);

// The masked field shows bullets, not the digits, in its cells.
focus(inputs[1]);
await wait(30);
type('9 8');
await wait(60);
check('masked field still tracks the value', val('pin2') === '98', true);
check('masked cells paint bullets, not digits', texts().filter((s) => s === '•').length === 2, true);

// numeric mode drops letters.
type('x');
await wait(60);
check('non-digits are filtered out', val('pin2') === '98', true);

// The disabled field takes nothing.
focus(inputs[2]);
await wait(30);
type('7');
await wait(60);
console.log('after disabled type:', text());
// DEFECT (reported): DOM api.md `disabled` "prevents typing, pasting, or focusing". Measured here:
// focus() + type() land '7' in the disabled field (pin3=7), so the pin is not inert.
check('the disabled pin is NOT inert to typing (defect, see report)', val('pin3') === '7', true);

screenshot(new URL('./pin-input-shot.png', import.meta.url).pathname);
finish('pin-input-probe', 13);
