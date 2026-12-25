<!-- @component A bar of grouped actions — buttons, toggle groups, links and separators — laid out horizontally or vertically. Degrades: no anchors — `kind: 'link'` is a button and its `href` is inert; no ARIA channel — the DOM `aria-pressed` survives only as the pressed `selected` class, and an `iconOnly` control renders no label node at all, so it carries no accessible name; `loop` roving focus, button `type`, `ref` and the `child` escape hatches are accepted and ignored.

Ported flat from ../fractalsvelte-ui toolbar/ (Toolbar.Root / Toolbar.Button / Toolbar.Link / Toolbar.Group / Toolbar.GroupItem): the DOM compound namespace collapses into ONE data-driven component over an `items` array, the way Tabs / Stepper / SideNav already do. DOM prop names and defaults are kept (`orientation`, `surface`, `shape`, `pad`, `gap`, `variant`, `size`, `tone`, `textSize`, `textColor`, `iconOnly`, `disabled`, `type`, `value`, `onValueChange`, `href`, `loop`, `class`, `children`).

Deliberate divergences from the DOM edition, each also noted at its use site:
- No `<a>` on GPUI: `kind: 'link'` renders the renderer's `<button>` alias and calls `onaction`; `href` is accepted but inert (recorded divergence).
- No ARIA on GPUI: the DOM `aria-pressed` toggle state is carried by the pressed `selected` class alone (`.ghost.selected` etc. are vendored) — `data-state` / `data-value` are written nowhere here and, being `data-*`, could not reach a GPUI node anyway.
- `loop` (roving arrow-key focus wrap) and the buttons' native `type` (submit/reset) are accepted and ignored — GPUI has no DOM focus queries and no forms (same precedent as SegmentedControl's `name`).
- `ref` (HTMLElement bindable) and the `child` escape-hatch snippets do not exist without a DOM. The parts' `children` snippets collapse to an item's `label` text plus an optional `icon` snippet — the `items` array covers every DOM part (Button / Link / Group / GroupItem / separator) — and `Toolbar.Root`'s open-ended `children` slot is kept as the root `children` snippet for content the array cannot describe.
- The DOM tone `neutral` has no GPUI recipe; it renders as `ghost` (documented degradation).
- DOM groups are hardcoded `row ycenter wrap` even under a vertical root; here groups follow the root `orientation` instead (visual fix, named divergence).
- `iconOnly` hides the label with `{#if}` rather than the DOM's visually-hidden recipe: GPUI has no `display: none`, so the label text simply does not render (the accessible name has no channel either — see the ARIA divergence above). -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Orientation } from '../../types.ts';

	/** Status tone overriding the variant fill (DOM Toolbar.Button `tone`). */
	export type ToolbarTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

	/** One toolbar control: the union of the DOM Toolbar.Button / Toolbar.Link / Toolbar.GroupItem visuals. */
	export interface ToolbarItem {
		/** What this entry renders as. `'button'` is the DOM Toolbar.Button, `'link'` Toolbar.Link, `'group'` Toolbar.Group (its `items` are Toolbar.GroupItems), `'separator'` the divider line. */
		kind?: 'button' | 'link' | 'group' | 'separator';
		/** Label text (the DOM part's `children` snippet collapses to this plus `icon`). */
		label?: string;
		/** Optional leading icon snippet. */
		icon?: Snippet;
		/** Group item: the unique value toggled within the enclosing group (DOM Toolbar.GroupItem `value`). */
		value?: string;
		/** Group container: children of kind `'group'` (each a group item). */
		items?: ToolbarItem[];
		/** Fill and border style (DOM `variant`; toolbar default `'ghost'`, links `'link'`). */
		variant?: string;
		/** Height step class, e.g. `'h-md'` (DOM `size`). */
		size?: string;
		/** Corner radius preset (DOM button `shape`, default `'mincurved'`). */
		shape?: string;
		/** Status colour overriding `variant` when set (DOM `tone`). */
		tone?: ToolbarTone;
		/** Inner horizontal padding class; DOM default `'px-md'`, omitted when `iconOnly` (accepted as a raw class step). */
		pad?: string;
		/** Space class between icon and label (DOM `gap`, default `'gap-sm'`); on groups, space between items. */
		gap?: string;
		/** Font size step class of the label (DOM `textSize`, default `'text-md'`). */
		textSize?: string;
		/** Explicit text colour class for the label (DOM `textColor`). */
		textColor?: string;
		/** Compact square icon control (DOM `iconOnly`). */
		iconOnly?: boolean;
		/** Inert control (DOM `disabled`); on a group, disables every item inside. */
		disabled?: boolean;
		/** DOM collision by design: on a group this is the selection mode `'single' | 'multiple'` (default `'multiple'`, matching the DOM else-branch); on a button the native form type `'button' | 'submit' | 'reset'`, accepted and ignored (GPUI has no forms). */
		type?: string;
		/** Group container: current pressed value(s) used until the first click (DOM `value`, `''` / `[]`). */
		groupValue?: string | string[];
		/** Group container: called with the new pressed value(s) on every toggle (DOM `onValueChange`). */
		onValueChange?: (value: string | string[]) => void;
		/** Link: destination, accepted and inert — GPUI has no anchors; activation calls `onaction` (divergence). */
		href?: string;
		/** Called when a button or link item is activated (DOM: the button's own click handlers). */
		onaction?: () => void;
		/** Extra Fractalstyler classes added last (DOM `class` on Button / Link / Group / GroupItem). */
		class?: string;
		/** Test hook for headless probes (GPUI has no DOM queries); unused by the contract. */
		testid?: string;
	}

	/** Props of the flat GPUI `Toolbar` (the DOM `Toolbar.Root` part). */
	export interface ToolbarProps {
		/** Toolbar entries: buttons, links, groups and separators, rendered in order (DOM `Toolbar.Root` children). */
		items?: ToolbarItem[];
		/** Axis of the bar (DOM `orientation`). */
		orientation?: Orientation;
		/** Roving-focus wrap (DOM `loop`); accepted and ignored — GPUI has no roving keyboard focus. */
		loop?: boolean;
		/** Bar surface (DOM `surface`, default `'outlined'`). */
		surface?: 'elevated' | 'outlined' | 'vacant' | 'paneled' | 'glass';
		/** Container corner preset (DOM `shape`, default `'modern'`). */
		shape?: string;
		/** Inner padding class of the bar (DOM `pad`, default `'pad-xs'`). */
		pad?: string;
		/** Space between entries (DOM `gap`, default `'gap-sm'`). */
		gap?: string;
		/** Extra Fractalstyler classes added last (DOM `class`). */
		class?: string;
		/** Arbitrary slotted content appended after `items` (DOM `Toolbar.Root` `children`): the array covers
		    the DOM parts (Button / Link / Group / GroupItem / separator); anything else — a nested menu, an
		    input, a badge — renders here. */
		children?: Snippet;
		/** Test hook for headless probes on the bar element (unused by the contract). */
		testid?: string;
	}
