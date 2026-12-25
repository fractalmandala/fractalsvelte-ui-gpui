<!-- @component A label chip, optionally removable, filled with or coloured by a surface, theme or message colour. Degrades: the DOM Root+Item+Group contract (`selectable`/`selected`/`onSelectedChange`, `count`, `heading`, `wrap`, `disabled`, `onclick`, `leading`/`trailing`) is not ported — one chip per component; the fill rides an inline `var()` because GPUI resolves custom properties from the palette, not an ancestor, so `style:--tag-color` cannot carry it and the inline style beats `.tag.text-only`; ink comes from a lightness heuristic, not the DOM `tone`. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import CloseButton from '../actions/CloseButton.svelte';
	import type { IconNode } from '../../icons/types.ts';
	import type { Size, Shape, Surface, ThemeColor, Message, TextSize } from '../../types.ts';

	export type TagColor = Surface | ThemeColor | Message;

	interface Props {
		/** Fill colour, or the text colour when `textOnly` is set. */
		variant?: TagColor;
		/** Colours the text and icon instead of the background. */
		textOnly?: boolean;
		size?: Size;
		shape?: Shape;
		removable?: boolean;
		removeLabel?: string;
		onremove?: (event: MouseEvent) => void;
		icon?: IconNode;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
	}

	let {
		variant = 'theme-color',
		textOnly = false,
		size = 'h-sm',
		shape = 'mincurved',
		removable = false,
		removeLabel = 'Remove tag',
		onremove,
		icon,
		textsize = 'text-md',
		class: className = '',
		children
	}: Props = $props();

	// Surface and state fills can be light or dark depending on the token and mode, so their ink is
	// picked from the fill's lightness; theme and message fills take white.
	const ink = $derived(
		variant.startsWith('bg-') || variant.startsWith('state-') ? 'text-primary' : 'text-white'
	);

	function handleRemove(event: MouseEvent) {
		event.stopPropagation();
		onremove?.(event);
	}

	// GPUI resolves var() from the palette rather than from an ancestor, so the chip colour has to be
	// an inline style — and an inline style beats the sheet's `.tag.text-only` rule. In textOnly mode
	// the colour therefore moves to `color` here and the fill is cleared explicitly.
	const boxStyle = $derived(
		textOnly
			? `background-color: transparent; color: var(--${variant}, var(--theme-color, #497100));`
			: `background-color: var(--${variant}, transparent);`
	);
</script>

<div
	class="tag row ycenter gap-xs shrink-0 {size} {shape} {textOnly ? 'text-only' : ink} {textsize} {className}"
	style={boxStyle}
>
	{#if icon}<Icon {icon} />{/if}
	{@render children?.()}
	{#if removable}
		<CloseButton label={removeLabel} size="h-sm" onclick={handleRemove} />
	{/if}
</div>
