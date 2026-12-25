import {
	mount_headless,
	screenshot,
	tree,
	bounds,
	all_text,
	wait,
	check,
	finish,
	find_all,
	click_text
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './IconProbe.svelte';

mount_headless(Probe, { width: 400, height: 120 });
await wait(40);
type Svg = { id: number; style?: Record<string, unknown>; customProps?: Record<string, unknown> };
const svgs = (): Svg[] => find_all((n) => n.type === 'svg').map((n) => n as unknown as Svg);
const src = (n: Svg) => String(n.customProps?.source ?? '');
console.log('svgs:', svgs().length, 'text:', all_text().join(' '));

check('each icon paints one svg node', svgs().length, 5);
const [heart, cross, token, thick, dynamic] = svgs();

// size / token / default sizing all reach the drawn box.
check('a numeric size sets the box in px', `${Math.round(bounds(heart).width)}x${Math.round(bounds(heart).height)}`, '24x24');
check('a size token maps to its px value', bounds(token).width, 24);
check('an omitted size falls back to the default', bounds(dynamic).width, 18);

// The label is the accessible name; without it the icon is decorative.
check('label becomes an image role', heart.customProps?.role, 'img');
check('label is announced', heart.customProps?.['aria-label'], 'Favourite');
check('an unlabeled icon carries no role', cross.customProps?.role === undefined, true);

// The pack markup is serialized for GPUI, hoisting the group's paint attributes.
check('the pack serializes to svg markup', src(heart).startsWith('<svg viewBox="0 0 24 24">') && src(heart).includes('<path'), true);
check('group attributes are hoisted onto the shapes', src(heart).includes('stroke="currentColor"') && src(heart).includes('stroke-width="2"'), true);
check('strokeWidth overrides the pack default', src(thick).includes('stroke-width="4"') && !src(thick).includes('stroke-width="2"'), true);
check('different icons serialize differently', src(cross) !== src(heart), true);
check('the icon inherits the surrounding text colour', String(heart.style?.color ?? '') !== '', true);

// Swapping the icon prop repaints the same node with the other pack's markup.
const was = src(dynamic);
await click_text('swap');
await wait(40);
console.log('after swap:', all_text().join(' '));
check('the caller state flipped', all_text().join(' ').includes('swapped=true'), true);
check('the swapped icon repaints', src(svgs()[4]) === src(token) && src(token) !== was, true);

await screenshot(new URL('./icon-shot.png', import.meta.url).pathname);
finish('icon-probe', 14);
