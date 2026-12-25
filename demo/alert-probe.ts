import '../src/lib/index.ts';
import {
	mount_headless,
	tree,
	find_test_id,
	find_all,
	all_text,
	bounds,
	click,
	wait,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './AlertProbe.svelte';

mount_headless(Probe, { width: 420, height: 520 });
await wait(60);
const text = () => all_text().join(' ');
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const st = (n: unknown) => (n as { style?: Record<string, unknown> })?.style ?? {};
// Everything under one alert, so its icon and slots can be found without ids of their own.
const under = (testid: string) => {
	const out: { id: number; type: string; text?: string; customProps?: Record<string, unknown> }[] = [];
	const root = find_test_id(testid);
	const walk = (n: unknown): void => {
		out.push(n as (typeof out)[number]);
		for (const c of (n as { children?: unknown[] }).children ?? []) walk(c);
	};
	if (root) walk(root);
	return out;
};
// Keep the original style dump: when a tone assertion fails, this is what to read first.
const dump = (n: { testId?: string; style?: Record<string, unknown>; children?: unknown[] }) => {
	if (n.testId || n.style?.backgroundColor) console.log(n.testId, JSON.stringify(n.style));
	for (const c of (n.children ?? []) as Parameters<typeof dump>[0][]) dump(c);
};
dump(tree());
console.log('mounted:', text());

check('title and description paint', text().includes('Heads up') && text().includes('Plain info.'), true);
check('a danger alert is announced as an alert', cp(find_test_id('a-danger')).role, 'alert');
check('an info alert is announced as status', cp(find_test_id('a-info')).role, 'status');
check('the tone tints the box', String(st(find_test_id('a-danger')).backgroundColor) !== String(st(find_test_id('a-info')).backgroundColor), true);
check('the box is painted', bounds(find_test_id('a-danger')!).height > 20, true);
check('children render as body copy', text().includes('Alert body copy'), true);
check('each alert draws an icon by default', under('a-danger').some((n) => n.type === 'svg'), true);
check('an explicit icon overrides the tone default', String(under('a-actions').find((n) => n.type === 'svg')?.customProps?.source ?? '').includes('M12 21'), true);

const closeBtns = find_all((n) => cp(n)['aria-label'] === 'Dismiss alert');
check('only the dismissible alert offers a close control', closeBtns.length, 1);
check('the actions slot renders', text().includes('Retry'), true);

await click(find_test_id('retry')!);
await wait(40);
console.log('after action:', text());
check('an action button reaches the caller', text().includes('acted=retry'), true);

await click(closeBtns[0]);
await wait(40);
console.log('after dismiss:', text());
check('dismissing removes the alert', find_test_id('a-danger') === null, true);
check('onclose reports the dismissal', text().includes('closes=1') && text().includes('dismissed=danger'), true);
check('the siblings survive it', find_test_id('a-info') !== null && find_test_id('a-actions') !== null, true);
check('the close control goes with it', find_all((n) => cp(n)['aria-label'] === 'Dismiss alert').length, 0);

await screenshot(new URL('./alert-shot.png', import.meta.url).pathname);
finish('alert-probe', 15);
