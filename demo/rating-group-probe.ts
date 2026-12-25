import '../src/lib/index.ts';
import '../src/lib/styles/ports/RatingGroup.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_at,
	find_test_id,
	bounds,
	center,
	point_of,
	hover
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './RatingGroupProbe.svelte';

mount_headless(Probe, { width: 720, height: 540 });
await wait(60);
const text = () => all_text().join(' ');

const starCentre = (id: string) => point_of(find_test_id(id)!);

check('stars paint', find_test_id('rg-5') !== null, true);
check('initial state', text().includes('v=0') && text().includes('ro=2'), true);

// Clicking the nth star sets n (and the onchange payload is n).
let p = starCentre('rg-4');
await click_at(p.x, p.y);
await wait(40);
check('click star 4 sets 4', text().includes('v=4'), true);
check('onValueChange payload is 4', text().includes('last=4'), true);

p = starCentre('rg-1');
await click_at(p.x, p.y);
await wait(40);
check('click star 1 sets 1', text().includes('v=1') && text().includes('last=1'), true);

// readonly blocks the change.
p = starCentre('rgro-5');
await click_at(p.x, p.y);
await wait(40);
check('readonly blocks clicks', text().includes('ro=2') && text().includes('last=1'), true);

// disabled blocks the change.
p = starCentre('rgd-3');
await click_at(p.x, p.y);
await wait(40);
check('disabled blocks clicks', text().includes('d=0') && text().includes('last=1'), true);

// allowHalf: left half of star 3 picks 2.5, right half picks 3.
const c = starCentre('rgh-3');
await click_at(c.x - 5, c.y);
await wait(40);
check('left half of star 3 sets 2.5', text().includes('h=2.5'), true);
await click_at(c.x + 5, c.y);
await wait(40);
check('right half of star 3 sets 3', text().includes('h=3'), true);

// hoverPreview: moving over star 5 previews without committing (value stays 3).
p = starCentre('rg-5');
hover(p);
await wait(40);
check('hover does not commit', text().includes('v=1'), true);

// The global `button` rule (components.css: `button { padding-inline: var(--space-md) }`) padded the
// fixed-size star buttons' content box flat, pushing the painted star icon out of its own hit frame:
// a click at the VISIBLE star centre landed off the button. Prove the painted icon is inside the
// button box and that clicking its centre lands the rating.
const starBtn = find_test_id('rg-5')!;
const starIcon = (starBtn.children ?? []).find((c) => c.type === 'svg') ?? null;
check('star paints an icon child', starIcon !== null, true);
const bb = bounds(starBtn);
const ib = starIcon ? bounds(starIcon) : null;
console.log(
	'star5 box:',
	JSON.stringify(bb),
	'icon box:',
	JSON.stringify(ib)
);
check(
	'the painted star fills its button box',
	Boolean(ib && ib.width >= 12 && ib.x >= bb.x - 1 && ib.x + ib.width <= bb.x + bb.width + 1),
	true
);
const ic = starIcon ? center(starIcon) : { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 };
await click_at(ic.x, ic.y);
await wait(40);
check('click at the visible star centre lands the rating', text().includes('v=5'), true);

await screenshot(new URL('./rating-group-shot.png', import.meta.url).pathname);
finish('rating-group-probe', 13);
