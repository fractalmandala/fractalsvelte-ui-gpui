import '../src/lib/index.ts';
import '../src/lib/styles/ports/InlineEdit.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	click_test_id,
	find_test_id,
	bounds,
	press,
	type
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './InlineEditProbe.svelte';

mount_headless(Probe, { width: 720, height: 620 });
await wait(60);
const text = () => all_text().join(' ');
const nickNow = () => (text().match(/nick=(\S+)/) ?? [])[1] ?? '';

check('displays paint', text().includes('Studio') && text().includes('Locked'), true);
check('empty value shows emptyText dotted', text().includes('Nothing set') && text().includes('Set a bio'), true);

// disabled blocks entering edit mode.
await click_text('Locked');
await wait(40);
check('disabled blocks editing', !text().includes('Save'), true);

// Display -> edit round trip from an empty value.
await click_text('Nothing set');
await wait(40);
check('display opens the field', text().includes('Save') && text().includes('Cancel'), true);
// GPUI paints no placeholder glyph, so the field leg is proved by the input node
// itself: it mounts as a real, measurable text field.
const field = find_test_id('ie2-field');
const fieldBox = field ? bounds(field) : null;
check(
	'the field mounts as a measurable text input',
	!!field && !!fieldBox && fieldBox.width > 40 && fieldBox.height > 0,
	true
);

// The Save button commits; the value reaches the caller and the display face
// returns (edit -> display leg).
await click_test_id('ie2-field');
await wait(30);
type('n i n a');
await wait(60);
await click_text('Save');
await wait(60);
check('committed value reaches the caller', text().includes('nick=nina'), true);
check('field closed back to display', !text().includes('Cancel'), true);
check('onSave fired once', text().includes('saves=1'), true);
check('async save flashes the saved phase', text().includes('phase=saved'), true);

// Enter commits through the field's submit path.
await click_text('nina');
await wait(40);
await click_test_id('ie2-field');
await wait(30);
type('!');
press('enter');
await wait(60);
check('Enter commits the draft', nickNow().includes('!'), true);
check('Enter closed the editor', !text().includes('Cancel') && text().includes('saves=2'), true);

// Escape cancels: the draft is discarded, the value untouched.
const before = nickNow();
await click_text(before);
await wait(40);
check('re-opened for the cancel leg', text().includes('Cancel'), true);
await click_test_id('ie2-field');
await wait(30);
type('junk');
press('escape');
await wait(60);
check('Escape closes the editor', !text().includes('Cancel'), true);
check('Escape restores the value', text().includes(`nick=${before}`), true);

// A rejected async save rolls the value back and paints the failure message.
await click_text('Set a bio');
await wait(40);
await click_test_id('ie4-field');
await wait(30);
type('h e l l o');
await click_text('Save');
await wait(40);
check('pending phase drives the promise', text().includes('phase=pending'), true);
// The demo's onSave rejects at 220 ms, so the rollback lands after that.
await wait(340);
check('rejected save rolls the value back', text().includes('bio= ') || /bio=\s/.test(text()), true);
check('rollback paints the failure message', text().includes('could not be saved'), true);
check('phase lands on failed', text().includes('phase=failed'), true);

await screenshot(new URL('./inline-edit-shot.png', import.meta.url).pathname);
finish('inline-edit-probe', 18);
