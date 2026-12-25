<!-- @component Locked aspect-ratio box for media, from an arbitrary numeric ratio.
     Degrades: `ref` and the `child` escape-hatch snippet are accepted and ignored; the
     bits-ui wrapper + absolutely-positioned inner box collapse into a single box; and the
     ratio resolves against width only, so against an ancestor with no resolved width the
     box collapses unless the caller hands an explicit px width.
     Ported from ../fractalsvelte-ui aspect-ratio/AspectRatioRoot.svelte
     — the DOM version delegated the ratio math to bits-ui's AspectRatio, which
     wraps children in an absolutely-positioned inner box; here the canonical
     class list (`overflow-hidden bg-panel border-subtle` + shape) is painted on
     the ratio box itself and `children` render directly in it (one box instead
     of wrapper + absolute child — GPUI gains nothing from the extra layer).
     `ref` and the `child` escape-hatch snippet are accepted and ignored
     (GPUI has no element refs; there is no custom element to swap).

     Sizing: the ratio is arbitrary, so it is per-instance geometry — an
     inline `aspect-ratio: {ratio}` (renderer: style.ts coerces it to the
     GPUI aspectRatio field; same precedent as blocks/Video.svelte) on a
     `wfull` box, i.e. the ratio resolves against the width. The ancestor
     chain must deliver a resolved width (px or 100% down to here); against
     an unconstrained parent the box collapses and callers must pass an
     explicit px width from their own wrapper. -->
<script lang="ts" module>
	export type AspectRatioShape = 'rect' | 'mincurved' | 'modern' | 'curved';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	export interface AspectRatioProps {
		/** Target width-to-height proportion of the box. */
		ratio?: number;
		/** Corner radius preset of the frame. */
		shape?: AspectRatioShape;
		/** DOM contract: bindable element ref. GPUI has none — accepted and ignored. */
		ref?: unknown;
		class?: string;
		/** GPUI test hook (renderer convention, not a DOM prop). */
		testid?: string;
		/** DOM contract: custom aspect-ratio element escape hatch — ignored (single box here). */
		child?: Snippet;
		/** Media or layout content sized inside the locked aspect frame. */
		children?: Snippet;
	}

	let {
		ratio = 1,
		shape = 'modern',
		class: className = '',
		testid,
		children,
		// NB: DOM `ref` and `child` are intentionally not destructured — they are
		// swallowed by `domRest` and never read (GPUI has no element refs, and this
		// port is a single box with no custom element to swap).
		...domRest
	}: AspectRatioProps = $props();

	// A non-positive ratio is no ratio; fall back to the default instead of
	// handing the renderer a zero/NaN aspect field.
	const safeRatio = $derived(Number.isFinite(ratio) && ratio > 0 ? ratio : 1);
</script>

<div {testid} class="wfull overflow-hidden bg-panel border-subtle {shape} {className}" style="aspect-ratio: {safeRatio};">
	{@render children?.()}
</div>