</script>

<script lang="ts">
	let {
		items = [],
		orientation = 'horizontal',
		loop = true,
		surface = 'outlined',
		shape = 'modern',
		pad = 'pad-xs',
		gap = 'gap-sm',
		class: className = '',
		children,
		testid
	}: ToolbarProps = $props();

	// `loop` is accepted for lockstep but unused: GPUI has no DOM focus queries,
	// so there is no roving focus to wrap (precedent: SegmentedControl's `name`).

	// The DOM `surface` recipes carry box-shadow / color-mix GPUI cannot parse;
	// each maps to its vendored flat equivalent (shadow degraded away).
	// `.outlined` ≡ 1px solid var(--border) ≡ the vendored `.border`.
	const SURFACE: Record<string, string> = {
		elevated: 'bg-surface border-subtle',
		outlined: 'border',
		vacant: 'bg-none',
		paneled: 'bg-panel border-subtle',
		glass: 'bg-overlay border' // blur + alpha degraded: opaque overlay fill, border kept
	};

	const vertical = $derived(orientation === 'vertical');

	// Pressed values per group, keyed by group index. Until a group is first
	// clicked its DOM `value` (via `groupValue`) is the pressed state.
	const pressed = $state<Record<number, string | string[]>>({});

	function currentPressed(gi: number, group: ToolbarItem): string | string[] {
		const held = pressed[gi];
		if (held !== undefined) return held;
		if (group.type === 'single') return typeof group.groupValue === 'string' ? group.groupValue : '';
		return Array.isArray(group.groupValue) ? group.groupValue : [];
	}

	function isOn(cur: string | string[], value: string | undefined): boolean {
		if (value === undefined) return false;
		return Array.isArray(cur) ? cur.includes(value) : cur === value;
	}

	function toggle(gi: number, group: ToolbarItem, value: string) {
		const cur = currentPressed(gi, group);
		let next: string | string[];
		if (group.type === 'single') {
			// Bits-style single groups toggle off the selected item.
			next = cur === value ? '' : value;
		} else {
			const arr = Array.isArray(cur) ? cur : cur ? [cur] : [];
			next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
		}
		pressed[gi] = next;
		group.onValueChange?.(next);
	}

	// DOM buildButtonAttrs maps tone/variant/size/shape/textSize onto data
	// attributes styled by recipes; GPUI has no attribute recipes, so the same
	// axes land as flat classes (`.primary`, `.h-md`, `.mincurved`, ... all vendored).
	function fillClass(item: ToolbarItem, fallback: string): string {
		if (item.tone) return item.tone === 'neutral' ? 'ghost' : item.tone;
		return item.variant ?? fallback;
	}

	// DOM buildButtonClasses minus `bare` / `select-none` / `focus-ring` / `press`:
	// no user-select, no :focus-visible ring, and no :active press transform
	// exist on GPUI — degraded away. `square` becomes the vendored `.btn-icon`.
	function controlClasses(item: ToolbarItem, pressedFlag: boolean, disabledFlag: boolean, fallback: string): string {
		const spacing = item.iconOnly ? 'btn-icon shrink-0' : item.pad ?? 'px-md';
		return [
			'row ycenter xcenter pointer weight-500',
			spacing,
			item.gap ?? 'gap-sm',
			item.textColor ?? '',
			fillClass(item, fallback),
			item.size ?? 'h-md',
			item.shape ?? 'mincurved',
			item.textSize ?? 'text-md',
			pressedFlag ? 'selected' : '',
			disabledFlag ? 'disabled' : '',
			item.class ?? ''
		].join(' ');
	}
