import '../src/lib/index.ts';
import { mount_headless, screenshot, check, finish, all_text, wait, click_text, bounds, find_text, click_at } from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './NavProbe.svelte';

mount_headless(Probe, { width: 640, height: 540 });
await wait(60);
const text = () => all_text().join(' ');
console.log('ALLTEXT:', text());
check('avatars', text().includes('+1') || text().includes('AP'), true);
check('banner', text().includes('A GPUI build is available.'), true);
check('meter value', text().includes('72'), true);
check('table rows', text().includes('mandel.zr') && text().includes('julia.c'), true);
check('status', text().includes('Live'), true);
check('tabs', text().includes('One') && text().includes('Three'), true);
check('breadcrumb', text().includes('Mandelbrot'), true);
check('pagination', text().includes('Page 2') || text().includes('2'), true);
check('stepper', text().includes('Account') && text().includes('Profile'), true);
check('sidenav', text().includes('Files') && text().includes('3'), true);
check('tree', text().includes('Sessions') && text().includes('Trash'), true);
check('kbd', text().includes('⌘K'), true);

// interactions: tab switch, pagination, segmented control, tree expand/collapse
await click_text('Two');
check('tab switched', text().includes('tab=two'), true);
check('segmented shows options', text().includes('Day') && text().includes('Week'), true);

// Tree: each row paints an icon div left of the label. Without hitbox="self"
// on the row that painted div swallows the click and selecting never runs.
const trash = bounds(find_text('Trash')!);
console.log('trash bounds:', JSON.stringify(trash));
await click_at(trash.x - 10, trash.y + trash.height / 2);
await wait(60);
check('tree row selects through its painted icon', text().includes(' n2') || text().trimEnd().endsWith('n2'), true);

// The expand chevron is a real button child, so hitbox="self" must leave it
// hittable: clicking it collapses the subtree.
const sessions = bounds(find_text('Sessions')!);
await click_at(sessions.x - 30, sessions.y + sessions.height / 2);
await wait(60);
check('tree expand button still collapses', !text().includes('Today'), true);

await screenshot(new URL('./nav-shot.png', import.meta.url).pathname);
finish('nav-probe', 16);
