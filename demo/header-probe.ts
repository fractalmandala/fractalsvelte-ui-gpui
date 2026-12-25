import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	bounds,
	find_test_id,
	type TreeNode
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './HeaderProbe.svelte';

mount_headless(Probe, { width: 720, height: 360 });
await wait(80);
const text = () => all_text().join(' ');

// The family is a distributed top bar: brand left, centre flexible, actions
// flush right. The strip itself is the wrapper's child div (Header renders no
// testid of its own), so anchor geometry there.
const stripOf = (id: string): TreeNode => (find_test_id(id).children ?? [])[0]!;

check('zones paint', text().includes('Brand Mark') && text().includes('Center Title') && text().includes('Action Gear'), true);
await wait(60);
const b = bounds(find_test_id('brand'));
const c = bounds(find_test_id('ctitle'));
const a = bounds(find_test_id('act'));
const strip = bounds(stripOf('hd'));
check('zones sit left / middle / right', b.x < c.x && c.x < a.x, true);
check('title centres between the ends', Math.abs((b.x + b.width + a.x) / 2 - (c.x + c.width / 2)) < 60, true);
check('strip spans its container', strip.width > 600 && strip.height >= 48, true);
check('actions hug the right edge', strip.x + strip.width - (a.x + a.width) < 40, true);

// children-only fallback and the sticky=false rung: free content paints in a
// plain row. Note the port drops `children` entirely once any zone slot is
// used (Header.svelte:37 `children && !brand && !center && !actions`) — the
// DOM Header.Root renders zones alongside children; flattening divergence.
check('children-only header paints', text().includes('Free Row Content'), true);
check('zone slots suppress free children', !text().includes('Ignored Body'), true);
const hd2 = bounds(stripOf('hd2'));
check('non-sticky strip is a shorter plain row', hd2.height > 16 && hd2.height < strip.height, true);

// sticky has no GPUI analogue: the flag only swaps app-header height (64px,
// confirmed in the strip's style box) for a padded row; no scroll pinning.
await screenshot(new URL('./header-shot.png', import.meta.url).pathname);
finish('header-probe', 8);
