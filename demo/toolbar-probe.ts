import '../src/lib/index.ts';
import '../src/lib/styles/ports/Toolbar.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_text,
	click_test_id,
	find_test_id,
	bounds
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ToolbarProbe.svelte';

mount_headless(Probe, { width: 720, height: 460 });
await wait(60);
const text = () => all_text().join(' ');
const box = (id: string) => {
	const node = find_test_id(id);
	return node ? bounds(node) : null;
};
console.log('ALLTEXT:', text());

check('toolbar buttons', text().includes('Bold') && text().includes('Italic'), true);
check('toolbar groups', text().includes('Left') && text().includes('Center') && text().includes('Bullet'), true);
check('toolbar link', text().includes('Docs'), true);
// `iconOnly` must actually hide the label text (GPUI has no display:none; the DOM recipe is
// visually-hidden, so the label must not paint at all). The controls themselves stay in the tree.
check('disabled buttons still paint their label', text().includes('Delete'), true);
check('iconOnly hides a button label', !text().includes('Lock'), true);
check('iconOnly hides a group item label', !text().includes('Justify'), true);
check('iconOnly hides a link label', !text().includes('Support'), true);
check(
	'iconOnly controls still exist',
	find_test_id('tb-lock') !== null && find_test_id('tb-justify') !== null && find_test_id('tb-support') !== null,
	true
);
check('vertical toolbar', text().includes('Cut') && text().includes('Paste'), true);
check('initial group value', text().includes('mode=left'), true);
check('slotted children content', text().includes('Zoom 140%'), true);

// Both bars paint, and each on its own axis.
const barH = box('bar-h');
const barV = box('bar-v');
console.log('BARS:', JSON.stringify(barH), JSON.stringify(barV));
check('horizontal bar painted', Boolean(barH && barH.width > 300 && barH.height > 20), true);
check('vertical bar painted', Boolean(barV && barV.height > 80 && barV.width > 40), true);

const bold = box('tb-bold');
const italic = box('tb-italic');
check(
	'horizontal items run left to right',
	Boolean(bold && italic && italic.x > bold.x + bold.width - 1 && Math.abs(italic.y - bold.y) < 2),
	true
);
const cut = box('tb-cut');
const copy = box('tb-copy');
check(
	'vertical items stack top to bottom',
	Boolean(
		cut &&
			copy &&
			copy.y > cut.y + cut.height - 1 &&
			Math.abs(copy.x + copy.width / 2 - (cut.x + cut.width / 2)) < 10
	),
	true
);

// Separators: a tall rule in the horizontal bar, a wide one in the vertical bar.
const sepH = box('sep-h1');
const sepV = box('sep-v');
console.log('SEPARATORS:', JSON.stringify(sepH), JSON.stringify(sepV));
check('horizontal-bar separator is a vertical rule', Boolean(sepH && sepH.width <= 3 && sepH.height >= 12), true);
check('vertical-bar separator is a horizontal rule', Boolean(sepV && sepV.height <= 3 && sepV.width >= 8), true);

// Press a single-select group item: the pressed value moves to it.
await click_text('Center');
check('single group pressed', text().includes('mode=center'), true);

// Toggle it off again (Bits single groups allow deselecting).
await click_text('Center');
check('single group untoggle', !text().includes('mode=center'), true);

// Multiple group accumulates pressed values.
await click_text('Bullet');
await click_text('Quote');
check('multiple group values', text().includes('marks=bullet+quote'), true);

// A plain button fires its action; the link item activates via onaction.
await click_text('Bold');
check('button action', text().includes('action=bold'), true);
await click_text('Docs');
check('link acts as button', text().includes('action=docs'), true);
await click_text('Copy');
check('vertical button action', text().includes('action=copy'), true);

// A disabled item stays inert.
await click_text('Delete');
check('disabled button inert', text().includes('action=copy') && !text().includes('action=delete'), true);

// The iconOnly link is still activatable by its testid even though its label never paints.
await click_test_id('tb-support');
check('iconOnly link still activates', text().includes('action=support'), true);

await screenshot(new URL('./toolbar-shot.png', import.meta.url).pathname);
finish('toolbar-probe', 25);
