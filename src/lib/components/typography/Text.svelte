<!-- @component Polymorphic typography primitive supporting tone colors, weights, and truncation. Ported from ../fractalsvelte-ui text/TextRoot.svelte. Degrades: `as` (span/p/div/small), `textColor` and `ref` are not props here at all — GPUI has no inline text nodes, so every run is its own `<text>` element and cannot sit inside a surrounding paragraph; the four message tones land as the flat `text-info/success/warning/danger` classes instead of the DOM recipes. `truncate` does work: whiteSpace, overflow and textOverflow all survive the renderer. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { TextSize, Weight } from '../../types.ts';

	type TextTone = 'default' | 'secondary' | 'muted' | 'themed' | 'info' | 'success' | 'warning' | 'danger';

	interface Props {
		/** Semantic text tone color. */
		tone?: TextTone;
		textsize?: TextSize;
		weight?: Weight;
		/** Monospace code font family. */
		mono?: boolean;
		/** Single-line text truncation with ellipsis. */
		truncate?: boolean;
		onclick?: (e: MouseEvent) => void;
		class?: string;
		children?: Snippet;
	}

	let {
		tone = 'default',
		textsize = 'text-md',
		weight,
		mono = false,
		truncate = false,
		onclick,
		class: className = '',
		children
	}: Props = $props();

	const toneMap: Record<TextTone, string> = {
		default: 'text-primary',
		secondary: 'text-secondary',
		muted: 'text-muted',
		themed: 'text-theme',
		info: 'text-info',
		success: 'text-success',
		warning: 'text-warning',
		danger: 'text-danger'
	};
</script>

<text
	class="lh16 {toneMap[tone]} {textsize} {weight ?? ''} {mono ? 'font-mono' : ''} {truncate ? 'truncate' : ''} {className}"
	hitbox={onclick ? 'self' : undefined}
	onclick={onclick}
>
	{@render children?.()}
</text>
