<!-- @component A tab bar that switches between panels of content; DOM focus queries are unavailable, so arrow keys move the bound selection (automatic activation) rather than the DOM focus ring; `orientation` picks the arrow axis and `loop` wraps. Ported from ../fractalsvelte-ui tabs/TabsRoot.svelte. Degrades: only automatic activation exists — the DOM `activationMode="manual"` (activate on Enter/Space, not on arrow) is not ported, since a keystroke at a focused button also synthesises its click; the per-tab knobs (`size`/`shape`/`textSize`/`pad` per trigger, `Tabs.Content` padding, `gap`, root `disabled`, `onValueChange`) flatten to bar-wide props and one shared `children` panel slot (the DOM per-value Content parts and their id wiring do not reach a GPUI node — `id`/`aria-controls` are not in the attribute ceiling); and GPUI has no single-edge borders, so the underline variant's `border-bottom` rule paints as a box edge around the active label rather than a clean underline. -->
<script lang="ts" module>
	export interface TabItem {
		id: string;
		label: string;
		icon?: Snippet;
		badge?: string | number;
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Size, Variant, Shape, TextSize } from '../../types.ts';

	export type TabsVariant = 'underline' | 'pill' | 'bordered';

	interface Props {
		tabs?: TabItem[];
		activeTab?: string;
		variant?: TabsVariant;
		size?: Size;
		textsize?: TextSize;
		/** Arrow-key axis (api.md Tabs.Root): horizontal = Left/Right, vertical = Up/Down. */
		orientation?: 'horizontal' | 'vertical';
		/** Wrap keyboard navigation from the last enabled trigger to the first (api.md Tabs.Root). */
		loop?: boolean;
		class?: string;
		/** Panel content for the active tab */
		children?: Snippet;
		extra?: Snippet;
	}

	let {
		tabs = [],
		activeTab = $bindable(''),
		variant = 'underline',
		size = 'h-lg',
		textsize = 'text-md',
		orientation = 'horizontal',
		loop = false,
		class: className = '',
		children,
		extra
	}: Props = $props();

	const uid = $props.id();

	$effect.pre(() => {
		if (!activeTab && tabs.length > 0) {
			const first = tabs.find((t) => !t.disabled);
			if (first) activeTab = first.id;
		}
	});

	// Roving selection along the tab list (api.md Tabs.Root activationMode=automatic).
	// GPUI has no DOM focus query to move focus between buttons, but it does deliver a
	// keystroke to the focused button, so the arrows move the *bound value* (which is
	// what the DOM control's automatic activation does too). Key names are the
	// renderer's lowercase vocabulary (`right`/`left`/`up`/`down`/`home`/`end`), with
	// the `arrow` prefix stripped, exactly like forms/Slider.svelte.
	function move(fromId: string, rawKey: string, e: { preventDefault?: () => void; stopPropagation?: () => void }) {
		let k = rawKey.toLowerCase();
		if (k.startsWith('arrow')) k = k.slice(5);
		const horiz = orientation !== 'vertical';
		const next = horiz ? 'right' : 'down';
		const prev = horiz ? 'left' : 'up';
		if (k !== next && k !== prev && k !== 'home' && k !== 'end') return;
		const enabled = tabs.filter((t) => !t.disabled).map((t) => t.id);
		if (enabled.length === 0) return;
		let target: string;
		if (k === 'home') target = enabled[0];
		else if (k === 'end') target = enabled[enabled.length - 1];
		else {
			const idx = Math.max(0, enabled.indexOf(enabled.includes(fromId) ? fromId : activeTab));
			let n = idx + (k === next ? 1 : -1);
			n = loop ? (n + enabled.length) % enabled.length : Math.max(0, Math.min(enabled.length - 1, n));
			target = enabled[n];
		}
		e.preventDefault?.();
		e.stopPropagation?.();
		if (target !== activeTab) activeTab = target;
	}

	// Selected ink per variant, applied to the inner label so the button's variant
	// colour does not override it. Underline draws its rule there too.
	const BUTTON_VARIANT: Record<TabsVariant, [Variant, Variant]> = {
		underline: ['ghost', 'ghost'],
		pill: ['secondary', 'ghost'],
		bordered: ['outline', 'ghost']
	};
	const TAB_SHAPE: Record<TabsVariant, Shape> = { pill: 'round', underline: 'rect', bordered: 'modern' };
	const rows = $derived(tabs.map((tab) => ({ tab, active: tab.id === activeTab })));
</script>

<div class="box gap-md {textsize} {className}">
	<div class="row ycenter xbetween gap-sm {variant === 'underline' ? 'bb' : ''}">
		<div class="row ycenter gap-xs" role="tablist" aria-orientation="horizontal" style="overflow: scroll; scrollbar-width: none;">
			{#each rows as row (row.tab.id)}
				<button
					id="{uid}-tab-{row.tab.id}"
					role="tab"
					testid={`tab-${row.tab.id}`}
					class="shrink-0 {BUTTON_VARIANT[variant][row.active ? 0 : 1]} {size} {TAB_SHAPE[variant]}"
					disabled={row.tab.disabled}
					aria-selected={row.active}
					aria-controls="{uid}-panel"
					tabindex={row.active ? 0 : -1}
					onclick={() => !row.tab.disabled && (activeTab = row.tab.id)}
					onkeydown={(e: { key?: string; preventDefault?: () => void; stopPropagation?: () => void }) =>
						move(row.tab.id, e.key ?? '', e)}
				>
					<div
						class="row ycenter gap-xs py-xs {variant === 'underline' && row.active ? 'bb-str' : ''} {variant === 'underline'
							? row.active
								? 'text-theme'
								: 'text-secondary'
							: row.active
								? 'text-primary'
								: 'text-secondary'}"
						style={variant === 'underline' && row.active ? 'border-bottom: 2px solid var(--theme-color, #497100);' : ''}
					>
						{#if row.tab.icon}{@render row.tab.icon()}{/if}
						<text>{row.tab.label}</text>
						{#if row.tab.badge !== undefined}<text class="px-sm mincurved text-xs text-secondary state-hover" style="padding: 1px 8px; border-radius: 3px; background-color: var(--state-hover, rgba(0, 0, 0, 0.06));">{row.tab.badge}</text>{/if}
					</div>
				</button>
			{/each}
		</div>
		{#if extra}<div class="row ycenter gap-xs shrink-0">{@render extra()}</div>{/if}
	</div>
	{#if children}
		<div id="{uid}-panel" role="tabpanel" aria-labelledby="{uid}-tab-{activeTab}" tabindex="0">
			{@render children()}
		</div>
	{/if}
</div>
