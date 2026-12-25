import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	bounds,
	find_text,
	click_text,
	click_at,
	find,
	focus,
	press
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SwitchProbe.svelte';

mount_headless(Probe, { width: 480, height: 320 });
await wait(80);

const text = () => all_text().join(' ');
console.log('switch text:', text());

check('switch paints label and description', text().includes('Lamp') && text().includes('Room light'), true);
check('starts unchecked', text().includes('idle') && text().includes('a=false'), true);

// The label sits in a wrapper div inside the clickable row: without
// hitbox="self" the wrapper swallows the click and toggle never runs.
await click_text('Lamp');
await wait(60);
check('label click toggles', text().includes('a:true'), true);

// Click the drawn track itself (left of the label, gap-sm apart).
const lamp = bounds(find_text('Lamp')!);
await click_at(lamp.x - 16, lamp.y + 5);
await wait(60);
check('track click toggles back', text().includes('a:false'), true);

// A disabled switch stays inert through its label.
await click_text('Locked');
await wait(60);
check('disabled switch inert', text().includes('a:false') && !text().includes('never'), true);

// Keyboard: the track is a focusable div, so it carries its own Enter/Space handler rather than
// getting the renderer's `<button>`-only click synthesis.
const row = find((n) => n.type === 'div' && (n.customProps as Record<string, unknown> | undefined)?.role === 'switch');
check('the switch root is the role=switch node', Boolean(row), true);
focus(row!);
await wait(30);
press('space');
await wait(60);
check('Space toggles the focused switch', text().includes('a:true'), true);
press('enter');
await wait(60);
check('Enter toggles it back', text().includes('a:false'), true);

finish('switch-probe', 8);
