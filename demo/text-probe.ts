import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find_all,
	click
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TextProbe.svelte';

mount_headless(Probe, { width: 480, height: 320 });
await wait(80);

const text = () => all_text().join(' ');
console.log('text probe:', text());

check('both texts paint', text().includes('Tap text') && text().includes('Starred'), true);

// A painted div child is the Checkbox-class defect: GPUI hands the pointer to
// the deepest hit child and does not bubble, so without hitbox="self" on the
// clickable text the swatch swallows the click.
type Nodeish = { id: number; type: string; style?: Record<string, unknown>; children?: Nodeish[] };
const swatch = find_all(
	(n) => (n as Nodeish).style?.width === 18 && (n as Nodeish).style?.height === 18
)[0];
console.log('swatch nodes:', find_all((n) => (n as Nodeish).style?.width === 18).length);
await click(swatch);
await wait(60);
check('painted child click fires the text onclick', text().includes('n=100'), true);

// The icon case: a click at the star svg still reaches the text handler.
const star = find_all((n) => n.type === 'svg')[0];
await click(star);
await wait(60);
check('icon click fires the text onclick', text().includes('n=110'), true);

finish('text-probe', 3);
