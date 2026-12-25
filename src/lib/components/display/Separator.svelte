<!-- @component Horizontal or vertical divider rule with an optional centered label. Degrades: the DOM `decorative`, `size` and `orientation` vocabulary is not mirrored (`vertical` replaces `orientation`, `decorative` is dropped); `border-dashed` collapses to the solid rule — GPUI shapes no dashed edges; the label's `ls-wide-xl` tracking and upcasing do not paint (no letter-spacing or text-transform); the line is a border-classed div, GPUI having no single-edge borders. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Border, TextSize } from '../../types.ts';

	interface Props {
		/** Optional text label centered along the divider line. */
		label?: string;
		/** Vertical orientation instead of default horizontal. */
		vertical?: boolean;
		border?: Border;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
	}

	let {
		label,
		vertical = false,
		border = 'border',
		textsize = 'text-sm',
		class: className = '',
		children
	}: Props = $props();

	const hasLabel = $derived(Boolean(label || children));

	// The line is one edge of an otherwise empty box, in the weight the border prop asks for.
	const LINE: Record<string, string> = {
		border: 'bt',
		'border-strong': 'bt-str',
		'border-subtle': 'bt-sub',
		'border-dashed': 'bt',
		'border-none': ''
	};
</script>

{#if vertical}
	<div role="separator" aria-orientation="vertical" class="hfull mx-sm {LINE[border].replace('bt', 'bl')} {className}"></div>
{:else if hasLabel}
	<div role="separator" aria-orientation="horizontal" class="row ycenter gap-md wfull my-sm {textsize} {className}">
		<div class="grow {LINE[border]}"></div>
		<text class="shrink-0 text-xs weight-500 ls-wide-xl text-secondary">
			{#if children}{@render children()}{:else}{label}{/if}
		</text>
		<div class="grow {LINE[border]}"></div>
	</div>
{:else}
	<div role="separator" aria-orientation="horizontal" class="wfull my-sm {LINE[border]} {className}"></div>
{/if}
