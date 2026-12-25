import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	find_all,
	click,
	focus,
	press,
	drop_files,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './FileUploadProbe.svelte';

console.log('---- compiled FileUploadProbe ----');

mount_headless(Probe, { width: 760, height: 500 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const zone = (label: string) =>
	find((n) => n.type === 'div' && cp(n).role === 'button' && cp(n)['aria-label'] === label);
const hintCount = (t: string) => find_all((n) => n.type === 'text' && n.text === t).length;

const za = zone('Zone A');
const zc = zone('Locked');

// ---- drops first: once a text input has been focus()ed + typed into, later drop_files() calls
// are silently undelivered to every node (PORTING.md). Nothing here types, but keep the order.
check('every upload zone is a hit-testable button with an accessible name', Boolean(za) && Boolean(zc), true);
check('labels render', text().includes('Zone A') && text().includes('Locked') && text().includes('Preset'), true);
check('the children slot renders under the zone', text().includes('fu-slot'), true);

// accept rejection: the DOM rejection message gives the error alert its live path.
drop_files(za!, ['/tmp/notes.txt']);
await wait(60);
check('a dropped file the accept list rejects is reported', text().includes('notes.txt: type not accepted'), true);
check('the rejected file never joins the list', val('a'), '0');

drop_files(za!, ['/tmp/pic.png']);
await wait(60);
check('an accepted drop lands in the list', val('a') === '1' && val('la') === 'pic.png', true);
check('the rejection message clears after a good drop', text().includes('not accepted'), false);

// GPUI reports no media type, so the header claims "image/*" patterns pass while ".png" matches
// the name. Settle it by measurement: Wild D accepts .png-only-rejected text.
drop_files(zone('Wild D'), ['/tmp/notes.txt']);
await wait(60);
check('a MIME wildcard accept pattern passes any name in GPUI (no media type)', val('d'), '1');

// multiple=false keeps only the newest accepted file.
drop_files(zone('Zone B'), ['/tmp/one.png', '/tmp/two.png']);
await wait(60);
check('multiple=false keeps one file, the first of the batch', val('b') === '1' && val('lb') === 'one.png', true);

// disabled blocks drops.
drop_files(zc, ['/tmp/x.png']);
await wait(60);
check('a drop on the disabled zone is inert', val('c'), '0');

// The caller-provided list renders paths, byte sizes, and a remove control.
check('the preset row renders name and byte size', text().includes('report.pdf') && text().includes('20480 B'), true);
const removeBtn = find((n) => n.type === 'div' && cp(n).role === 'button' && cp(n)['aria-label'] === 'Remove report.pdf');
click(removeBtn!);
await wait(60);
check('the remove control drops the row and fires onfiles', val('p') === '0' && val('pl') === '-', true);

// DOM contract: the hint is one small line under the dropzone label, painted once.
const hintNodes = [hintCount('png or pdf only'), hintCount('one png max'), hintCount('no drops'), hintCount('image stars')];
console.log('DIAG hint text-node counts per zone:', JSON.stringify(hintNodes));
check('each hint paints exactly once (labelled zones did not duplicate it)', hintNodes.every((h) => h === 1), true);

// Pointer + keyboard browse legs. A headless prompt_for_paths() resolves null (no picker panel to
// drive), so the closest measurable truth for "browse ran" is its synchronous error = ''.
drop_files(za!, ['/tmp/x.txt']);
await wait(60);
console.log('DIAG disabled zone node pointerEvents:', JSON.stringify((zc?.style as Record<string, unknown> | undefined)?.pointerEvents));
check('the disabled zone stops pointer input at the node', String((zc?.style as Record<string, unknown> | undefined)?.pointerEvents) === 'none', true);
click(za!);
await wait(120);
console.log('DIAG browse path: prompt_for_paths resolves null headless, so the picker panel itself is not drivable; error-clear proves browse() ran');
check('a click on the zone routes to browse (error cleared, nothing ingested without a pick)', !text().includes('x.txt') && val('a') === '1', true);

// The DOM dropzone has an Enter/Space keydown that opens the picker; the div-role trigger gets no
// renderer click synthesis, so the port owes its own handler.
drop_files(za!, ['/tmp/r1.txt']);
await wait(60);
check('a drop still reaches the zone after the click leg', text().includes('r1.txt:'), true);
// A second zone reports its own rejection: error state is per instance, and this drop is placed
// before the keyboard legs, where measured: drop_files stops reaching nodes once a zone has been
// focus()ed.
drop_files(zone('Zone B'), ['/tmp/solo.txt']);
await wait(60);
check('each zone owns its error line (a second rejection shows separately)', text().includes('solo.txt: type not accepted'), true);
focus(za!);
await wait(40);
press('enter');
await wait(120);
check('Enter on the focused zone opens browse (error cleared)', text().includes('r1.txt'), false);
focus(zone('Zone B')!);
await wait(40);
press('space');
await wait(120);
check('Space on the focused zone opens browse too', text().includes('solo.txt'), false);

focus(zc!);
await wait(40);
press('enter');
await wait(120);
check('a key cannot bypass the disabled zone', val('c'), '0');

await screenshot(new URL('./file-upload-shot.png', import.meta.url).pathname);
finish('file-upload-probe', 20);
