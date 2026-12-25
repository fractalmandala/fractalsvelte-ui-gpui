import {
	mount_headless,
	click_at,
	point_of,
	find_text,
	find_test_id,
	bounds,
	all_text,
	wait,
	focus,
	press,
	check,
	finish
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './DivProbe.svelte';
mount_headless(Probe, { width: 300, height: 200 });
await wait(40);
const text = () => all_text().join(' ');
const state = () => (text().match(/box=\S+ outer=\S+ key=\S+/) ?? [''])[0];
console.log('at', JSON.stringify(point_of(find_text('clicked 0'))));
console.log('initial:', text());

check('plain div paints its text', text().includes('clicked 0'), true);
check('nothing counted yet', state().startsWith('box=0 outer=0'), true);

// A click on the div's own box runs its handler.
let b = point_of(find_text('clicked 0'));
await click_at(Math.round(b.x + 40), Math.round(b.y));
await wait(40);
console.log('after box click:', text());
check('clicking the div runs its onclick', text().includes('clicked 1'), true);
check('the click also reaches the ancestor div', state().includes('box=1 outer=1'), true);

// A second click accumulates on the same element.
b = point_of(find_text('clicked 1'));
await click_at(Math.round(b.x + 40), Math.round(b.y));
await wait(40);
console.log('after second click:', text());
check('clicks accumulate', state().includes('box=2 outer=2'), true);

// The parent's own area: its handler runs and the child's does not.
await click_at(260, 150);
await wait(40);
console.log('after outer click:', text());
check('the outer div answers for its own area', state().includes('box=2 outer=3'), true);

// hitbox="self": the div reports the geometry it was given.
const box = find_test_id('box');
check('the div reports painted bounds', Boolean(box && bounds(box).width >= 200 && bounds(box).height >= 40), true);

// A focusable div receives keys from the window's focused element.
focus(find_test_id('keyzone')!);
await wait(30);
press('a');
await wait(30);
console.log('after key:', text());
check('onkeydown fires on a plain div', text().includes('key=a'), true);

press('enter');
await wait(30);
console.log('after enter:', text());
check('named keys reach the div', text().includes('key=enter'), true);

// Clicking the box still works after the key focus moved.
b = point_of(find_text('clicked 2'));
await click_at(Math.round(b.x + 40), Math.round(b.y));
await wait(40);
check('click and key handlers coexist', text().includes('clicked 3') && state().includes('key=enter'), true);

finish('div-probe', 10);
