import '../src/lib/index.ts';
import '../src/lib/styles/ports/NavigationMenu.css';
import '../src/lib/styles/ports/Tooltip.css';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	press,
	hover,
	find_text,
	click_test_id,
	find_test_id
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './NavigationMenuProbe.svelte';

mount_headless(Probe, { width: 900, height: 500 });
await wait(60);
const text = () => all_text().join(' ');
// Park the pointer away from the bar between hover checks (a bare point is allowed to hit nothing).
const away = () => hover({ x: 720, y: 470 });

// Bar paints; no panel content exists while closed.
check('triggers paint', text().includes('Products') && text().includes('Solutions') && text().includes('Pricing') && text().includes('Blog'), true);
check('panels closed', !text().includes('Features') && !text().includes('Enterprise'), true);

// Click-to-open: the panel rides the Popover primitive, the link cards and descriptions paint, and the
// root value tracks the open entry.
await click_test_id('navigation-menu-trigger-products');
await wait(60);
check('panel opens with link cards', text().includes('Features') && text().includes('Every knob'), true);
check('value tracks panel', text().includes('value=products'), true);
check('panel anchor testid exists', find_test_id('navigation-menu-products-panel') !== null, true);
check('indicator paints under open trigger', find_test_id('navigation-menu-indicator-products') !== null, true);
await screenshot(new URL('./navigation-menu-open-shot.png', import.meta.url).pathname);

// A panel link activates through the button alias and dismisses the viewport (DOM closeOnSelect).
await click_test_id('navigation-menu-link-products-1');
await wait(60);
check('link activates', text().includes('last=changelog'), true);
check('link closes panel', !text().includes('Features') && text().includes('value=(none)'), true);

// Arrow keys walk the trigger list while a panel is open (the DOM Viewport keyboard model).
await click_test_id('navigation-menu-trigger-products');
await wait(60);
await press('right');
await wait(60);
check('arrow-right switches entry', text().includes('Enterprise') && text().includes('value=solutions'), true);
await press('escape');
await wait(60);
check('escape closes', !text().includes('Enterprise') && text().includes('value=(none)'), true);

// delayDuration hover-open (openOnHover default true): the pointer resting on a trigger opens the panel
// after the delay, with no click involved.
away();
await wait(60);
hover(find_text('Products'));
await wait(300);
check('hover opens after delay', text().includes('Features') && text().includes('value=products'), true);
press('escape');
await wait(60);

// openOnHover: false — Solutions never arms the hover timer; it stays click-only (DOM Item prop).
away();
await wait(60);
hover(find_text('Solutions'));
await wait(400);
check('openOnHover false ignores hover', !text().includes('Enterprise') && text().includes('value=(none)'), true);
away();
await wait(60);

// ArrowDown enters the viewport: real focus lands on the first link, so Enter activates it.
await click_test_id('navigation-menu-trigger-products');
await wait(60);
await press('down');
await wait(40);
await press('enter');
await wait(60);
check('down+enter activates first link', text().includes('last=features') && text().includes('value=(none)'), true);

// Direct NavigationMenu.Link items (pricing / blog): they activate without owning the open value.
await click_test_id('navigation-menu-link-pricing');
await wait(60);
check('direct link activates', text().includes('last=pricing') && text().includes('value=(none)'), true);

// The sub-list (DOM NavigationMenu.Sub) renders its nested links inline in the panel.
await click_test_id('navigation-menu-trigger-products');
await wait(60);
check('sub list paints', text().includes('Learn') && text().includes('Docs'), true);
await click_test_id('navigation-menu-link-products-3.0');
await wait(60);
check('sub link activates', text().includes('last=docs') && text().includes('value=(none)'), true);

await screenshot(new URL('./navigation-menu-shot.png', import.meta.url).pathname);
finish('navigation-menu-probe', 16);
