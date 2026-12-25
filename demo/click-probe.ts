import '../src/lib/index.ts';
import {
	mount_headless,
	click_text,
	click,
	find_text,
	element_of,
	all_text,
	wait,
	focus,
	press,
	check,
	finish
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ClickProbe.svelte';

mount_headless(Probe, { width: 300, height: 140 });
await wait(40);
const text = () => all_text().join(' ');
console.log('initial:', all_text());

check('the button paints its label', text().includes('OFF'), true);
check('initial caller state', text().includes('on=false clicks=0 last=none'), true);

await click_text('OFF');
console.log('after click_text:', all_text());
check('click flips the label', text().includes('ON'), true);
check('click commits to the caller', text().includes('on=true clicks=1 last=toggle'), true);

await click(element_of('ON')!);
console.log('after click:', all_text());
await wait(40);
check('second click flips back', text().includes('OFF') && text().includes('on=false clicks=2'), true);

await click_text('Plain');
await wait(40);
check('a sibling button has its own handler', text().includes('last=plain') && text().includes('clicks=2'), true);

await click_text('Locked');
await wait(40);
console.log('after disabled click:', all_text());
check('a disabled button stays inert', !text().includes('last=secret') && text().includes('last=plain'), true);

// GPUI's <button> is a tab stop: Enter and Space activate it without a pointer.
focus(element_of('OFF')!);
await wait(30);
press('enter');
await wait(40);
console.log('after enter:', all_text());
check('enter activates the focused button', text().includes('ON') && text().includes('clicks=3 last=toggle'), true);

press('space');
await wait(40);
console.log('after space:', all_text());
check('space activates it too', text().includes('OFF') && text().includes('clicks=4'), true);

check('the label node itself is rebuilt from state', find_text('OFF') !== null && find_text('ON') === null, true);
finish('click-probe', 10);
