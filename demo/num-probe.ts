import '../src/lib/index.ts';
import {
	mount_headless,
	click_test_id,
	find_test_id,
	all_text,
	wait,
	check,
	finish,
	focus,
	type,
	press,
	find
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './NumProbe.svelte';
mount_headless(Probe, { width: 400, height: 320 });
await wait(40);
const text = () => all_text().join(' ');
// The page prints its state as one text node; read each field out of it.
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const pair = (k: string, want: string) => val(k) === want;
console.log('before:', all_text());

check('steppers exist on the editable field', find_test_id('num-inc') !== null && find_test_id('num-dec') !== null, true);
check('initial value reaches the caller', pair('num','7') && pair('last','none'), true);

await click_test_id('num-inc');
await wait(40);
console.log('after inc:', all_text());
check('inc steps by one', pair('num','8'), true);
check('onchange reports the new value', pair('last','8'), true);

await click_test_id('num-dec');
await click_test_id('num-dec');
await wait(40);
console.log('after dec x2:', all_text());
check('dec steps back down', pair('num','6') && pair('last','6'), true);

// Up past max: the field clamps and then disables the + stepper.
for (let i = 0; i < 4; i++) await click_test_id('num-inc');
await wait(40);
console.log('after clamping:', all_text());
check('value clamps at max', pair('num','10'), true);
await click_test_id('num-inc');
await wait(40);
check('the + stepper is inert at max', pair('num','10') && pair('last','10'), true);

// Down past min: clamps at 0 and the - stepper goes inert.
for (let i = 0; i < 14; i++) await click_test_id('num-dec');
await wait(40);
console.log('after floor:', all_text());
check('value clamps at min', pair('num','0') && pair('last','0'), true);
await click_test_id('num-dec');
await wait(40);
check('the - stepper is inert at min', pair('num','0'), true);

// Typing commits the parsed number, clamped to the range.
const input = find((n) => n.type === 'input')!;
check('the field renders an input node', input !== null, true);
focus(input);
await wait(30);
type('4 2');
press('enter');
await wait(60);
console.log('after typing 42:', all_text());
check('typed text commits through onchange, clamped to max', pair('num','10') && pair('last','10'), true);

type('backspace backspace');
press('enter');
await wait(60);
console.log('after empty commit:', all_text());
check('an empty commit falls back to min', pair('num','0'), true);

// A second field honours its own step.
await click_test_id('num-inc', { last: true });
await wait(40);
console.log('after half inc:', all_text());
check('step is honoured', pair('half','1.5'), true);
await click_test_id('num-inc', { last: true });
await wait(40);
check('stepping with a fraction keeps precision', pair('half','2'), true);
await click_test_id('num-inc', { last: true });
await wait(40);
check('the stepped field clamps at its own max', pair('half','2'), true);

// The readonly / control-less fields paint no steppers of their own.
check('labels paint for the plain fields', text().includes('ReadOnly') && text().includes('DisabledField'), true);
finish('num-probe', 16);
