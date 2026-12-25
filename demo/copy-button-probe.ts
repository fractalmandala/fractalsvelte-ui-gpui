import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	bounds,
	find_test_id,
	click_test_id,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import type { TreeNode } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './CopyButtonProbe.svelte';

mount_headless(Probe, { width: 720, height: 480 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S+)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const btn = (id: string) => find_test_id(id)!;
const label = (id: string) => cp(btn(id))['aria-label'];
const countSvg = (n: TreeNode): number => (n.type === 'svg' ? 1 : 0) + (n.children ?? []).reduce((a, c) => a + countSvg(c), 0);
const svgUnder = (id: string) => countSvg(btn(id));

console.log('resting labels:', JSON.stringify([label('cb1'), label('cb2'), label('cb3')]));

// -- resting structure -------------------------------------------------------
check('the trigger is a button with the Copy label', cp(btn('cb1')).role === 'button' && label('cb1') === 'Copy', true);
check('the button has real clickable bounds', bounds(btn('cb1')).width >= 20 && bounds(btn('cb1')).height >= 20, true);
check('the built-in copy glyph paints as svg', svgUnder('cb1') >= 1, true);
check('a custom children slot replaces the glyph with the caller svg', svgUnder('cb3') >= 1, true);
check('nothing is marked copied before a press', label('cb1') === 'Copy' && label('cb2') === 'Copy', true);

// -- the copy path (via the GPUI sink, since there is no clipboard) ----------
click_test_id('cb1');
await wait(40);
console.log('after cb1 click:', text());
check('the oncopy sink receives the full text verbatim', text().includes('sink=hello world'), true);
check('the feedback state flips the label to Copied', label('cb1') === 'Copied', true);

// -- the reset timer path ----------------------------------------------------
click_test_id('cb2');
await wait(30);
console.log('after cb2 click:', text(), label('cb2'));
check('the custom copiedLabel shows', label('cb2') === 'Done!', true);
check('the second sink is independent', text().includes('sink2=token-42'), true);
await wait(200);
console.log('after reset timer:', label('cb2'));
check('timeout returns the button to the idle label', label('cb2') === 'Copy', true);
check('cb1 keeps its own reset window (default 2s, still Copied)', label('cb1') === 'Copied', true);

// -- degradation: no clipboard API must not break the trigger -----------------
click_test_id('cb3');
await wait(40);
check('a missing navigator.clipboard still runs the sink and shows feedback', text().includes('sink=share-link') && label('cb3') === 'Copied', true);

screenshot(new URL('./copy-button-shot.png', import.meta.url).pathname);
finish('copy-button-probe', 12);
