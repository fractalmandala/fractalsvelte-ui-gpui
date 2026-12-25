import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_test_id,
	find_test_id
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './ThemeSwitchProbe.svelte';

mount_headless(Probe, { width: 720, height: 420 });
await wait(60);

const text = () => all_text().join(' ');
const swatch = () => find_test_id('swatch')?.style?.backgroundColor;

check('toggle shows current mode', text().includes('Light'), true);
check('option group renders', text().includes('Dark') && text().includes('System'), true);
const lightBg = swatch();
check('swatch paints', typeof lightBg === 'string' && (lightBg as string).length > 0, true);

// Cycle: light -> dark. The palette switch must actually recolour the token reader.
await click_test_id('theme-switch-toggle');
await wait(60);
check('cycle moves to Dark', text().includes('mode=dark'), true);
const darkBg = swatch();
check('palette changed to dark', darkBg !== lightBg && typeof darkBg === 'string', true);

// Cycle again: dark -> system (keeps the dark palette; mode text proves the state).
await click_test_id('theme-switch-toggle');
await wait(60);
check('cycle moves to System', text().includes('mode=system'), true);

// Cycle wraps: system -> light, flipping the palette back to the original value.
await click_test_id('theme-switch-toggle');
await wait(60);
check('cycle wraps to Light', text().includes('mode=light'), true);
check('palette flipped back', swatch() === lightBg, true);

// The option group selects directly: click the Dark radio.
await click_test_id('theme-option-dark');
await wait(60);
check('group option selects dark', text().includes('mode=dark'), true);
check('group option repainted palette', swatch() === darkBg, true);

// onModeChange flows to the caller (never on mount).
check('onModeChange fired', text().includes('last=dark:dark'), true);

await screenshot(new URL('./theme-switch-shot.png', import.meta.url).pathname);
finish('theme-switch-probe', 11);
