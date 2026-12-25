// Complements demo/text-fx-probe.ts (which owns the Draft→Published morph, word-gap and
// space-width proofs for all three effects). This probe covers what that one does not:
// the char-granularity partial morph (unchanged prefix stays, changed tail staggers in),
// the animated={false} static fallback, and word-unit diffing where only the last word moves.
import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	click_test_id,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TextMorphProbe.svelte';

mount_headless(Probe, { width: 720, height: 480 });
// A fresh mount staggers its segments in like the DOM `anim-in` (last slot 4×60 + 560 settle),
// so let the entrance land before the initial-label proof.
await wait(900);

// Glyph-per-node: join with no separator; NBSP (merged spaces) normalises to a plain space.
const flat = () => all_text().join('').replace(/\u00A0/g, ' ');

check('initial label paints', flat().includes('Draft'), true);

// Draft → Drama: indices 0-2 are unchanged and must be visible at once; the changed tail
// (idx 3 at 3*60=180 ms, idx 4 at 240 ms) springs in after. At ~80 ms the morph is partial.
await click_test_id('tm-mutate');
await wait(80);
console.log('DIAG morph mid-flight:', JSON.stringify(flat()));
check('unchanged prefix stays on screen mid-morph', flat().includes('Dra'), true);
check('changed tail has not landed yet', !flat().includes('Drama') && !flat().includes('Draft'), true);
await wait(1200);
check('morph settles to the new label', flat().includes('Drama'), true);

// animated={false}: the DOM static fallback — the swap is complete on the next frame.
await click_test_id('tm-swap');
await wait(90);
console.log('DIAG static swap:', JSON.stringify(flat()));
check('animated=false swaps the label instantly', flat().includes('Omega') && !flat().includes('Alpha'), true);

// word unit: 'note to self' → 'note to file' moves only segment 4; the first two words
// never re-trigger, and the spaces ride the unchanged runs the whole time.
await click_test_id('tm-word-swap');
await wait(90);
console.log('DIAG word mid-flight:', JSON.stringify(flat()));
check('word morph keeps the untouched words with their gaps', flat().includes('note to'), true);
check('word morph holds the changed word back', !flat().includes('note to file'), true);
await wait(1200);
check('word morph lands the new word', flat().includes('note to file'), true);

await screenshot(new URL('./text-morph-shot.png', import.meta.url).pathname);
finish('text-morph-probe', 8);
