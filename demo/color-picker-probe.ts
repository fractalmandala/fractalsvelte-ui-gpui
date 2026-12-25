import '../src/lib/index.ts';
import {
	all_text,
	bounds,
	check,
	click_at,
	finish,
	find,
	find_text,
	focus,
	mount_headless,
	press,
	screenshot,
	tree,
	type,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ColorPickerProbe.svelte';

mount_headless(Probe, { width: 760, height: 520 });
await wait(120);

const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const st = (n: unknown) => (n as { style?: Record<string, string | number> })?.style ?? {};
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];

/** Every node below the wrapper `testid` that `pred` accepts, in document order. */
function under(id: string, pred: (n: any) => boolean) {
	const root = tree();
	let host: any = null;
	const hunt = (n: any): void => {
		if (n.testId === id) host = n;
		for (const c of n.children ?? []) hunt(c);
	};
	hunt(root);
	const out: any[] = [];
	const grab = (n: any): void => {
		if (pred(n)) out.push(n);
		for (const c of n.children ?? []) grab(c);
	};
	if (host) grab(host);
	return out;
}
/** The swatch grid of one picker. Snapshots are per-call, so state is always read fresh. */
const swatches = (id: string) => under(id, (n) => cp(n).role === 'radio');
/** The hex field node of one picker (absent when `showInput={false}`). */
const field = (id: string) => under(id, (n) => n.type === 'input')[0];
/** The field's frame box — the only node that carries the invalid border. */
const frame = (id: string) => under(id, (n) => n.type === 'div' && n.style?.height === 32)[0];
/** The preview chip in the label row. */
const chip = (id: string) => under(id, (n) => n.style?.width === 14 && n.style?.height === 14)[0];
const colourOf = (n: unknown) => String(st(n).backgroundColor ?? '').toLowerCase();
const borderOf = (n: unknown) => String(st(n).borderColor ?? '').toLowerCase();
/** The colour the component last authored into the hex field. */
const draft = (id: string) => String(cp(field(id)).value ?? '');
const pickAt = async (id: string, i: number) => {
	const b = bounds(swatches(id)[i]);
	await click_at(Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2));
	await wait(80);
};

console.log('mounted:', text());

// ---- resting geometry -------------------------------------------------------
const sw = bounds(swatches('cpTint')[0]);
check('the palette ships one swatch per preset', swatches('cpTint').length, 8);
check('a swatch is a 22x22 target', Math.abs(sw.width - 22) <= 1 && Math.abs(sw.height - 22) <= 1, true);
check('the hex field is a real input node', field('cpTint')?.type, 'input');
check('the field starts on the bound colour', draft('cpTint'), '#3b82f6');
check('the preview chip paints the bound colour inline', colourOf(chip('cpTint')), '#3b82f6');
check('an empty value leaves the chip on the neutral border colour', colourOf(chip('cpBlank')), '#e6e0de');
check('the picked swatch carries its state in the border', borderOf(swatches('cpTint')[1]), '#16100e');
check('an unpicked swatch keeps a transparent border', borderOf(swatches('cpTint')[2]), 'transparent');
check('the description line paints', find_text('Pick a highlight') !== null, true);
check('the bound value is the report channel — no callback the DOM lacks', val('tint'), '#3b82f6');

// ---- a real click through the swatch grid -----------------------------------
await pickAt('cpTint', 4);
console.log('after a preset click:', text());
check('clicking a swatch picks its colour', val('tint'), '#ef4444');
check('the chip follows the pick', colourOf(chip('cpTint')), '#ef4444');
check('the border marker moves onto the picked swatch', borderOf(swatches('cpTint')[4]), '#16100e');
check('and leaves the one it replaced', borderOf(swatches('cpTint')[1]), 'transparent');
check('the field re-presents the picked colour', draft('cpTint'), '#ef4444');

// ---- keyboard: the renderer's lowercase vocabulary --------------------------
check('a live swatch is a tab stop', cp(swatches('cpTint')[0]).tabIndex ?? null, 0);
focus(swatches('cpTint')[3]!);
await wait(40);
press('enter');
await wait(80);
console.log('after enter on a swatch:', val('tint'));
check('Enter picks the focused swatch', val('tint'), '#ec4899');
focus(swatches('cpTint')[6]!);
await wait(40);
press('space');
await wait(80);
console.log('after space on a swatch:', val('tint'));
check('Space picks it too — the grid answers the keys, `div` gets no button synthesis', val('tint'), '#64748b');

