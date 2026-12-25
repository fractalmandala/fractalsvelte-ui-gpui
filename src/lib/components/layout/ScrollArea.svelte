<!-- @component Scrollable region with a native-dragged thumb. Ported from ../fractalsvelte-ui scroll-area/ (ScrollArea.Root/Viewport/Scrollbar/Thumb/Corner compound) — the five DOM parts collapse into one flat component because the fork's own Scroller primitive (gpuix-fractalsvelte/components/Scroller.svelte) owns viewport clipping, wheel/trackpad scrolling, and draws+drags the thumb itself; Scrollbar/Thumb/Corner therefore survive only as styling/behaviour knobs, never as rendered elements.
Divergences from the DOM edition (deliberate, per AGENTS.md):
- `type` and `scrollHideDelay` are accepted and degraded: GPUI's thumb has no fade/hover-hide state, so 'hover'/'scroll'/'auto' all render the same primitive thumb (visible while the content overflows, gone when it does not). `always` additionally mounts the flat `.fsui-scrollarea-track` channel (ports/ScrollArea.css), the closest GPUI gets to a bar that stays on screen. Same precedent as ignored `shadow` props.
- `scrollbars` collapses the two Scrollbar parts: 'never' drops the Scroller for a plain clipped box (the primitive's scroll={false} mode flex-squashes its children instead of overflowing them); 'vertical'/'both' scroll vertically; 'horizontal' degrades to vertical — the Scroller primitive is a single-axis vertical column, GPUI has no horizontal overflow scroll here.
- `dir` is accepted and degraded: the thumb gutter is hardcoded to the right edge by the primitive.
- `forceMount` is accepted and ignored: the thumb mounts exactly when content overflows.
- `child` escape-hatch snippets (Root/Scrollbar/Thumb/Corner) are accepted and ignored: they forwarded bits-ui internals that do not exist here.
- `ref` hands back the root ShadowNode instead of an HTMLElement.
- Sizing: the DOM root relied on `relative overflow-hidden` + consumer classes; GPUI needs a bounded box to clip, so `height`/`maxHeight` px props are added (px geometry inline is the AGENTS-sanctioned exception); consumer classes (`grow hmin0`, `h-lg`) also work.
- The DOM Viewport's `full` class maps to the primitive's own fill. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';

	/** When the custom scrollbars fade in. DOM `ScrollArea.Root` type; degraded (no fade states on GPUI). */
	export type ScrollAreaType = 'hover' | 'scroll' | 'auto' | 'always';
	/** Which scrollbar axes exist. Collapses the DOM Scrollbar parts; GPUI only ever draws the vertical one. */
	export type ScrollAreaScrollbars = 'both' | 'vertical' | 'horizontal' | 'never';
	/** Scrollbar track orientation from the DOM Scrollbar part; GPUI's single axis is always vertical. */
	export type ScrollAreaOrientation = 'vertical' | 'horizontal';

	export interface ScrollAreaProps {
		type?: ScrollAreaType;
		/** ms before hidden scrollbars fade out. Accepted and ignored (GPUI thumb has no fade). */
		scrollHideDelay?: number;
		/** Reading direction. Accepted and degraded: the thumb gutter stays on the right. */
		dir?: 'ltr' | 'rtl';
		scrollbars?: ScrollAreaScrollbars;
		orientation?: ScrollAreaOrientation;
		/** Accepted and ignored: the primitive mounts its thumb exactly on overflow. */
		forceMount?: boolean;
		/** Fixed viewport height in px (GPUI needs a bounded box to clip; prefer this or a height class). */
		height?: number;
		/** Max viewport height in px; content shorter than this does not scroll. */
		maxHeight?: number;
		/** Row gap in px between viewport children (Scroller passthrough; replaces DOM viewport content classes). */
		gap?: number;
		/** CSS padding shorthand for the scrollable content (Scroller passthrough). */
		pad?: string;
		/** Bindable root handle: the ShadowNode of the scroll-area container, not an HTMLElement. */
		ref?: unknown;
		class?: string;
		/** Scrollable body content (the DOM Root + Viewport children merged). */
		children?: Snippet;
		/** Accepted and ignored: the DOM escape hatch forwarded bits-ui internals GPUI has no analogue for. */
		child?: Snippet<[{ props: Record<string, unknown> }]>;
		/** Passed to the Scroller primitive's nodes (`<id>` / `<id>-thumb`) for test anchoring. */
		testid?: string | null;
	}

	let {
		type = 'hover',
		scrollHideDelay = 600,
		dir = 'ltr',
		scrollbars = 'both',
		orientation = 'vertical',
		forceMount = false,
		height,
		maxHeight,
		gap = 8,
		pad = '0',
		ref = $bindable(null),
		class: className = '',
		children,
		child,
		testid = null
	}: ScrollAreaProps = $props();

	// `scrollbars === 'never'` is the only value the primitive cannot serve honestly: its
	// scroll={false} mode flex-squashes children (.content.fixed) instead of overflowing them,
	// so a never area is a plain clipped box. 'horizontal' scrolls vertically instead (GPUI has
	// no horizontal axis here); the other values differ only in the styling knobs above.
	const scrolling = $derived(scrollbars !== 'never');
	const geometry = $derived([height ? `height: ${height}px` : '', maxHeight ? `max-height: ${maxHeight}px` : ''].filter(Boolean).join('; '));
</script>

<div
	class="relative overflow-hidden {className}"
	style={geometry || undefined}
	testId={testid ?? undefined}
	{@attach (node) => (ref = node)}
>
	{#if type === 'always' && scrollbars !== 'never'}
		<div class="fsui-scrollarea-track" testId="fsui-scrollarea-track"></div>
	{/if}
	{#if scrolling}
		<Scroller scroll {gap} {pad} testid={testid}>
			{@render children?.()}
		</Scroller>
	{:else}
		<!-- The never viewport is the root div itself (testid lands there); the content box only keeps
		     natural size so children overflow-and-clip instead of flex-squashing. -->
		<div class="box shrink-0" style="gap: {gap}px; padding: {pad};">
			{@render children?.()}
		</div>
	{/if}
</div>
