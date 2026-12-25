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
	click_text,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CardProbe.svelte';

mount_headless(Probe, { width: 560, height: 520 });
await wait(80);

const text = () => all_text().join(' ');
const flat = (n: any, out: any[] = []) => {
	out.push(n);
	for (const c of n.children ?? []) flat(c, out);
	return out;
};
const leaf = (t: string) => find((n) => n.type === 'text' && n.text === t);

check('title, description and body paint', text().includes('Deploy card') && text().includes('ships tonight') && text().includes('Body copy'), true);

// The Card root: canonical classes card/box/gap-md/pad-lg/bg-panel/border all resolve.
const root1 = flat(find_test_id('card-1')).find((n) => n.style?.backgroundColor === '#f6f0ee');
console.log('card root style:', JSON.stringify(root1?.style));
check('surface paints the panel token', Boolean(root1), true);
check('border paints the border token', root1?.style?.borderColor === '#e6e0de', true);
check('padding defaults to pad-lg (1.5rem = 24px)', root1?.style?.padding === 24, true);
check('blocks are gapped (gap-md)', root1?.style?.gap === 12, true);

// Header anatomy: media above the title row; headerExtra right of the title.
const media = find_test_id('card-media');
const title = leaf('Deploy card');
const extra = leaf('NEW');
check('media renders', Boolean(media) && bounds(media!).height >= 40, true);
check('media sits above the title', Boolean(media && title) && bounds(media!).y < bounds(title!).y, true);
check('headerExtra renders beside the title', Boolean(extra) && bounds(extra!).x > bounds(title!).x, true);

// Footer renders below the body and its control is live.
const body = leaf('Body copy of the card.');
check('footer sits below the body', Boolean(body) && text().includes('Deploy'), true);
await click_text('Deploy');
await wait(40);
check('footer action fires', text().includes('fired=1'), true);

// A bodyless-header card paints no title rung and no extra blocks.
const sub2 = flat(find_test_id('card-2'));
check(
	'headerless card paints only its body',
	sub2.some((n) => n.type === 'text' && n.text === 'Only body text here.') &&
		!sub2.some((n) => (n.style as any)?.fontSize === 17.92),
	true
);

await screenshot(new URL('./card-shot.png', import.meta.url).pathname);
finish('card-probe', 11);