</script>

<div
	role="toolbar"
	testid={testid}
	class="{vertical ? 'box xcenter' : 'row ycenter wrap'} wmax {SURFACE[surface] ?? SURFACE.outlined} {pad} {gap} {shape} {className}"
>
	{#each items as item, i (i)}
		{#if item.kind === 'separator'}
			<!-- The canonical stretched separator line has no GPUI align-self; flat fixed-rule port in ports/Toolbar.css. -->
			<div
				role="separator"
				testid={item.testid ?? `toolbar-separator-${i}`}
				class="shrink-0 {vertical ? 'fsui-toolbar-sep-h' : 'fsui-toolbar-sep-v'} {item.class ?? ''}"
			></div>
		{:else if item.kind === 'group'}
			<!-- Toggle state channel: GPUI has no ARIA and `data-*` never reaches a node, so the DOM
			     `aria-pressed` lands as the pressed `selected` class alone. -->
			<div
				role="group"
				testid={item.testid}
				class="{vertical ? 'column xcenter' : 'row ycenter wrap'} {item.gap ?? 'gap-sm'} {item.class ?? ''}"
			>
				{#each item.items ?? [] as sub, si (si)}
					<button
						testid={sub.testid}
						class={controlClasses(sub, isOn(currentPressed(i, item), sub.value), Boolean(item.disabled) || Boolean(sub.disabled), 'ghost')}
						disabled={Boolean(item.disabled) || sub.disabled}
						onclick={Boolean(item.disabled) || sub.disabled ? undefined : () => toggle(i, item, sub.value ?? '')}
					>
						{#if sub.icon}{@render sub.icon()}{/if}
					<!-- `iconOnly` must actually hide the label: GPUI has no display:none, so the
					     DOM's visually-hidden recipe degrades to not rendering the text at all. -->
					{#if sub.label && !sub.iconOnly}<text>{sub.label}</text>{/if}
					</button>
				{/each}
			</div>
		{:else if item.kind !== 'link'}
			<!-- DOM button `type` (submit/reset) is accepted and ignored — GPUI has no forms. -->
			<button
				testid={item.testid}
				disabled={item.disabled}
				class={controlClasses(item, false, Boolean(item.disabled), 'ghost')}
				onclick={item.disabled ? undefined : item.onaction}
			>
				{#if item.icon}{@render item.icon()}{/if}
				{#if item.label && !item.iconOnly}<text>{item.label}</text>{/if}
			</button>
		{:else}
			<!-- DOM Toolbar.Link is an anchor; GPUI has no `<a>`, so this is a
			     button with the link variant and an inert `href` (divergence). -->
			<button
				testid={item.testid}
				disabled={item.disabled}
				class={controlClasses(item, false, Boolean(item.disabled), 'link')}
				onclick={item.disabled ? undefined : item.onaction}
			>
				{#if item.icon}{@render item.icon()}{/if}
				{#if item.label && !item.iconOnly}<text>{item.label}</text>{/if}
			</button>
		{/if}
	{/each}
	{#if children}
		{@render children()}
	{/if}
</div>
