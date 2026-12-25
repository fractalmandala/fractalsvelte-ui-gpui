import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_test_id,
	bounds,
	click_at,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './WaveformProbe.svelte';

mount_headless(Probe, { width: 700, height: 420 });
await wait(120);
screenshot('demo/waveform-shot.png');

const state = (k: string) => (all_text().join(' ').match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];

check('band measures its own width', bounds(find_test_id('wf')!).width > 300, true);
check('initial progress paints', state('progress') === '35', true);

// Seek by x position inside the band: a quarter of the way in is a quarter played.
const band = bounds(find_test_id('wf')!);
await click_at(band.x + band.width * 0.25, band.y + 20);
await wait(60);
const q = Number(state('progress'));
check('a click seeks to its position', q > 15 && q < 40, true);

await click_at(band.x + band.width * 0.92, band.y + 20);
await wait(60);
check('a click near the end seeks high', Number(state('progress')) > 80, true);

// interactive={false} must not move the shared value at all.
const before = state('progress');
const quiet = bounds(find_test_id('wf-quiet')!);
await click_at(quiet.x + quiet.width * 0.5, quiet.y + 20);
await wait(60);
check('a passive band ignores the click', state('progress') === before, true);
check('the passive band still paints its bars', quiet.height > 30, true);

finish('waveform-probe', 6);
