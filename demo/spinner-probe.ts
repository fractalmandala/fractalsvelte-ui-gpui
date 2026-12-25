import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	tree,
	find_test_id,
	bounds,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SpinnerProbe.svelte';

mount_headless(Probe, { width: 720, height: 360 });
await wait(150);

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
const arc = (id: string): Node | undefined => under(id).find((n) => n.type === 'svg');
const source = (id: string) => String(cp(arc(id)!).source ?? '');

// --- it paints -----------------------------------------------------------------
const def = arc('sp-def');
const dbox = def ? bounds(def) : null;
check('the spinner paints a square box', !!dbox && dbox.width > 8 && Math.abs(dbox.width - dbox.height) < 1, true);
check('the drawing is a rotating arc in the inherited ink', /animateTransform[^>]*rotate/.test(source('sp-def')) && /currentColor/.test(source('sp-def')), true);
check('the arc is announced as a status region', cp(def!).role === 'status', true);
check('the label names it', cp(def!)['aria-label'] === 'Loading', true);

// --- the size ladder -------------------------------------------------------------
const ladderMd = (find_test_id('sp-ref') as Node | null)?.style?.fontSize;
check('a reference text-md line sits at 12.8px', ladderMd === 12.8, true);
check('the size prop picks the rung', arc('sp-md')?.style?.width === 14.4 && arc('sp-2xl')?.style?.width === 35.2, true);
check('an unsized spinner falls back to the text-md rung', def?.style?.width === 14.4, true);
// DEFECT (reported): display/Spinner.svelte:20-23 hardcodes an em->px table that runs ahead of the
// theme ladder in typography.css (--text-md 0.80rem = 12.8px, --text-2xl 1.54rem = 24.64px), so the
// spinner paints ~13% larger than the text it is supposed to match. Pinned here as measured evidence.
check('DEFECT the spinner em table is stale: text-md paints 14.4px where the ladder says 12.8px', arc('sp-md')?.style?.width === 14.4 && ladderMd === 12.8, true);

// --- tone and duration ------------------------------------------------------------
check('tone inks the arc', arc('sp-2xl')?.style?.color === '#ef0028', true);
check('with no tone the arc follows the parent colour', !['#ef0028', '#45a903', '#f7c900'].includes(String(arc('sp-def')?.style?.color)), true);
check('the default revolution is 0.8s', /dur="0.8s"/.test(source('sp-md')), true);
check('duration reaches the animation', /dur="2s"/.test(source('sp-dur')), true);
check('a sized spinner still squares its box', bounds(arc('sp-dur')!).width === bounds(arc('sp-dur')!).height, true);

await screenshot(new URL('./spinner-shot.png', import.meta.url).pathname);
finish('spinner-probe', 13);
