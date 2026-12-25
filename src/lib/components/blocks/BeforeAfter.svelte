<!-- @component A before/after comparison with a draggable divider; the clip-path reveal becomes two boxes: `before` fills from the left up to the divider (px width measured from onlayout), `after` fills the rest. Ported from ../fractalsvelte-ui before-after/BeforeAfterRoot.svelte. Degrades: the compound Root/Before/After/Divider/Handle parts flatten into `before`/`after` snippets plus a `labels` chip; there is no `role="slider"` handle, so the DOM arrow-key `step` nudge is gone (drag and click only, and GPUI captures no pointer — the drag ends when the mouse leaves the box); the surface height is a fixed 220px instead of the DOM `frame` aspect ladder, and the divider `thickness`, handle `size` and `ref` knobs are dropped. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Shape, TextSize } from '../../types.ts';

	interface Props {
		/** The 'before' content. */
		before?: Snippet;
		/** The 'after' content. */
		after?: Snippet;
		/** Separator position, 0–100 (%). */
		value?: number;
		disabled?: boolean;
		shape?: Shape;
		textsize?: TextSize;
		class?: string;
		labels?: { before?: string; after?: string };
	}

	let {
		before,
		after,
		value = $bindable(50),
		disabled = false,
		shape = 'modern',
		textsize = 'text-md',
		class: className = '',
		labels = {}
	}: Props = $props();

	let dragging = $state(false);
	let ox = $state(0);
	let width = $state(0);

	const RADIUS: Record<Shape, number> = { rect: 0, mincurved: 3, modern: 6, curved: 12, round: 999 };

	function fromPointer(px: number) {
		if (disabled) return;
		value = Math.max(0, Math.min(100, ((px - ox) / Math.max(1, width)) * 100));
	}

	function layout(e: { x: number; width: number }) {
		ox = e.x;
		width = e.width;
	}

	const split = $derived(Math.max(0, Math.min(100, value)));
	// GPUI only reads % in width/height, so the divider position is carried in px
	// measured from the container's own layout event.
	const at = $derived((split / 100) * width);
</script>

<div
	class="{textsize} {className}"
	style="position: relative; width: 100%; height: 220px; border-radius: {RADIUS[shape]}px; overflow: hidden; background-color: var(--state-hover, rgba(0, 0, 0, 0.06));"
	onlayout={layout}
	onclick={(e) => fromPointer(e.x)}
	onmousedown={(e) => {
		dragging = true;
		fromPointer(e.x);
	}}
	onmousemove={(e) => dragging && fromPointer(e.x)}
	onmouseup={() => (dragging = false)}
	onmouseleave={() => (dragging = false)}
	hitbox="self"
>
	{#snippet pane(snippet, atLeft)}
		<div style="position: absolute; top: 0; {atLeft ? 'left: 0' : 'right: 0'}; width: {atLeft ? at : width - at}px; height: 100%; overflow: hidden; display: flex; flex-direction: column; background-color: var(--bg-overlay, #ffffff);">
			{#if snippet}{@render snippet()}{/if}
			{#if atLeft && labels.before}
				<div class="text-xs weight-600" style="position: absolute; top: 8px; left: 8px; padding: 2px 8px; border-radius: 3px; background-color: rgba(0, 0, 0, 0.4);"><text class="text-xs weight-600 text-white">{labels.before}</text></div>
			{:else if !atLeft && labels.after}
				<div style="position: absolute; top: 8px; right: 8px; padding: 2px 8px; border-radius: 3px; background-color: rgba(0, 0, 0, 0.4);"><text class="text-xs weight-600 text-white">{labels.after}</text></div>
			{/if}
		</div>
	{/snippet}
	{@render pane(before, true)}
	{@render pane(after, false)}
	<!-- the divider rides the measured px offset; the 2px rule is the container's own
		fill, so centring the knob on it is flex work (GPUI drops `top: 50%` and transforms). -->
	<div
		style="position: absolute; top: 0; left: {at - 1}px; width: 2px; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background-color: var(--bg-overlay, #ffffff); pointer-events: none;"
	>
		<div style="width: 28px; height: 28px; border-radius: 999px; background-color: var(--bg-overlay, #ffffff); border: 1px solid var(--border, #dedede);"></div>
	</div>
</div>
