import '../src/lib/index.ts';
import '../src/lib/styles/ports/SplitButton.css';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text, click_test_id } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './SplitButtonProbe.svelte';

console.log('---- compiled SplitButtonProbe ----');

mount_headless(Probe, { width: 720, height: 720 });
await wait(60);

const text = () => all_text().join(' ');

// 1. Both halves render fused; the menu is closed, so its items are absent.
check('action half renders', text().includes('Deploy'), true);
check('trigger half renders', text().includes('More actions') || text().includes('idle closed'), true);
check('menu closed: items absent', !text().includes('Duplicate') && !text().includes('Archive'), true);

// 2. The two halves fire different callbacks.
await click_text('Deploy');
await wait(40);
check('action half fires', text().includes('fired idle'), true);
check('action half did not open menu', openProof('closed'), true);

function openProof(want: string) {
	return text().includes(want);
}

// 3. The disclosure half opens the menu: content absent above, present now.
await click_test_id('split-button-trigger');
await wait(60);
check('disclosure opens menu', text().includes('Duplicate') && text().includes('Archive'), true);
check('open state flows to caller', openProof('open'), true);

// 4. Selecting a menu item reaches the caller and closes the panel.
await click_text('Archive');
await wait(60);
check('menu item reaches caller', text().includes('archive'), true);
check('select closes menu', !text().includes('Archive') || text().includes('closed'), true);
await wait(40);
check('closed after select', openProof('closed') && !text().includes('Duplicate'), true);

// 5. Group `disabled` kills both halves.
await click_text('Export');
await wait(40);
check('disabled action half inert', text().includes('untouched'), true);

await screenshot(new URL('./split-button-shot.png', import.meta.url).pathname);
finish('split-button-probe', 11);
