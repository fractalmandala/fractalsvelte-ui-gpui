<!-- @component A top bar with brand, centre and actions slots, optionally sticky. Ported from ../fractalsvelte-ui header/HeaderRoot.svelte (Root + Leading/Title/Trailing flattened to three snippets). Degrades: `sticky` pins nothing — GPUI has no sticky layout, so the prop only swaps the 64px `.app-header` treatment for a plain padded row; `children` render only while all three slots are empty, so mixing them drops the children silently; the DOM root's `surface`, `size`, `gap`, `pad`, `align`, `label` and `ref` props are absent and the three parts keep none of their own props (fill, gap and padding are fixed in the class list). -->
<script lang="ts">
	import type { TextSize } from '../../types.ts';
	import type { Snippet } from 'svelte';

	interface Props {
		/** App-header treatment (64px tall row); off is a plain padded row. */
		sticky?: boolean;
		bordered?: boolean;
		textsize?: TextSize;
		class?: string;
		brand?: Snippet;
		center?: Snippet;
		actions?: Snippet;
		children?: Snippet;
	}

	let {
		sticky = true,
		bordered = true,
		textsize = 'text-md',
		class: className = '',
		brand,
		center,
		actions,
		children
	}: Props = $props();
</script>

<div role="banner"
	class="{sticky ? 'app-header' : 'px-lg py-sm'} row ycenter xbetween gap-md bg-surface {bordered ? 'bb' : ''} {textsize} {className}"
	style="position: relative;"
>
	{#if brand}<div class="row ycenter gap-sm shrink-0">{@render brand()}</div>{/if}
	{#if center}<div class="row ycenter xcenter gap-sm grow min0">{@render center()}</div>{/if}
	{#if actions}<div class="row ycenter xright gap-xs shrink-0">{@render actions()}</div>{/if}
	{#if children && !brand && !center && !actions}{@render children()}{/if}
</div>
