<!-- @component A small label for status or counts, with optional leading dot. Degrades: the DOM badge/ contract's `variant`/`tone`/`surface`/`textColor` rungs are not mirrored — this flat port tints only through the `message` class; `ref` is dropped; the dot is a fixed 6px box rather than a scalable inline SVG circle, so it does not track `textsize`. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Message, Size, Shape, TextSize } from '../../types.ts';

	interface Props {
		message?: Message;
		size?: Size;
		shape?: Shape;
		/** Leading status dot */
		dot?: boolean;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
	}

	let {
		message = 'success',
		size = 'h-md',
		shape = 'modern',
		dot = false,
		textsize = 'text-sm',
		class: className = '',
		children
	}: Props = $props();
</script>

<div class="badge row ycenter gap-xs shrink-0 msg {message} {size} {shape} {textsize} {className}">
	{#if dot}
		<div class="shrink-0" style="width: 6px; height: 6px; border-radius: 999px; background-color: currentColor;"></div>
	{/if}
	{@render children?.()}
</div>