// ---- the hex field: normalise, reject, keep the value honest ----------------
focus(field('cpBlank')!);
await wait(40);
type('ABCDEF');
await wait(90);
console.log('after typing a bare hex:', val('blank'), draft('cpBlank'));
check('a typed bare hex is accepted as a colour', val('blank'), '#abcdef');
check('and stored lowercase, as the contract demands', val('blank') === val('blank').toLowerCase() && !val('blank').includes('ABCDEF'), true);
check('the field re-presents the normalised hex, not the typed one', draft('cpBlank'), '#abcdef');

focus(field('cpTint')!);
await wait(40);
type('zz');
await wait(90);
console.log('after typing an invalid hex:', val('tint'), draft('cpTint'));
check('an invalid hex never reaches the bound value', val('tint'), '#64748b');
check('and it is rolled out of the field instead of sitting there', draft('cpTint'), '#64748b');
check('the chip still shows the accepted colour', colourOf(chip('cpTint')), '#64748b');
press('enter');
await wait(80);
check('Enter on an invalid draft changes nothing', val('tint'), '#64748b');

// ---- the error path ---------------------------------------------------------
check('a string error paints its message', find_text('Pick a brighter colour') !== null, true);
check('as an alert node', under('cpShade', (n) => cp(n).role === 'alert').length, 1);
check('in the danger colour', String(st(under('cpShade', (n) => cp(n).role === 'alert')[0]).color ?? '').toLowerCase(), '#ef0028');
check('and the field itself goes invalid', borderOf(frame('cpShade')), '#ef0028');
check('a healthy picker keeps the neutral frame', borderOf(frame('cpTint')), '#e6e0de');
check('the invalid field says so to a reader', 'aria-invalid' in cp(field('cpShade')), true);
check('the valid field carries no invalid mark', 'aria-invalid' in cp(field('cpTint')), false);

// ---- palette robustness -----------------------------------------------------
check('a palette may repeat a colour: all four swatches render', swatches('cpShade').length, 4);
check('selection is by colour, so both copies light up', [0, 2].map((i) => borderOf(swatches('cpShade')[i])), [
	'#16100e',
	'#16100e'
]);

// ---- the two show* switches -------------------------------------------------
check('showInput={false} drops the field', field('cpFieldless') ?? null, null);
check('and keeps the grid', swatches('cpFieldless').length, 2);
check('showPresets={false} drops the grid', swatches('cpSwatchless').length, 0);
check('and keeps the field', field('cpSwatchless')?.type, 'input');

// ---- disabled ---------------------------------------------------------------
await pickAt('cpLocked', 1);
focus(swatches('cpLocked')[0]!);
await wait(40);
press('enter');
await wait(80);
console.log('after attacking the disabled picker:', val('locked'));
check('a disabled picker ignores the pointer and the keys', val('locked'), '#10b981');
check('a disabled swatch leaves the tab order', cp(swatches('cpLocked')[0]).tabIndex ?? null, null);
check('and ships neither clicks nor colour: it is washed out', st(swatches('cpLocked')[0]).pointerEvents ?? null, 'none');
check('the disabled field refuses typing as well', cp(field('cpLocked')).disabled, true);

// ---- honest degradations ----------------------------------------------------
// GPUI has no `<input type="color">`: the DOM's ColorPicker.Native part has no node here at all, so the
// swatch grid and the hex field carry the whole control (see the @component header).
const wells = under('cpTint', () => true).filter((n) => n.type === 'input' && cp(n).type === 'color');
check('there is no native colour well anywhere in the tree', wells.length, 0);
// `aria-checked` is dropped by the attribute ceiling — the inline border above is the only state carrier.
check('a swatch ships no aria-checked, as the ceiling predicts', 'aria-checked' in cp(swatches('cpTint')[0]), false);
// core/Input exposes `label` as visible text only, so the field has no accessible name to pass on.
check('the hex field is named by its placeholder, not an aria-label', cp(field('cpTint'))['aria-label'] ?? null, null);
check('the caller id does reach the field node, though', cp(field('cpBlank')).id ?? null, 'hex-blank');

await screenshot(new URL('./color-picker-shot.png', import.meta.url).pathname);
finish('color-picker-probe', 46);
