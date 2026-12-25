import '../src/lib/index.ts';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SegmentedControlProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(80);
const text = () => all_text().join(' ');

check('segments paint', text().includes('Sun Day') && text().includes('Star Year'), true);

// Selecting a segment moves the value; the pressed one is not a toggle-off
// (radiogroup semantics per api.md: value "" only means "nothing chosen",
// segments set it, they do not clear it).
await click_text('Moon Week');
await wait(60);
check('segment click selects', text().includes('seg=week'), true);
await click_text('Moon Week');
await wait(60);
check('re-press keeps the selection', text().includes('seg=week'), true);
await click_text('Sun Day');
await wait(60);
check('selection moves to another segment', text().includes('seg=day'), true);

// A disabled segment cannot be pressed.
await click_text('Star Year');
await wait(60);
check('disabled segment inert', text().includes('seg=day'), true);

// Canonical (api.md): the root default value is "" = nothing chosen, and
// `disabled` makes every segment inert. navigation/SegmentedControl.svelte
// runs its first-option auto-select $effect.pre without honouring `disabled`,
// so a disabled control self-selects — that check failing is the reported
// defect, not a probe to relax.
check('disabled group holds no selection', text().includes('off=[]'), true);

await screenshot(new URL('./segmented-control-shot.png', import.meta.url).pathname);
finish('segmented-control-probe', 6);
