import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	all_text,
	click_test_id,
	clock_pause,
	clock_fast_forward,
	clock_resume,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './AnimatedCounterProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(120);

type Node = ReturnType<typeof tree> & { children?: any[]; customProps?: Record<string, unknown> };
const cp = (n: Node) => (n.customProps ?? {}) as Record<string, unknown>;
function under(id: string): Node[] {
	const root = find_test_id(id) as Node | null;
	const out: Node[] = [];
	const walk = (n: Node) => {
		out.push(n);
		(n.children ?? []).forEach(walk);
	};
	if (root) walk(root);
	return out;
}
/** The painted frame of the tween: the numeric text node inside the counter. */
const shown = (id: string) => Number(under(id).map((n) => n.text).filter((t) => /^-?[\d.]+$/.test(t ?? ''))[0]);
const root = (id: string) => (find_test_id(id) as Node | null)?.children?.[0];

// --- the tween runs ------------------------------------------------------------
const early = shown('ac-main');
check('the counter starts short of its target', early > 0 && early < 250, true);
check('a longer duration is still mid-count at the same moment', shown('ac-slow') < 1000, true);

// --- the harness clock cannot drive it --------------------------------------------
// DIVERGENCE (reported): the DOM edition tweens on requestAnimationFrame; the GPUI port ticks on
// setInterval + performance.now, which the harness motion clock does not own. Pausing and
// fast-forwarding 3 s leaves the painted frame exactly where it was.
const frozen = shown('ac-main');
clock_pause();
clock_fast_forward(3000);
check('DEFECT the harness motion clock does not advance the count', shown('ac-main') === frozen, true);
clock_resume();

// --- it lands ------------------------------------------------------------------------
await wait(1100);
check('on wall time the count climbs', shown('ac-main') > early, true);
check('the count settles exactly on the target', shown('ac-main') === 250, true);

// --- formatting ------------------------------------------------------------------------
check('duration 0 snaps straight to the value', shown('ac-dec') === 12.35, true);
check('decimals rounds to the requested digits', all_text().includes('12.35') && !all_text().includes('12.3456'), true);
check('prefix and suffix paint around the number', all_text().includes('$') && all_text().includes('%') && shown('ac-wrap') === 80, true);
check('textsize sizes the number', root('ac-wrap')?.style?.fontSize === 28.8, true);

// --- the accessible text is the settled value, never a frame ------------------------------
check('the counter is a live status region', cp(root('ac-main')!).role === 'status', true);
check('its accessible name is the target', cp(root('ac-main')!)['aria-label'] === '250', true);

// --- re-targeting --------------------------------------------------------------------------
await click_test_id('ac-set');
await wait(150);
const mid = shown('ac-main');
check('a new target re-tweens from the settled value', mid >= 250 && mid < 500, true);
check('the accessible name follows the new target', cp(root('ac-main')!)['aria-label'] === '500', true);
await wait(1200);
check('the re-tween lands on the new target', shown('ac-main') === 500, true);

await screenshot(new URL('./animated-counter-shot.png', import.meta.url).pathname);
finish('animated-counter-probe', 14);
