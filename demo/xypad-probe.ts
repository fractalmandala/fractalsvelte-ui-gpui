import '../src/lib/index.ts';
import {
	mount_headless,
	all_text,
	bounds,
	check,
	click_at,
	drag,
	finish,
	find,
	focus,
	mouse_down,
	mouse_move,
	mouse_up,
	press,
	screenshot,
	tree,
	wait
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './XYPadProbe.svelte';

mount_headless(Probe, { width: 760, height: 300 });
await wait(120);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const pad = (name: string) => find((n) => cp(n)['aria-label'] === name && cp(n).role === 'slider');
/** Inside the pad: the vertical hairline, the horizontal hairline, then the point. */
function nodes(name: string) {
	const root = tree();
	let host: { children?: typeof root[] } | null = null;
	const walk = (n: typeof root): void => {
		if (cp(n)['aria-label'] === name && cp(n).role === 'slider') host = n;
		for (const c of n.children ?? []) walk(c);
	};
	walk(root);
	return host?.children ?? [];
}
const part = (name: string, i: number) => bounds(nodes(name)[i]!);
const announced = (name: string) => cp(pad(name))['aria-valuetext'];
// the point is 18 px across (r = 9) and its centre runs 9 px in from each edge, so a pointer lands
// on a value fraction through the *travel*, not the box (that is the inset the component divides by)
const r = 9;
const at = (box: { x: number; y: number; width: number; height: number }, fx: number, fy: number) => ({
	x: Math.round(box.x + r + fx * (box.width - r * 2)),
	y: Math.round(box.y + box.height - r - fy * (box.height - r * 2))
});

console.log('mounted:', text());

// ---- resting geometry -------------------------------------------------------
const morph = pad('Morph')!;
const geo = bounds(morph);
check('the pad exposes a slider', cp(morph).role === 'slider', true);
check('the pad is the fixed 160 px square the caller asked for', Math.abs(geo.width - 160) <= 1 && Math.abs(geo.height - 160) <= 1, true);
check('the bound point starts in the middle', `${val('mx')},${val('my')}`, '0.5,0.5');
check('both axes are announced through the one aria channel GPUI carries', announced('Morph'), '50%, 50%');
check('the pad holds two hairlines and the point', nodes('Morph').length, 3);
const pt = part('Morph', 2);
check('the point rests at the pad centre', Math.abs(pt.x + pt.width / 2 - (geo.x + geo.width / 2)) <= 2 && Math.abs(pt.y + pt.height / 2 - (geo.y + geo.height / 2)) <= 2, true);
check('the crosshair passes through the point', Math.abs(part('Morph', 0).x - (pt.x + pt.width / 2)) <= 2 && Math.abs(part('Morph', 1).y - (pt.y + pt.height / 2)) <= 2, true);

// ---- clicks through the pad's own hit testing (y = 0 is the FLOOR) ----------
await click_at(at(geo, 0.85, 0.8).x, at(geo, 0.85, 0.8).y);
await wait(60);
console.log('after a top-right click:', text());
check('a top-right click lands the value under the pointer', Math.abs(Number(val('mx')) - 0.85) <= 0.02, true);
check('and a high y, because yOrigin=bottom is the only origin here', Math.abs(Number(val('my')) - 0.8) <= 0.02, true);
check('onValueChange reports the pair', val('mc'), `${val('mx')},${val('my')}`);
check('the point box rides to the clicked spot', Math.abs(part('Morph', 2).x + r - (geo.x + r + Number(val('mx')) * (geo.width - r * 2))) <= 2, true);
check('the announcement follows the point', announced('Morph'), `${Math.round(Number(val('mx')) * 100)}%, ${Math.round(Number(val('my')) * 100)}%`);
await click_at(at(geo, 0.12, 0.1).x, at(geo, 0.12, 0.1).y);
await wait(60);
console.log('after a bottom-left click:', text());
check('a bottom-left click sets a low x and a low y', Number(val('mx')) < 0.2 && Number(val('my')) < 0.2, true);

// ---- a drag rides the pointer on both axes ---------------------------------
mouse_down(at(geo, 0.3, 0.3));
await wait(40);
mouse_move(at(geo, 0.5, 0.62), { pressed_button: 0 });
await wait(50);
console.log('mid-drag:', text());
check('the point tracks both axes mid-drag', Math.abs(Number(val('mx')) - 0.5) <= 0.02 && Math.abs(Number(val('my')) - 0.62) <= 0.02, true);
mouse_move(at(geo, 0.8, 0.9), { pressed_button: 0 });
await wait(50);
mouse_up(at(geo, 0.8, 0.9));
await wait(50);
console.log('after release:', text());
check('the drag ends where the pointer stopped', Math.abs(Number(val('mx')) - 0.8) <= 0.02 && Math.abs(Number(val('my')) - 0.9) <= 0.02, true);

// ---- clamping past the edges ------------------------------------------------
drag(at(geo, 0.8, 0.9), { x: geo.x + geo.width + 120, y: geo.y - 120 }, { steps: 6 });
await wait(60);
console.log('after dragging past the corner:', text());
check('a point dragged past the pad clamps to 1, never above', val('mx'), '1');
check('and the other axis clamps too', val('my'), '1');
drag(at(geo, 1, 1), { x: geo.x - 160, y: geo.y + geo.height + 160 }, { steps: 6 });
await wait(60);
check('a point dragged off the opposite corner clamps to 0', `${val('mx')},${val('my')}`, '0,0');

// ---- divisions snap every axis ---------------------------------------------
const gp = bounds(pad('Grid')!);
await click_at(at(gp, 0.52, 0.3).x, at(gp, 0.52, 0.3).y);
await wait(60);
console.log('after a click on the gridded pad:', text());
check('a gridded pad snaps x onto 1/divisions', (Number(val('gx')) * 4) % 1, 0);
check('and the same for y', (Number(val('gy')) * 4) % 1, 0);

// ---- keyboard: one axis per key, lowercase names ----------------------------
focus(morph);
await wait(40);
press('home');
await wait(50);
check('Home parks the point in the bottom-left corner', `${val('mx')},${val('my')}`, '0,0');
press('right');
await wait(50);
check('Right moves x by the step', val('mx'), '0.05');
check('and leaves y alone', val('my'), '0');
press('up');
await wait(50);
check('Up moves y by the step', val('my'), '0.05');
check('and leaves x alone', val('mx'), '0.05');
press('left');
await wait(50);
check('Left steps x back down', val('mx'), '0');
press('down');
await wait(50);
check('Down steps y back down, into the floor clamp', val('my'), '0');
press('pageup');
await wait(50);
check('PageUp takes the coarse jump on y', val('my'), '0.5');
check('x is untouched by the vertical keys', val('mx'), '0');
press('end');
await wait(50);
check('End throws the point to the top-right corner', `${val('mx')},${val('my')}`, '1,1');
check('keyboard moves report through onValueChange', val('mc'), '1,1');
console.log('after the keyboard run:', text());

// ---- a caller-chosen step ---------------------------------------------------
focus(pad('Stepped')!);
await wait(40);
press('home');
await wait(50);
press('right');
await wait(50);
check('a wider step widens the arrow jump', val('sx'), '0.25');
press('up');
await wait(50);
check('on both axes', val('sy'), '0.25');

// ---- disabled ---------------------------------------------------------------
const fz = bounds(pad('Frozen')!);
await click_at(at(fz, 0.8, 0.2).x, at(fz, 0.8, 0.2).y);
await wait(60);
focus(pad('Frozen')!);
press('end');
await wait(60);
console.log('after attacking the disabled pad:', text());
check('a disabled pad ignores the pointer and the keys', `${val('fx')},${val('fy')}`, '0.5,0.5');
check('a disabled pad leaves the tab order', cp(pad('Frozen'))?.tabindex ?? null, null);

// ---- the deprecated alias ---------------------------------------------------
const lg = bounds(pad('Legacy')!);
await click_at(at(lg, 0.6, 0.4).x, at(lg, 0.6, 0.4).y);
await wait(60);
console.log('after the legacy alias click:', text());
check('the deprecated onchchange alias still reaches the caller', val('lc'), `${val('lx')},${val('ly')}`);

await screenshot(new URL('./xypad-shot.png', import.meta.url).pathname);
finish('xypad-probe', 36);
