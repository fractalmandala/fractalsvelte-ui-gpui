<!-- @component A two-state toggle button (a GPUI `<button>`: role button, tab stop, Enter/Space activation). Ported from ../fractalsvelte-ui toggle/ToggleRoot.svelte — GPUI has no native toggle input and no aria-pressed field, so the pressed state is drawn: the canonical `.selected` variant finish paints it (component-props.css), a `pressed` marker class rides the button, and `onPressedChange` hands it back (the Switch/Checkbox precedent). DOM `ref` targets an HTMLElement and is dropped; the DOM `child` escape hatch replaces the button element itself and has no GPUI counterpart, so it is accepted and ignored. `iconOnly` rides the ported `.square` rule (ports/Toggle.css) plus inline px width, since GPUI has no em and the canonical rule is aspect-ratio-only. Degrades: bits Toggle's `aria-pressed` never reaches the node (the attribute ceiling lists no aria-pressed and no data-*, so the pressed state travels only as the `selected`/`pressed` classes and the callback), and there is no form name/value/required submission; the canonical `press`/`focus-ring`/`spring` affordances are box-shadow/transform pseudo-states GPUI cannot paint, so pressed feedback is the flat variant finish alone. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Shape, Size, TextSize, Variant } from '../../types.ts';

	/** Status colour overriding the variant fill; the DOM TONES list. */
	export type ToggleTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
	/** The DOM toggle's variant list: the button variants plus the tone names. */
	export type ToggleVariant = Variant | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
	/** GPUI's Size union plus the two XL steps the DOM toggle API accepts. */
	export type ToggleSize = Size | 'h-2xl' | 'h-3xl';

	export interface ToggleProps {
		/** Pressed state. `$bindable`; unbound, the click still flips it locally and reports via `onPressedChange`. */
		pressed?: boolean;
		/** Prevents pressing and dims the toggle. */
		disabled?: boolean;
		/** Called with the new pressed state (DOM `onPressedChange`). */
		onPressedChange?: (pressed: boolean) => void;
		/** Fill and border style; DOM default `outline`. */
		variant?: ToggleVariant;
		/** Height step; DOM default `h-lg`. */
		size?: ToggleSize;
		/** Corner radius preset; DOM default `modern`. */
		shape?: Shape;
		/** Status colour overriding `variant` when set; rides the `tone-x` soft-fill ports (ports/ToggleGroup.css). */
		tone?: ToggleTone;
		/** Padding class (e.g. `pad-md`); DOM default `px-md`, omitted when `iconOnly`. */
		pad?: string;
		/** Gap class between icon and label; DOM default `gap-sm`. */
		gap?: string;
		/** Label font size step; DOM default `text-md`. */
		textSize?: TextSize;
		/** Explicit label colour class (`text-*`), overriding the variant ink. */
		textColor?: string;
		/** Compact square icon button. */
		iconOnly?: boolean;
		/** No GPUI element to hold; accepted for source compatibility and ignored. */
		child?: unknown;
		/** Extra classes, added last (Fractalstyler `class`). */
		class?: string;
		/** Label/icon content; the DOM snippet receives `{ pressed }`. */
		children?: Snippet<[{ pressed: boolean }]>;
	}

	// The `square` class carries aspect-ratio, but icon-only needs a concrete
	// inline width too (GPUI's em-free geometry exception, per Switch/Checkbox):
	// px per height step, read off the vendored `--h-*` tokens in shapes-sizes.css.
	const ICON_W: Record<ToggleSize, number> = {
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
		pressed = $bindable(false),
		disabled = false,
		onPressedChange,
		variant = 'outline',
		size = 'h-lg',
		shape = 'modern',
		tone,
		pad,
		gap = 'gap-sm',
		textSize = 'text-md',
		textColor,
		iconOnly = false,
		child,
		class: className = '',
		children
	}: ToggleProps = $props();

	const classes = $derived(
		`button weight-500 ${tone ? `tone-${tone}` : variant} ${size} ${shape} ${textSize} ${gap}${
			iconOnly ? ' square shrink-0' : ` ${pad ?? 'px-md'}`
		}${textColor ? ` ${textColor}` : ''}${pressed ? ' selected pressed' : ''}${
			disabled ? ' disabled' : ''
		} ${className}`
	);

	function press() {
		if (disabled) return;
		pressed = !pressed;
		onPressedChange?.(pressed);
	}
</script>

<button
	type="button"
	disabled={disabled}
	onclick={disabled ? undefined : press}
	class={classes}
	style={iconOnly ? `width: ${ICON_W[size] ?? 32}px;` : ''}
>
	{#if children}{@render children({ pressed })}{/if}
</button>
