<!-- @component A site-header navigation bar whose entries open rich link panels in a shared floating
	viewport, with direct links, an active-trigger indicator, and hover- or click-activation. Ported from
	../fractalsvelte-ui navigation-menu/ (NavigationMenu.Root / Sub / List / Item / Trigger / Content / Link /
	Viewport / Indicator).

	Flat collapse (AGENTS.md): the DOM compound namespace becomes ONE data-driven component over an `items`
	array (the Tabs / Toolbar / Menubar convention). A `NavigationMenuItemData` entry is either a direct
	`NavigationMenu.Link` (kind 'link') or a Trigger+Content pair (kind 'menu') whose Content children
	collapse into `items: NavigationMenuLinkData[]` (label + description + href, the DOM demo shape);
	`NavigationMenu.Sub`'s nested list inside a content panel becomes a link-group row (kind 'sub').
	DOM prop names ride the entry with the part prefix where they collide (`contentPad`, `contentWidth`,
	`contentGap`, `viewportSurface`).

	Floating: the DOM Viewport is an absolutely positioned panel in a relative wrapper; GPUI bans fixed /
	anchored-by-measurement layouts, so each menu entry's panel rides gpuix-fractalsvelte's `Popover`
	primitive (anchored below its trigger, `sideOffset` lands as the primitive's `gap`), whose Escape and
	outside-press close the port takes over from the DOM's focus-out dismissal for free. The primitive paints
	its own padding/radius/border/fill: the `style` escape hatch neutralises it and the canonical
	Viewport+Content recipe (`box ta-l` + surface + pad-md + gap-sm + width-md + modern) is painted on the
	div rendered inside the content snippet.

	Degradations, each also named at its prop and in src/lib/styles/ports/NavigationMenu.css:
	- The DOM Viewport is ONE shared box that morphs width/position between items with
	  `overflow: hidden` + spring transforms; GPUI has no transforms, transitions, or clipping animation,
	  so the viewport DEGRADES to one anchored panel per item: each panel opens under its own trigger at
	  its own size. Visually equivalent when one item is open at a time; the sliding/morphing is gone.
	- The DOM Indicator is an absolutely positioned, transform-rotated diamond arrow that slides under the
	  active trigger; no transforms means it degrades to a STATIC positioned div centered under the open
	  trigger's button (ports/NavigationMenu.css). `showIndicator` toggles it.
	- Trigger chevron rotation (`.caret[data-state=open]` turns 180deg): no transforms, so the glyph swaps
	  klChevronDown ⇄ klChevronUp (the display/Accordion.svelte precedent).
	- `<a>` does not exist on GPUI: a Link is the styled `<button>` alias; `href` is accepted and inert,
	  activation calls `onselect` (the DOM's preventDefault-for-client-routing hook becomes this callback).
	  The DOM root's `<nav>` element likewise has no GPUI tag — it renders as `<div role="navigation">`.
	- `aria-current="page"` is outside the allowed attribute list — the link's active state travels as the
	  vendored `selected` class, and probe anchors are testids.
	- `delayDuration` lands as our own hover-open timer (hover opens; the pointer leaving does NOT close,
	  matching the DOM's stay-open-until-dismiss behaviour). `skipDelayDuration` is honoured in spirit:
	  hovering the next trigger while one panel is open switches immediately. Accepted-and-stated.
	- Vertical `orientation`: lays the list out as a column and anchors panels to the right; the DOM's
	  Bits-driven arrow remapping degrades to Left/Right semantics staying horizontal (documented).
	- `dir`: flips Left/Right switching only; no visual RTL shaping on GPUI.
	- Every `ref` (HTMLElement handle), every `child` escape hatch, `forceMount` (no transitions),
	  `shadow` (no box-shadow), Trigger `type` (form-less alias) and the
	  `elevated|overlayed|paneled|glass` color-mix surface rungs (mapped flat, see PANEL_SURFACE) are
	  accepted and ignored / mapped as in the sibling overlay ports.
	- Arrow-key focus roving across the list while all panels are CLOSED needs an element key event to act
	  on; Tab is the closed-bar path. While a panel is open, Left/Right switch entries and Down focuses the
	  first panel link (window key channel — GPUI element key events only reach the focused node). -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { IconNode } from '../../icons/types.ts';
	import type { Message, Orientation, Shape, Size, TextSize, Variant } from '../../types.ts';

	/** The DOM `OverlaySurface` token for the viewport panel; each rung maps flat (PANEL_SURFACE). */
	export type NavigationMenuSurface = 'elevated' | 'overlayed' | 'paneled' | 'glass';
	/** The DOM `Width` token (`width-full` → the vendored `.wfull`, like `resolveWidthClass`). */
	export type NavigationMenuWidth =
		| 'width-xs' | 'width-sm' | 'width-md' | 'width-bs' | 'width-lg'
		| 'width-xl' | 'width-2xl' | 'width-3xl' | 'width-4xl' | 'width-full';
	/** Status tone overriding the trigger fill (DOM Trigger `tone`). */
	export type NavigationMenuTone = 'neutral' | Message;

	/** One link row inside a content panel (DOM NavigationMenu.Link) — or a nested sub list (kind 'sub'). */
	export interface NavigationMenuLinkData {
		/** 'link' is a plain panel link; 'sub' nests a secondary list (DOM NavigationMenu.Sub); 'heading' is a muted label line. @default 'link'. */
		kind?: 'link' | 'sub' | 'heading';
		/** Link title / sub heading label (the DOM Link's children collapse to title + description). */
		label?: string;
		/** Supporting line under the title, the DOM demos' link description. */
		description?: string;
		/** Leading icon for the panel link. */
		icon?: IconNode;
		/** Destination, accepted and INERT — GPUI has no anchors; activation calls `onselect` (divergence). */
		href?: string;
		/** Marks the link current (DOM `active`; the `aria-current="page"` half degrades to the `selected` class). */
		active?: boolean;
		/** Inert row (DOM Link is not focus-disabled, kept for parity with the button alias). */
		disabled?: boolean;
		/** Inner padding of the link card (DOM Link `pad`). @default 'pad-sm'. */
		pad?: string;
		/** Corner preset of the hoverable link area (DOM Link `shape`). @default 'mincurved'. */
		shape?: Shape;
		/** Called when the link is clicked (DOM `onSelect`); the panel closes unless `closeOnSelect: false`. */
		onselect?: () => void;
		/** Close the open panel after activation (DOM: links dismiss the viewport). @default true. */
		closeOnSelect?: boolean;
		/** Sub row: the nested links (DOM Sub's List children). */
		items?: NavigationMenuLinkData[];
		/** Extra Fractalstyler classes added last (DOM Link `class`). */
		class?: string;
		/** Probe anchor (GPUI has no DOM queries). */
		testid?: string;
	}

	/** One top-level entry: a Trigger+Content pair (kind 'menu') or a direct NavigationMenu.Link (kind 'link'). */
	export interface NavigationMenuItemData {
		/** 'menu' opens a content panel; 'link' renders the DOM's direct-link item. @default 'menu' when `items` is set, else 'link'. */
		kind?: 'menu' | 'link';
		/** Identifier linking trigger/content state to the root `value` (DOM Item `value`). */
		value: string;
		/** Trigger / direct-link label. */
		label?: string;
		/** Trigger / direct-link leading icon. */
		icon?: IconNode;
		/** Open the panel on pointer hover after `delayDuration` (DOM Item `openOnHover`). @default true. */
		openOnHover?: boolean;
		/** Trigger fill (DOM Trigger `variant`). @default 'ghost'. */
		variant?: Variant | Message;
		/** Trigger height step (DOM `size`). @default 'h-md'. */
		size?: Size;
		/** Trigger corner preset (DOM `shape`). @default 'mincurved'. */
		shape?: Shape;
		/** Trigger status colour overriding `variant` (DOM `tone`). */
		tone?: NavigationMenuTone;
		/** Trigger horizontal padding class; omitted when `iconOnly` (DOM `pad`). @default 'px-md'. */
		pad?: string;
		/** Trigger label-to-chevron space (DOM `gap`). @default 'gap-sm'. */
		gap?: string;
		/** Trigger label font size (DOM `textSize`). @default 'text-md'. */
		textSize?: TextSize;
		/** Trigger label colour override (DOM `textColor`). */
		textColor?: string;
		/** Trigger as a compact square icon button (DOM `iconOnly`). @default false. */
		iconOnly?: boolean;
		/** Ignored: the renderer's `<button>` alias is form-less (DOM Trigger `type`). */
		type?: 'button' | 'submit' | 'reset';
		/** Panel content padding (DOM Content `pad`). @default 'pad-md'. */
		contentPad?: string;
		/** Panel max-width rung (DOM Content `width`). @default 'width-md'. */
		contentWidth?: NavigationMenuWidth;
		/** Panel vertical row gap (DOM Content `gap`). @default 'gap-sm'. */
		contentGap?: string;
		/** Panel surface (DOM Viewport `surface`). @default 'elevated'. */
		viewportSurface?: NavigationMenuSurface;
		/** Panel corner preset (DOM Viewport `shape`). @default 'modern'. */
		viewportShape?: Shape;
		/** Pixel stand-off below the trigger (DOM Viewport `mt-sm` = 8). @default 8. */
		sideOffset?: number;
		/** The panel's links (DOM Content children). */
		items?: NavigationMenuLinkData[];
		/** Direct link: destination, accepted and inert (GPUI has no anchors); activation calls `onselect`. */
		href?: string;
		/** Direct link: current-page marker (DOM Link `active`), carried as the `selected` class. */
		active?: boolean;
		/** Called when this entry's direct link is activated (DOM Link `onSelect`). */
		onselect?: () => void;
		/** Extra classes added last on the trigger / direct link (DOM Trigger/Link `class`). */
		class?: string;
		/** Probe anchor for this entry's trigger. */
		testid?: string;
	}

	export interface NavigationMenuProps {
		/** Bindable id of the open entry (DOM Root `value`; `''` = none). */
		value?: string;
		/** The top-level entries (DOM List children: one `NavigationMenu.Item` each). */
		items?: NavigationMenuItemData[];
		/** Axis of the list (DOM Root `orientation`). @default 'horizontal'. */
		orientation?: Orientation;
		/** Hover-open delay in ms (DOM Root `delayDuration`). @default 150. */
		delayDuration?: number;
		/** Grace window in ms when moving between triggers (DOM Root `skipDelayDuration`). @default 300.
		    Honoured in spirit: hovering the next trigger while one panel is open switches immediately. */
		skipDelayDuration?: number;
		/** Reading direction for arrow switching (DOM Root `dir`); no visual RTL shaping on GPUI. */
		dir?: 'ltr' | 'rtl';
		/** Called when the active entry changes (DOM Root `onValueChange`). */
		onValueChange?: (value: string) => void;
		/** Draw the static indicator mark under the open trigger (DOM Indicator part presence). @default true. */
		showIndicator?: boolean;
		/** Space between entries (DOM List `gap`). @default 'gap-sm'. */
		listGap?: string;
		/** Ignored: no DOM element handle (DOM Root `ref`). */
		ref?: unknown;
		/** Ignored: GPUI has no box-shadow. */
		shadow?: string;
		/** Classes added last on the nav root (DOM Root `class`). */
		class?: string;
		/** Arbitrary slotted content appended after the list (DOM Root children outside the List). */
		children?: Snippet;
		/** Probe anchor for the nav element. */
		testid?: string;
	}
</script>

<script lang="ts">
	import PopoverPrimitive from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';
	import { on_window_key, focus_element, type ShadowNode } from '@fractaldesign/gpuix-fractalsvelte';
	import { onDestroy } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klChevronDown, klChevronUp } from '../../icons/keylinestroke.ts';

	let {
		value = $bindable(''),
		items = [],
		orientation = 'horizontal',
		delayDuration = 150,
		skipDelayDuration = 300,
		dir = 'ltr',
		onValueChange,
		showIndicator = true,
		listGap = 'gap-sm',
		ref,
		shadow,
		class: className = '',
		children,
		testid
	}: NavigationMenuProps = $props();

	const PANEL_SURFACE: Record<NavigationMenuSurface, string> = {
		elevated: 'fsui-navigation-menu-panel',
		overlayed: 'bg-overlay border text-primary',
		paneled: 'bg-panel border-subtle text-primary',
		glass: 'bg-overlay border text-primary'
	};

	// The primitive's own panel chrome is neutralised; the canonical Viewport+Content recipe is painted
	// on the div inside the content snippet (AGENTS.md overlay rule).
	const PANEL_CHROME_RESET = 'padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;';

	let hoverTimer: ReturnType<typeof setTimeout> | undefined;
	const linkNodes = new Map<string, ShadowNode>();
	const menuEntries = $derived(items.filter((it) => (it.kind ?? (it.items ? 'menu' : 'link')) === 'menu'));

	function setValue(next: string) {
		if (value === next) return;
		value = next;
		onValueChange?.(next);
	}
	function close(entry: NavigationMenuItemData) {
		if (value !== entry.value) return; // never close a panel a switch already superseded
		setValue('');
	}
	onDestroy(() => {
		if (hoverTimer !== undefined) clearTimeout(hoverTimer);
	});

	// --- keyboard (window channel; only while a panel is open) ----------------------------
	$effect(() => {
		if (!value) return;
		return on_window_key('keydown', (e) => {
			if (e.editing || e.modifiers.cmd || e.modifiers.ctrl || e.modifiers.alt) return;
			const k = String(e.key ?? '').toLowerCase().replace(/[-_ ]/g, '');
			// Both name shapes: DOM-style 'arrowleft' and GPUI-keystroke-style 'left'.
			const back = dir === 'rtl' ? ['arrowright', 'right'] : ['arrowleft', 'left'];
			const fwd = dir === 'rtl' ? ['arrowleft', 'left'] : ['arrowright', 'right'];
			if (back.includes(k) || fwd.includes(k)) {
				// DOM: arrow keys walk the list, keeping the panel open on the new entry.
				const i = menuEntries.findIndex((m) => m.value === value);
				const n = i + (fwd.includes(k) ? 1 : -1);
				const wrapped = n < 0 ? menuEntries.length - 1 : n % menuEntries.length;
				const target = menuEntries[wrapped];
				if (target && menuEntries.length > 0) setValue(target.value);
				return;
			}
			if (k === 'arrowdown' || k === 'down') {
				// Enter the viewport: focus the first link of the open panel (Tab roves from there).
				const entry = menuEntries.find((m) => m.value === value);
				const node = entry ? linkNodes.get(`${entry.value}:0`) : undefined;
				if (node) focus_element(node);
			}
		});
	});

	// --- class recipes ---------------------------------------------------------------------
	// DOM buildButtonClasses flattened (overlays/Popover.svelte convention); the open trigger carries the
	// vendored `selected` rung where the DOM uses data-state="open".
	function triggerClasses(m: NavigationMenuItemData): string {
		const fill = m.tone ? (m.tone === 'neutral' ? 'ghost' : m.tone) : (m.variant ?? 'ghost');
		return [
			'row ycenter xcenter pointer weight-500',
			m.iconOnly ? 'btn-icon shrink-0' : (m.pad ?? 'px-md'),
			m.gap ?? 'gap-sm',
			m.textColor ?? '',
			fill,
			m.size ?? 'h-md',
			m.shape ?? 'mincurved',
			m.textSize ?? 'text-md',
			value === m.value ? 'selected' : '',
			m.class ?? ''
		]
			.filter(Boolean)
			.join(' ');
	}
	function panelClasses(m: NavigationMenuItemData): string {
		const w = m.contentWidth ?? 'width-md';
		return [
			'box ta-l lh15',
			PANEL_SURFACE[m.viewportSurface ?? 'elevated'],
			m.contentPad ?? 'pad-md',
			m.contentGap ?? 'gap-sm',
			w === 'width-full' ? 'wfull' : w,
			m.viewportShape ?? 'modern'
		]
			.filter(Boolean)
			.join(' ');
	}
	// DOM Link: `box ta-l select-none pointer focus-ring text-sm text-primary` + pad + the ghost
	// data-variant fill; select-none/focus-ring have no GPUI field, `active` lands as `selected`.
	function linkClasses(l: NavigationMenuLinkData): string {
		return [
			'row ycenter xbetween gap-sm wfull text-sm ghost pointer',
			l.pad ?? 'pad-sm',
			l.shape ?? 'mincurved',
			l.active ? 'selected' : '',
			l.disabled ? 'disabled' : '',
			l.class ?? ''
		]
			.filter(Boolean)
			.join(' ');
	}
	function directClasses(m: NavigationMenuItemData): string {
		return [
			'row ycenter xcenter gap-sm pointer weight-500 text-sm text-primary ghost',
			m.pad ?? 'px-md',
			m.shape ?? 'mincurved',
			m.active || value === m.value ? 'selected' : '',
			m.textColor ?? '',
			m.class ?? ''
		]
			.filter(Boolean)
			.join(' ');
	}
</script>

<div
	role="navigation"
	testid={testid}
	class="{orientation === 'vertical' ? 'row ytop gap-sm' : 'box xcenter'} {className}"
	aria-label="Main navigation"
>
	<div role="list" class="{orientation === 'vertical' ? 'box' : 'row ycenter wrap'} {listGap}">
		{#each items as m (m.value)}
			{#if (m.kind ?? (m.items ? 'menu' : 'link')) === 'menu'}
				<PopoverPrimitive
					open={value === m.value}
					onclose={() => close(m)}
					side={orientation === 'vertical' ? 'right' : 'bottom'}
					align="start"
					gap={m.sideOffset ?? 8}
					style={PANEL_CHROME_RESET}
					testid={`navigation-menu-${m.value}`}
				>
					{#snippet children()}
						<div class="box xcenter">
							<button
								role="menuitem"
								testid={m.testid ?? `navigation-menu-trigger-${m.value}`}
								class={triggerClasses(m)}
								aria-expanded={value === m.value}
								onclick={() => (value === m.value ? setValue('') : setValue(m.value))}
								onmouseenter={() => {
									if (m.openOnHover === false) return;
									// skipDelay in spirit: while a panel is open, hovering the next trigger switches now.
									if (value !== '' && value !== m.value) {
										if (hoverTimer !== undefined) clearTimeout(hoverTimer);
										setValue(m.value);
										return;
									}
									if (value !== '') return;
									if (hoverTimer !== undefined) clearTimeout(hoverTimer);
									hoverTimer = setTimeout(() => setValue(m.value), delayDuration);
								}}
								onmouseleave={() => {
									if (hoverTimer !== undefined) clearTimeout(hoverTimer);
								}}
							>
								{#if m.icon}<Icon icon={m.icon} size={14} />{/if}
								{#if m.label}<text>{m.label}</text>{/if}
								<div class="row xcenter ycenter text-muted shrink-0">
									<Icon icon={value === m.value ? klChevronUp : klChevronDown} size={14} />
								</div>
							</button>
							{#if showIndicator && value === m.value}
								<!-- DOM Indicator: the transformed sliding arrow degrades to a static
								     centered mark under the open trigger (ports/NavigationMenu.css). -->
								<div class="fsui-navigation-menu-indicator" testid={`navigation-menu-indicator-${m.value}`}></div>
							{/if}
						</div>
					{/snippet}
					{#snippet content()}
						<div role="region" class={panelClasses(m)}>
							{#each m.items ?? [] as l, li (li)}
								{#if l.kind === 'heading'}
									<text testid={l.testid} class="px-sm py-xs text-xs weight-600 text-muted">{l.label ?? ''}</text>
								{:else if l.kind === 'sub'}
									<!-- DOM NavigationMenu.Sub: the nested secondary list, inline in the panel. -->
									<div role="group" testid={l.testid ?? `navigation-menu-sub-${m.value}-${li}`} class="box gap-xs">
										{#if l.label}
											<text class="px-sm py-xs text-xs weight-600 text-muted">{l.label}</text>
										{/if}
										{#each l.items ?? [] as sl, sli (sli)}
											<button
												testid={sl.testid ?? `navigation-menu-link-${m.value}-${li}.${sli}`}
												class={linkClasses(sl)}
												disabled={sl.disabled}
												onclick={() => !sl.disabled && (sl.onselect?.(), (sl.closeOnSelect ?? true) && setValue(''))}
											>
												<div class="box min0">
													<text style="text-align: left;">{sl.label ?? ''}</text>
													{#if sl.description}
														<text class="text-xs text-muted" style="text-align: left;">{sl.description}</text>
													{/if}
												</div>
											</button>
										{/each}
									</div>
								{:else}
									<button
										testid={l.testid ?? `navigation-menu-link-${m.value}-${li}`}
										class={linkClasses(l)}
										disabled={l.disabled}
										onclick={() => !l.disabled && (l.onselect?.(), (l.closeOnSelect ?? true) && setValue(''))}
										{@attach (node) => linkNodes.set(`${m.value}:${li}`, node)}
									>
										{#if l.icon}<Icon icon={l.icon} size={16} />{/if}
										<div class="box min0">
											<text style="text-align: left;">{l.label ?? ''}</text>
											{#if l.description}
												<text class="text-xs text-muted" style="text-align: left;">{l.description}</text>
											{/if}
										</div>
									</button>
								{/if}
							{/each}
						</div>
					{/snippet}
				</PopoverPrimitive>
			{:else}
				<!-- Direct NavigationMenu.Link item (DOM `direct-links-and-active` demo): the anchor
				     alias is a button, `href` inert, `active` carried as the `selected` class. -->
				<button
					role="listitem"
					testid={m.testid ?? `navigation-menu-link-${m.value}`}
					class={directClasses(m)}
					onclick={() => m.onselect?.()}
				>
					{#if m.icon}<Icon icon={m.icon} size={14} />{/if}
					{#if m.label}<text>{m.label}</text>{/if}
				</button>
			{/if}
		{/each}
		{#if children}{@render children()}{/if}
	</div>
</div>
