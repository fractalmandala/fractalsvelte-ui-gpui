import '../src/lib/index.ts';
import '../src/lib/styles/ports/Menubar.css';
import '../src/lib/styles/ports/Tooltip.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	press,
	click_test_id,
	click_at,
	find_test_id
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './MenubarProbe.svelte';

mount_headless(Probe, { width: 900, height: 500 });
await wait(60);
const text = () => all_text().join(' ');

// Bar paints; no panel content exists while closed.
check('triggers paint', text().includes('File') && text().includes('Edit') && text().includes('View'), true);
check('panels closed', !text().includes('New') && !text().includes('Word Wrap'), true);

// Press-to-open: the File panel rides the Popover primitive; root value tracks the open menu.
await click_test_id('menubar-trigger-file');
await wait(60);
check('file panel opens', text().includes('New') && text().includes('Open'), true);
check('value tracks panel', text().includes('value=file'), true);
check('panel anchor testid exists', find_test_id('menubar-file-panel') !== null, true);

// ArrowDown into the panel + Enter on the focused row activates the first item (button alias) and
// closeOnSelect dismisses the menu.
await press('down');
await wait(40);
await press('enter');
await wait(60);
check('down+enter picks first row', text().includes('last=new') && text().includes('value=(none)'), true);

// Two downs land on the second row (roving highlight).
await click_test_id('menubar-trigger-file');
await wait(60);
await press('down');
await press('down');
await wait(40);
await press('enter');
await wait(60);
check('roving reaches second row', text().includes('last=open'), true);

// Left/Right switch the open top menu without closing the bar.
await click_test_id('menubar-trigger-file');
await wait(60);
await press('right');
await wait(60);
check('arrow-right switches menu', text().includes('Word Wrap') && text().includes('value=edit'), true);
await press('left');
await wait(60);
check('arrow-left switches back', text().includes('New') && text().includes('value=file'), true);

// Arrow switching skips nothing and loops: View -> (loop) -> File.
await click_test_id('menubar-trigger-view');
await wait(60);
await press('right');
await wait(60);
check('bar loops at the end', text().includes('New') && text().includes('value=file'), true);

// Radio group: activating a radio reports the group value; closeOnSelect=false keeps the panel open.
await click_test_id('menubar-item-file:3>1');
await wait(60);
check('radio reports group value', text().includes('last=theme:dark'), true);
check('radio keeps panel open', text().includes('New'), true);

// Checkbox item toggles and reports; the panel survives (closeOnSelect false).
await press('escape');
await wait(60);
await click_test_id('menubar-trigger-edit');
await wait(60);
await click_test_id('menubar-item-edit:0');
await wait(60);
check('checkbox toggles', text().includes('last=wrap:true') && text().includes('value=edit'), true);

// Disabled rows are skipped by the roving model: reopening Edit fresh, the two roving steps are Word
// Wrap then Replace — Find is disabled and never enters the ring (it would be the second stop).
await press('escape');
await wait(60);
await click_test_id('menubar-trigger-edit');
await wait(60);
await press('down');
await press('down');
await wait(40);
await press('enter');
await wait(60);
check('disabled row skipped', text().includes('last=replace'), true);

// Typeahead: z -> Zoom In, z again -> Zoom Out, Enter activates.
await click_test_id('menubar-trigger-view');
await wait(60);
await press('z');
await press('z');
await wait(40);
await press('enter');
await wait(60);
check('typeahead lands on Zoom Out', text().includes('last=zout'), true);

// Submenu: the sub-trigger opens a nested anchored panel beside the parent.
await click_test_id('menubar-trigger-file');
await wait(60);
await click_test_id('menubar-subtrigger-file:4');
await wait(60);
check('submenu opens', text().includes('From URL'), true);
check('submenu panel anchored', find_test_id('menubar-sub-file:4-panel') !== null, true);
await screenshot(new URL('./menubar-open-shot.png', import.meta.url).pathname);
await click_test_id('menubar-item-file:4>0');
await wait(60);
check('submenu row activates', text().includes('last=url') && text().includes('value=(none)'), true);

// Escape from the primitive; outside press too.
await click_test_id('menubar-trigger-file');
await wait(60);
press('escape');
await wait(60);
check('escape closes', !text().includes('New'), true);
await click_test_id('menubar-trigger-file');
await wait(60);
click_at(760, 460);
await wait(60);
check('outside press closes', !text().includes('New'), true);

await screenshot(new URL('./menubar-shot.png', import.meta.url).pathname);
finish('menubar-probe', 20);
