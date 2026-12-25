import '../src/lib/index.ts';
import {
	mount_headless,
	screenshot,
	check,
	finish,
	all_text,
	wait,
	click_test_id,
	press,
	find_test_id
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './AppShellProbe.svelte';

mount_headless(Probe, { width: 720, height: 500 });
await wait(80);
const text = () => all_text().join(' ');

check('header, body, aside and footer paint', text().includes('Shell Topbar') && text().includes('Page Body') && text().includes('Toc Rail') && text().includes('Shell Footer'), true);

// Drawer state: sidebarOpen=true shows the rail and hands it the open flag.
check('open rail paints', text().includes('Rail Contents open=true'), true);

// Flipping the bindable collapses the drawer.
await click_test_id('flip');
await wait(60);
check('collapsed rail unmounts', !text().includes('Rail Contents') && text().includes('rail=false'), true);
await click_test_id('flip');
await wait(60);
check('rail returns when reopened', text().includes('Rail Contents open=true'), true);

// Canonical (api.md): sidebarOpen defaults to true, and while the rail is
// open Escape dismisses it (`dismissable` default true; the DOM Root also
// carries onSidebarOpenChange). navigation/AppShell.svelte ships neither:
// the bindable defaults to false (AppShell.svelte:23) and no key handler
// exists (AppShell.svelte:36-62). These two checks failing are the reported
// divergences, not probes to relax.
press('escape');
await wait(60);
check('escape dismisses the open rail', text().includes('rail=false'), true);
check('sidebarOpen defaults to open', text().includes('Default Rail'), true);

await screenshot(new URL('./app-shell-shot.png', import.meta.url).pathname);
finish('app-shell-probe', 6);
