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
import Probe from './TagInputProbe.svelte';

mount_headless(Probe, { width: 640, height: 420 });
await wait(80);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};

// The DOM contract: tags render in order before the draft input.
check('existing tags paint as chips', text().includes('alpha') && text().includes('beta'), true);
check('initial count reaches the readout', val('n') === '2', true);
const input = find((n) => n.type === 'input')!;
check('a real input node is the draft', input !== null, true);

// Enter commits the draft as a tag and fires onchange.
focus(input);
await wait(30);
type(' g a m m a');
press('enter');
await wait(60);
check('Enter adds the tag', val('tags').includes('gamma') && val('n') === '3', true);
check('onchange reports the new count', val('last') === '3', true);

// Dedupe: the DOM default (allowDuplicates=false) refuses a repeat; it is reported by not adding.
type(' a l p h a');
press('enter');
await wait(60);
check('a duplicate tag is refused', val('n') === '3', true);
// A refused draft stays in the field (the port clears it only on a successful add) — back out.
for (let i = 0; i < 5; i++) press('backspace');
await wait(40);
// DIVERGENCE (reported): DOM dedupe is case-insensitive (TagInputRoot.svelte:81 lowercases both
// sides); the port compares verbatim (TagInput.svelte:44), so 'ALPHA' would slip through.
// Uppercase cannot be typed reliably in the harness, so the gap is pinned from source, not here.

// max: the field caps at maxTags=4 — fill it, then try one over.
type(' d e l t a');
press('enter');
await wait(60);
check('a legal add passes the cap', val('n') === '4', true);
type(' e c h o');
press('enter');
await wait(60);
check('max refuses the fifth tag', val('n') === '4', true);
// The refused draft stays in the field (the port only clears it on a successful add) — back out of it.
for (let i = 0; i < 4; i++) press('backspace');
await wait(40);

// Removal through the chip's own close button (DOM removes via Backspace; the port removed that
// path — GPUI eats Backspace inside a field — and moved deletion onto the chips, per its header).
const removeBeta = find((n) => cp(n)['aria-label'] === 'Remove beta' && cp(n).role === 'button');
check('removable chips expose their close buttons', removeBeta !== null, true);
console.log('before remove:', text());
await click(removeBeta!);
await wait(60);
console.log('after remove:', text());
check('clicking a chip close removes it', val('tags') === 'alpha,gamma,delta' && val('last') === '3', true);

// Empty and whitespace-only drafts never produce a tag.
press('enter');
await wait(40);
type('space space');
press('enter');
await wait(60);
check('blank drafts are ignored', val('n') === '3', true);

// DIVERGENCE (reported): the DOM Root splits commas/newlines on paste and typing; this port has no
// comma path — typing 'a , b' + Enter leaves the draft text in the field and adds nothing until
// Enter splits it as one tag 'a , b'. Measured: the comma alone commits nothing.
type(' , x');
await wait(60);
check('a comma does not commit a tag (gap vs DOM contract)', val('n') === '3', true);

screenshot(new URL('./tag-input-shot.png', import.meta.url).pathname);
finish('tag-input-probe', 12);
