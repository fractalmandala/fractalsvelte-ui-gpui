import '../src/lib/index.ts';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text, click_at, find_text, point_of, type } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './PasswordFieldProbe.svelte';

mount_headless(Probe, { width: 640, height: 420 });
await wait(60);
const text = () => all_text().join(' ');

check('placeholder paints', text().includes('secret'), true);

// Focus the transparent input that lives inside the field frame, then type.
const ph = find_text('secret');
if (ph) {
	const p = point_of(ph);
	await click_at(p.x + 30, p.y);
	await wait(30);
	type('h u n t e r 2');
	await wait(60);
}

check('typed value reaches the caller', text().includes('pass=hunter2'), true);
check('hidden state renders masking', text().includes('•••••••'), true);
check('plain text not painted while hidden', !text().includes('secret'), true);

await click_text('ShowText');
await wait(60);
check('toggle flips to revealed', text().includes('HideText') && text().includes('visible=true'), true);
// The revealed field paints its value as its own text node; while masked it only lives inside `pass=…`.
check('revealed text replaces bullets', all_text().includes('hunter2'), true);

await click_text('HideText');
await wait(60);
check('toggle re-masks', text().includes('•••••••') && text().includes('visible=false') && !all_text().includes('hunter2'), true);
check('caller value survives the round trip', text().includes('pass=hunter2'), true);

await screenshot(new URL('./password-field-shot.png', import.meta.url).pathname);
finish('password-field-probe', 8);
