<!-- @component A group of toggle buttons in single- or multiple-select mode. Ported from ../fractalsvelte-ui toggle-group/ (ToggleGroupRoot + ToggleGroupItem compound) — flat-component convention: the DOM `ToggleGroup.Item` children collapse into an `items` array prop (the Tabs/SegmentedControl precedent), each item carrying the DOM item's visual props. GPUI has no roving tabindex model: every item is an ordinary button tab stop and arrow keys do not move focus, so `rovingFocus` and `loop` are accepted and ignored (documented divergence, same call as Tabs/SegmentedControl). Pressed items are drawn with the canonical `.selected` variant finish plus a `pressed` marker class (GPUI has no aria-pressed field); state is handed to the caller through `value`/`onValueChange` and the `$bindable` value. Degrades: `rovingFocus`/`loop` arrow navigation — every item is its own tab stop and the only keyboard path is the renderer's Enter/Space click synthesis on each button; `aria-pressed` (not in the attribute ceiling, nor any `data-*`) so pressed state travels as the `selected`/`pressed` classes alone; the DOM items' `ref`/`child`/`children` parts collapse into the `items` data plus the `item` snippet; no form submission or required-group semantics behind `type`. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Shape, Size, TextSize, Variant } from '../../types.ts';

	/** Mirrors the DOM ToggleGroup.Item prop list (minus `ref`/`child`/`children`, flattened here). */
	export interface ToggleGroupItemData {
		/** Unique value tracked in the group's `value`. */
		value: string;
		/** Label text (replaces the DOM children snippet). */
		label?: string;
		/** Optional leading icon snippet. */
		icon?: Snippet;
		/** Disables pressing this item only. */
		disabled?: boolean;
		/** Fill and border style; DOM default `outline`. */
		variant?: Variant | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
		/** Height step; DOM default `h-lg`. */
		size?: Size | 'h-2xl' | 'h-3xl';
		/** Corner radius preset; DOM default `modern`. */
		shape?: Shape;
		/** Status colour overriding `variant` when set; rides the `tone-x` soft-fill ports (ports/ToggleGroup.css). */
		tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
		/** Padding class (e.g. `pad-md`); DOM default `px-md`, omitted when `iconOnly`. */
		pad?: string;
		/** Gap class between icon and label inside the item; DOM default `gap-sm`. */
		gap?: string;
		/** Label font size step; DOM default `text-md`. */
		textSize?: TextSize;
		/** Explicit label colour class (`text-*`). */
		textColor?: string;
		/** Compact square icon button; px width comes from the vendored `--h-*` ramp. */
		iconOnly?: boolean;
		/** Extra classes, added last. */
		class?: string;
	}

	export type ToggleGroupType = 'single' | 'multiple';
</script>

<script lang="ts">
	import type { Orientation } from '../../types.ts';

	export interface ToggleGroupProps {
		/** Required mode: one active item (`single`) or many (`multiple`). */
		type?: ToggleGroupType;
		/** Bindable active value (`single`) or array of active values (`multiple`); DOM defaults `''` / `[]`. */
		value?: string | string[];
		/** Layout direction; DOM default `horizontal`. Arrow-key navigation is dropped (no roving focus on GPUI). */
		orientation?: Orientation;
		/** Gap class between items; DOM default `gap-sm`. */
		gap?: string;
		/** Disables every item in the group. */
		disabled?: boolean;
		/** Unportable on GPUI (no roving focus); accepted and ignored. */
		loop?: boolean;
		/** Unportable on GPUI (single-tab-stop arrow navigation does not exist); accepted and ignored. */
		rovingFocus?: boolean;
		/** Called with the new value (`single`) or array (`multiple`); DOM `onValueChange`. */
		onValueChange?: (value: string | string[]) => void;
		/** The items replacing the DOM `ToggleGroup.Item` children. */
		items?: ToggleGroupItemData[];
		/** Escape hatch snippet per item (stands in for the DOM item children). */
		item?: Snippet<[{ item: ToggleGroupItemData; pressed: boolean }]>;
		/** Extra classes, added last. */
		class?: string;
	}

	// Inline px width for iconOnly items (GPUI has no em; the canonical
	// `.square` is aspect-ratio-only). Values read off shapes-sizes.css `--h-*`.
	const ICON_W: Record<string, number> = {
		'h-xs': 12,
		'h-sm': 16,
		'h-md': 20,
		'h-bs': 27,
		'h-lg': 32,
		'h-xl': 40,
		'h-2xl': 48,
		'h-3xl': 64
	};

	let {
		type = 'single',
		value = $bindable(''),
		orientation = 'horizontal',
		gap = 'gap-sm',
		disabled = false,
		loop = true,
		rovingFocus = true,
		onValueChange,
		items = [],
		item: itemSnippet,
		class: className = ''
	}: ToggleGroupProps = $props();

	// A bare '' passed into a `multiple` group behaves as [].
	const pressedSet = $derived(
		type === 'multiple' ? new Set(Array.isArray(value) ? value : []) : null
	);
	const isPressed = (v: string) => (pressedSet ? pressedSet.has(v) : value === v);

	function press(item: ToggleGroupItemData) {
		if (disabled || item.disabled) return;
		if (type === 'multiple') {
			const current = Array.isArray(value) ? value : [];
			const next = current.includes(item.value)
				? current.filter((v) => v !== item.value)
				: [...current, item.value];
			value = next;
			onValueChange?.(next);
		} else {
			const next = value === item.value ? '' : item.value;
			value = next;
			onValueChange?.(next);
		}
	}

	function itemClasses(it: ToggleGroupItemData, pressed: boolean) {
		const size = it.size ?? 'h-lg';
		return `button weight-500 ${it.tone ? `tone-${it.tone}` : (it.variant ?? 'outline')} ${size} ${
			it.shape ?? 'modern'
		} ${it.textSize ?? 'text-md'} ${it.gap ?? 'gap-sm'}${
			it.iconOnly ? ' square shrink-0' : ` ${it.pad ?? 'px-md'}`
		}${it.textColor ? ` ${it.textColor}` : ''}${pressed ? ' selected pressed' : ''}${
			disabled || it.disabled ? ' disabled' : ''
		} ${it.class ?? ''}`;
	}
</script>

<div
	role="group"
	class="{orientation === 'vertical' ? 'box' : 'row wrap'} {gap} {className}"
>
	{#each items as it (it.value)}
		<button
			type="button"
			disabled={disabled || it.disabled}
			onclick={disabled || it.disabled ? undefined : () => press(it)}
			class={itemClasses(it, isPressed(it.value))}
			style={it.iconOnly ? `width: ${ICON_W[it.size ?? 'h-lg'] ?? 32}px;` : ''}
		>
			{#if itemSnippet}
				{@render itemSnippet({ item: it, pressed: isPressed(it.value) })}
			{:else}
				{#if it.icon}<div class="row ycenter shrink-0">{@render it.icon()}</div>{/if}
				{#if it.label}<text>{it.label}</text>{/if}
			{/if}
		</button>
	{/each}
</div>
