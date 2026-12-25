import '../src/lib/index.ts';
import { all_text, bounds, check, click_at, finish, find, focus, mount_headless, press, tree, type, wait } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ColorPickerProbe.svelte';

mount_headless(Probe, { width: 760, height: 520 });
await wait(120);

const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
function under(id: string, pred: (n: any) => boolean) {
	const root = tree();
	let host: any = null;
	const w = (n: any): void => {
		if (n.testId === id) host = n;
		for (const c of n.children ?? []) w(c);
	};
	w(root);
	const out: any[] = [];
	const w2 = (n: any): void => {
		if (pred(n)) out.push(n);
		for (const c of n.children ?? []) w2(c);
	};
	if (host) w2(host);
	return out;
}
const field = (id: string) => under(id, (n) => n.type === 'input')[0];
const radios = (id: string) => under(id, (n) => cp(n).role === 'radio');
const ftext = (id: string) => JSON.stringify(cp(field(id)).value);
const b = bounds(radios('cpTint')[4]);
console.log('tint field:', ftext('cpTint'), 'shade field:', ftext('cpShade'), 'blank field:', ftext('cpBlank'));

// valid hex, uppercase, no hash, into an empty field
focus(field('cpBlank')!);
await wait(40);
type('ABCDEF');
await wait(90);
console.log('blank after type:', val('blank'), ftext('cpBlank'));

// invalid hex appended to an accepted colour -> does the field visibly reject it?
await click_at(Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2));
await wait(90);
console.log('tint after preset click:', val('tint'), ftext('cpTint'));
focus(field('cpTint')!);
await wait(40);
type('zz');
await wait(90);
console.log('tint after invalid type:', val('tint'), ftext('cpTint'));
press('enter');
await wait(90);
console.log('tint after invalid enter:', val('tint'), ftext('cpTint'));

// a valid lowercase commit through Enter on a bare hex
focus(field('cpShade')!);
await wait(40);
type('0A0B0A');
await wait(90);
console.log('shade after type:', val('shade'), ftext('cpShade'));

console.log('TEXT:', text());
check('explored', true, true);
finish('cp-explore', 1);
