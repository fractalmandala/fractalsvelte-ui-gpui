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
	press,
	focus,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CarouselProbe.svelte';

mount_headless(Probe, { width: 700, height: 420 });
await wait(80);
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const arrow = (name: string, opts?: { last?: boolean }) =>
	find((n) => cp(n)['aria-label'] === name && cp(n).role === 'button', opts);

// perView=2: exactly two slides share the rail, and only the window [0,1] is mounted.
check('perView slides paint from the window', text().includes('card1') && text().includes('card2'), true);
check('the third slide stays off the rail', !text().includes('card3'), true);

// The next arrow advances one page.
await click(arrow('Next')!);
await wait(50);
check('the next arrow steps the index', val('idx') === '1' && text().includes('card3') && !text().includes('card1'), true);

await click(arrow('Next')!);
await wait(50);
check('arrow keeps stepping', val('idx') === '2', true);

// The previous arrow steps back.
await click(arrow('Previous')!);
await wait(50);
check('the previous arrow steps back', val('idx') === '1', true);

// Dots: one per reachable page (items - perView + 1 = 5).
const dots = find_all((n) => n.style?.height === 6 && cp(n).role === 'button');
check('one dot per page paints', dots.length === 5, true);

// Clicking the last dot jumps to the tail; the visible window is exactly the last two slides.
await click(dots[4]);
await wait(50);
check('a dot jumps to its page', val('idx') === '4' && text().includes('card5') && text().includes('card6'), true);

// loop=false (the DOM default) must hold: Next at the tail is inert.
await click(arrow('Next')!);
await wait(50);
check('next at the tail is inert (no wrap without loop)', val('idx') === '4', true);

// Back to the head and check the previous leg there.
await click(dots[0]);
await wait(50);
await click(arrow('Previous')!);
await wait(50);
check('previous at the head is inert', val('idx') === '0', true);

// DOM gap (reported): CarouselRoot handles ArrowLeft/Right on the region; the port ships no
// keydown path, and the `loop` / `autoplay` / `onIndexChange` props do not exist at all here.
press('right');
await wait(50);
check('arrow keys do not navigate (gap vs DOM contract)', val('idx') === '0', true);

// The pips are the renderer's `<button>` alias, so Enter/Space click synthesis covers them the way a
// `div role="button"` never would.
focus(dots[2]);
await wait(30);
press('enter');
await wait(60);
check('Enter on a focused pip jumps to its slide', val('idx') === '2', true);

screenshot(new URL('./carousel-shot.png', import.meta.url).pathname);
finish('carousel-probe', 11);
