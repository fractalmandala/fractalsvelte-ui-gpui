import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	find_test_id,
	bounds,
	click,
	focus,
	type,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './InputProbe.svelte';

mount_headless(Probe, { width: 480, height: 520 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const flat = (n: any, out: any[] = []) => {
	out.push(n);
	for (const c of n.children ?? []) flat(c, out);
	return out;
};
const inputOf = (w: string) => flat(find_test_id(w)).find((n) => n.type === 'input')!;
const svgsOf = (w: string) => flat(find_test_id(w)).filter((n) => n.type === 'svg');

// --- field + change plumbing --------------------------------------------------
const f1 = inputOf('w1');
check('the field mounts measurable', f1 !== undefined && bounds(f1).width > 40, true);

focus(f1);
await wait(30);
type('x');
await wait(60);
check('typing updates the value', val('v1').includes('abc') && val('v1').includes('x'), true);
check('typing fires onchange exactly once', val('changes') === '1', true);

// --- clearable ----------------------------------------------------------------
// The Clear CloseButton paints an icon box inside the frame while the value is non-empty.
check('clearable paints a clear button when non-empty', svgsOf('w1').length >= 1, true);
const clearBtn = flat(find_test_id('w1'))
	.filter((n) => n.type === 'div' && (n.style as any)?.cursor === 'pointer')
	.find((n) => JSON.stringify(n).includes('svg'));
console.log('clear button found:', Boolean(clearBtn));
const changesBefore = val('changes');
if (clearBtn) await click(clearBtn);
await wait(60);
check('the clear button empties the field', val('v1') === '', true);
check('clearing fires onchange', Number(val('changes')) === Number(changesBefore) + 1, true);
check('the clear button disappears once empty', svgsOf('w1').length === 0, true);

// --- error / helper ------------------------------------------------------------
check('error message renders', text().includes('Email is wrong'), true);
check('error wins over helper text', !text().includes('Never shown'), true);
const invalidFrame = flat(find_test_id('w2')).find((n) => (n.style as any)?.borderColor === '#ef0028');
check('error borders the field frame invalid', Boolean(invalidFrame), true);
check('helper text renders when not errored', text().includes('pick one'), true);

// --- readonly / disabled --------------------------------------------------------
// The native text field needs the camelCased attribute (renderer.ts:76-81 only aliases
// autofocus/tabindex/testid), so `readOnly` is what core/Input.svelte now sends.
const changesBeforeReadonly = val('changes');
focus(inputOf('w3'));
await wait(30);
type('x');
await wait(60);
console.log('readonly leg: v3=', JSON.stringify(val('v3')), 'changes=', val('changes'));
check('readonly blocks typed edits', val('v3') === 'locked', true);
check('a blocked edit never fires onchange', val('changes') === changesBeforeReadonly, true);
check('a disabled clearable field paints no clear button', svgsOf('w5').length === 0, true);

// --- slots -----------------------------------------------------------------------
check('leading and trailing slots reach the tree', svgsOf('w4').length >= 2, true);

await screenshot(new URL('./input-shot.png', import.meta.url).pathname);
finish('input-probe', 15);
