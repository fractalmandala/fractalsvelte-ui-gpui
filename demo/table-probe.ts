import '../src/lib/index.ts';
import {
	mount_headless,
	all_text,
	bounds,
	click_text,
	element_of,
	find_all,
	find_text,
	wait,
	check,
	finish,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TableProbe.svelte';
mount_headless(Probe, { width: 400, height: 300 });
await wait(40);
const text = () => all_text().join(' ');
const order = () => all_text().filter((t) => t === 'mandel.zr' || t === 'julia.c');
const marks = () => find_all((n) => n.text === '↕' || n.text === '↑' || n.text === '↓').map((n) => n.text);
console.log('headrow:', JSON.stringify(find_text('Files')?.testId));
console.log('TEXT:', all_text().join(' '));

check('the caption paints', text().includes('Files'), true);
check('headers are uppercased', text().includes('NAME') && text().includes('SIZE') && text().includes('KIND'), true);
check('every row paints', text().includes('mandel.zr') && text().includes('julia.c'), true);
check('cell data reaches its column', text().includes('2.1 KB') && text().includes('shader'), true);
check('unsorted sortable columns show the neutral mark', JSON.stringify(marks()), JSON.stringify(['↕', '↕']));
check('rows arrive in the given order', JSON.stringify(order()), JSON.stringify(['mandel.zr', 'julia.c']));

// Rows stack head-then-body in painted space, too.
const a = bounds(element_of('mandel.zr')!);
const b = bounds(element_of('julia.c')!);
check('the first row sits above the second', b.y > a.y && Math.abs(b.x - a.x) < 2, true);

// A sortable header toggles the order.
await click_text('NAME');
await wait(40);
console.log('after sort by name:', all_text().join(' '), marks());
check('sorting by name reorders the rows', JSON.stringify(order()), JSON.stringify(['julia.c', 'mandel.zr']));
check('the active column shows an ascending mark', JSON.stringify(marks()), JSON.stringify(['↑', '↕']));

// A second click reverses the same column.
await click_text('NAME');
await wait(40);
console.log('after reverse:', all_text().join(' '), marks());
check('the same header reverses the order', JSON.stringify(order()), JSON.stringify(['mandel.zr', 'julia.c']));
check('the active column shows a descending mark', JSON.stringify(marks()), JSON.stringify(['↓', '↕']));

// Sorting by another key moves the marker and compares numerically.
await click_text('SIZE');
await wait(40);
console.log('after sort by size:', all_text().join(' '), marks());
check('numeric sort puts 2.1 KB before 840 B', JSON.stringify(order()), JSON.stringify(['mandel.zr', 'julia.c']));
check('the marker follows the active column', JSON.stringify(marks()), JSON.stringify(['↕', '↑']));

// A non-sortable header has no toggle of its own.
const before = JSON.stringify(marks());
await click_text('KIND');
await wait(40);
console.log('after clicking the plain header:', all_text().join(' '), marks());
check('a plain header sorts nothing', JSON.stringify(marks()) === before && JSON.stringify(order()) === JSON.stringify(['mandel.zr', 'julia.c']), true);

check('an empty table renders its empty snippet', text().includes('No files yet'), true);

await screenshot(new URL('./table-shot.png', import.meta.url).pathname);
finish('table-probe', 15);
