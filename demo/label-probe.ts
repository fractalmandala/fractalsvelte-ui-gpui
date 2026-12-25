import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	find_all,
	find_test_id,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './LabelProbe.svelte';

mount_headless(Probe, { width: 420, height: 320 });
await wait(80);

const text = () => all_text().join(' ');
const flat = (n: any, out: any[] = []) => {
	out.push(n);
	for (const c of n.children ?? []) flat(c, out);
	return out;
};

// Tree shape: `<text>` paints as an element node carrying the style, with a bare text
// leaf inside it; the Label root div is the styled child of the testid wrapper.
const reqSub = flat(find_test_id('lb-req'));
const bigSub = flat(find_test_id('lb-big'));
const reqRoot = reqSub.find((n) => n.type === 'div' && n.style?.fontWeight === 500)!;
const bigRoot = bigSub.find((n) => n.type === 'div' && n.style?.fontWeight === 500)!;

check('label text paints', text().includes('Display name') && text().includes('Plain only'), true);
check('description paints under the label', text().includes('Shown under the field'), true);

// required is the only thing that adds an asterisk, and it renders exactly once.
const stars = find_all((n) => n.type === 'text' && n.text === '*');
check('required paints exactly one asterisk', stars.length === 1, true);
check(
	'the asterisk lives inside the required label, not the plain one',
	stars.length === 1 && !flat(find_test_id('lb-plain')).some((n) => n.type === 'text' && n.text === '*'),
	true
);
const starBox = reqSub.find((n) => n.type === 'text' && (n.style as any)?.color === '#ef0028');
check('asterisk inks the danger token (theme.css --danger #ef0028)', Boolean(starBox), true);

// textsize drives the glyph (typography.css: --text-sm 0.75rem = 12px, --text-lg 1.12rem = 17.92px).
check(
	'textsize drives the label size',
	(reqRoot?.style?.fontSize === 12 || reqRoot?.style?.fontSize === 13.28) &&
		Number(bigRoot?.style?.fontSize) > Number(reqRoot?.style?.fontSize),
	true
);
check('text-sm resolves to the 12px rung', reqRoot?.style?.fontSize === 12, true);

// The Label root carries weight-500; the row inside inks text-primary.
check('label carries the medium weight', reqRoot?.style?.fontWeight === 500, true);
const ink = reqSub.find((n) => (n.style as any)?.color === '#16100e');
check('label ink is primary', Boolean(ink), true);

await screenshot(new URL('./label-shot.png', import.meta.url).pathname);
finish('label-probe', 9);
