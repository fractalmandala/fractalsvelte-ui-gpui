import '../src/lib/index.ts';
import {
	mount_headless,
	wait,
	check,
	finish,
	all_text,
	find,
	find_all,
	center,
	click_at,
	click_text,
	focus,
	press,
	screenshot
} from '@fractaldesign/gpuix-fractalsvelte/test';
import Probe from './TreeProbe.svelte';

console.log('---- compiled TreeProbe ----');

const { native } = mount_headless(Probe, { width: 720, height: 460 });
await wait(80);

const text = () => all_text().join(' ');
const val = (k: string) => (text().match(new RegExp(`${k}=(\\S*)`)) ?? [, ''])[1];
const cp = (n: unknown) => (n as { customProps?: Record<string, unknown> })?.customProps ?? {};
const items = () => find_all((n) => n.type === 'div' && cp(n).role === 'treeitem');
// A row treeitem's first child is the row div carrying its own label; the nested group hangs off
// child two, so matching on the row alone keeps a parent from claiming its children's labels.
const itemOf = (label: string) => items().find((n) => JSON.stringify((n.children ?? [])[0] ?? '').includes(label));
const chevron = (name: string) => find((n) => cp(n).role === 'button' && cp(n)['aria-label'] === name);
const expSet = () => new Set(val('exp').split('+'));

check('mounted rows render', ['DocsFolder', 'AlphaFile', 'BetaFile', 'SrcFolder', 'ReadmeFile'].every((l) => text().includes(l)), true);
check('a collapsed branch does not mount its children', !text().includes('GammaFile'), true);
check('items marked expanded seed expandedIds once', val('exp') === 'docs', true);

// Row body click selects.
await click_text('ReadmeFile');
await wait(60);
check('a row click selects', val('sel'), 'readme');

// Chevron hit-testing: the chevron button and the clickable cell are siblings under a
// non-listening row, so a chevron press toggles without the GPUI co-fire that swallows
// stopPropagation on mouse events (core/Select.svelte's trigger/clear cure).
const expBtn = chevron('Expand')!;
const eb = center(expBtn);
await click_at(Math.round(eb.x), Math.round(eb.y));
await wait(60);
console.log('DIAG chevron click landed: exp=', val('exp'), 'sel (co-fire check):', val('sel'));
check('the chevron opens its branch on a real hit-test', expSet().has('src'), true);
check('the chevron click does not select the row (expand is not a pick)', val('sel'), 'readme');
check('the opened branch now mounts its child', text().includes('GammaFile'), true);

// The port drops the DOM expandOnClick: the row body only selects.
await click_text('SrcFolder');
await wait(60);
check('a folder row click selects without toggling (expandOnClick collapsed)', val('sel') === 'src' && val('exp') === 'docs+src', true);

// A disabled row blocks selection by handler guard.
await click_text('BetaFile');
await wait(60);
check('a disabled row click is inert', val('sel'), 'src');

// Collapse via the chevron.
const colBtn = chevron('Collapse')!;
const cb = center(colBtn);
await click_at(Math.round(cb.x), Math.round(cb.y));
await wait(60);
check('the chevron collapses an open branch', val('exp') === 'src' && !text().includes('AlphaFile'), true);
check('the collapse chevron also leaves the selection alone', val('sel'), 'src');

// The rows' a11y surface: roles plus the aria-expanded/selected that do reach a node (measured:
// the visible label rides child Label nodes, not the treeitem's own aria name).
const a11y = Object.values(JSON.parse(native.getA11yTree()).nodes).map((n: any) => n.aria);
const treeItems = a11y.filter((a: any) => a?.role === 'TreeItem');
console.log('DIAG a11y treeitems:', JSON.stringify(treeItems));
check('every mounted row reaches the a11y tree as a focusable TreeItem', treeItems.length === 4 && treeItems.every((a: any) => (a.on_action ?? []).includes('Focus')), true);
check(
	'aria-expanded reaches branches as booleans and leaves carry none',
	treeItems.filter((a: any) => a.expanded === true).length === 1 &&
		treeItems.filter((a: any) => a.expanded === false).length === 1 &&
		treeItems.filter((a: any) => a.expanded === undefined).length === 2,
	true
);

// Keyboard: every enabled row carries tabindex=0, and the DOM root answers Enter (commit) and
// Space (branch toggle / leaf pick); the row is a div, which gets no renderer click synthesis,
// so it owes its own handler.
focus(itemOf('GammaFile')!);
await wait(40);
press('enter');
await wait(60);
check('Enter selects the focused leaf', val('sel'), 'gamma');

focus(itemOf('SrcFolder')!);
await wait(40);
press('space');
await wait(60);
check('Space collapses the focused branch by exactly one step', val('exp') === '-' && !text().includes('GammaFile'), true);
press('space');
await wait(60);
check('Space re-expands it (one step per press)', val('exp') === 'src' && text().includes('GammaFile'), true);

focus(itemOf('DocsFolder')!);
await wait(40);
press('enter');
await wait(60);
check('Enter commits even on a branch row', val('sel'), 'docs');
press('space');
await wait(60);
check('Space opens a closed branch from the keyboard', expSet().has('docs') && expSet().has('src'), true);

// BetaFile is mounted again now that DocsFolder is open.
focus(itemOf('BetaFile')!);
await wait(40);
press('enter');
await wait(60);
check('a key cannot bypass a disabled row', val('sel'), 'docs');

// The empty tree renders no rows and no DOM Tree.Empty placeholder line (a listed degradation).
check('an empty tree paints no Nothing-to-show row (the Empty part is not ported)', !text().includes('Nothing to show'), true);

await screenshot(new URL('./tree-shot.png', import.meta.url).pathname);
finish('tree-probe', 20);
