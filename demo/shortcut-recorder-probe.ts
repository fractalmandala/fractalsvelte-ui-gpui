import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	press,
	click_test_id
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ShortcutRecorderProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(60);

const text = () => all_text().join(' ');

check('placeholder while unbound', text().includes('No shortcut'), true);
check('helper line shows', text().includes('Bind a combo here'), true);

// Enter capture through the trigger, then commit a chord via a window keydown.
await click_test_id('shortcut-recorder-trigger');
await wait(40);
check('recording state shows', text().includes('Press a key combination'), true);

await press('cmd-k');
await wait(40);
check('chord committed to value', text().includes('value=mod+k'), true);
check('chord renders as keycaps', text().includes('⌘') && text().includes('K'), true);
check('commit notice', text().includes('Recorded ⌘ K'), true);

// Escape during a later capture cancels without touching the bound chord.
await click_test_id('shortcut-recorder-trigger');
await wait(40);
check('re-entered recording', text().includes('Press a key combination'), true);
await press('escape');
await wait(40);
check('escape cancelled capture', !text().includes('Press a key combination'), true);
check('escape kept the chord', text().includes('value=mod+k'), true);

// Reserved chords are refused with a danger hint; the old value survives.
// `reserved` takes canonical chord ids (DOM contract), so the caller writes
// `mod+q`, not a platform glyph.
await click_test_id('shortcut-recorder-trigger');
await wait(40);
await press('cmd-q');
await wait(40);
check('reserved chord refused', text().includes('⌘ Q is reserved'), true);
check('reserved left the value', text().includes('value=mod+k'), true);
await press('escape');
await wait(40);

// A bare key without a modifier is refused while requireModifier is on.
await click_test_id('shortcut-recorder-trigger');
await wait(40);
await press('k');
await wait(40);
check('bare key refused', text().includes('Add a modifier key to the shortcut'), true);
await press('escape');
await wait(40);

// Clear resets the bound chord. The DOM hint layers `notice` under `helper`,
// so with a standing helper set the clear notice is deliberately silent.
await click_test_id('shortcut-recorder-clear');
await wait(40);
check('clear emptied the value', text().includes('value=(empty)'), true);
check('helper line survives clear', text().includes('Bind a combo here'), true);
check('placeholder back', text().includes('No shortcut'), true);

await screenshot(new URL('./shortcut-recorder-shot.png', import.meta.url).pathname);
finish('shortcut-recorder-probe', 15);
