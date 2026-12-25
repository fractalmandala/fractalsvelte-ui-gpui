<!-- @component A pannable, zoomable grid canvas for node diagrams. Ported from ../fractalsvelte-ui flow/FlowRoot.svelte. Degrades: three things — (1) there is no pattern tile, so the grid is recomputed as svg <path> geometry per frame — dots become tiny filled squares and lines/crosses become strokes, all in a single currentColor read from the <svg> element's `color` (GPUI's svg engine ignores <rect>/<circle>/<line> geometry and forbids var() inside a source string, and `gridType="crosses"` collapses to plain lines); (2) a drag captures no pointer, so panning drives off the frame's own mousedown/mousemove with the content plane kept pointer-transparent (a painted or absolutely-positioned plane would otherwise occlude the gesture); (3) zoom is stepped by the control buttons only — no wheel, pinch or `+`/`-` key handler is wired (the DOM zoomStep covered all three) — and the Flow.Node/Edge/Handle parts with selection, status dots and edge strokes are not ported: the plane takes a free `children` snippet. -->
<script lang="ts">
	import type { TextSize, Shape } from '../../types.ts';
	import type { Snippet } from 'svelte';
	import Icon from '../core/Icon.svelte';
	import { klMinus, klPlus, klRotateCcw } from '../../icons/keylinestroke.ts';
	import IconButton from '../actions/IconButton.svelte';

	interface Props {
		gridType?: 'dots' | 'lines' | 'crosses';
		/** Grid pitch in canvas px at zoom 1 */
		gridSize?: number;
		zoom?: number;
		panX?: number;
		panY?: number;
		minZoom?: number;
		maxZoom?: number;
		interactive?: boolean;
		/** Box shape (width / height) */
		ratio?: '16/9' | '9/16' | '4/3' | '3/4' | '3/2' | '2/3' | '1/1';
		/** Size of the content plane, in canvas px */
		planeWidth?: number;
		planeHeight?: number;
		shape?: Shape;
		textsize?: TextSize;
		class?: string;
		children?: Snippet;
		/** Snippet drawn over the canvas, such as zoom buttons. */
		controls?: Snippet;
	}

	let {
		gridType = 'dots',
		gridSize = 24,
		zoom = $bindable(1),
		panX = $bindable(0),
		panY = $bindable(0),
		minZoom = 0.2,
		maxZoom = 2.5,
		interactive = true,
		ratio = '16/9',
		planeWidth = 1600,
		planeHeight = 1000,
		shape = 'modern',
		textsize = 'text-md',
		class: className = '',
		children,
		controls
	}: Props = $props();

	const RATIO: Record<string, number> = { '16/9': 16 / 9, '9/16': 9 / 16, '4/3': 4 / 3, '3/4': 3 / 4, '3/2': 3 / 2, '2/3': 2 / 3, '1/1': 1 };

	let dragging = $state(false);
	let lastX = 0;
	let lastY = 0;
	let frameW = $state(560);

	function layout(e: { width: number }) {
		frameW = e.width || frameW;
	}

	const frameH = $derived(frameW / RATIO[ratio]);

	function panBy(dx: number, dy: number) {
		if (!interactive) return;
		panX += dx;
		panY += dy;
	}

	function stepZoom(d: number) {
		if (!interactive) return;
		zoom = Math.max(minZoom, Math.min(maxZoom, zoom + d));
	}

	function reset() {
		if (!interactive) return;
		zoom = 1;
		panX = 0;
		panY = 0;
	}

	// The grid draws inside an svg the size of the visible frame, translated by
	// the pan and scaled by the zoom. GPUI's svg engine paints shapes in currentColor and
	// ignores <rect>/<circle>/<line> geometry, and forbids var() inside a source string, so the
	// grid is emitted as <path> geometry (dots are tiny filled squares, lines/crosses are strokes)
	// in one colour taken from the <svg> element's own `color`. It cannot pattern-tile, so the
	// pitch, pan offset and zoom are baked into the path coordinates per frame.
	const gridSource = $derived.by(() => {
		const pitch = Math.max(2, gridSize * zoom);
		const offX = ((panX % pitch) + pitch) % pitch;
		const offY = ((panY % pitch) + pitch) % pitch;
		const parts: string[] = [];
		if (gridType === 'dots') {
			for (let gx = offX; gx < frameW + pitch; gx += pitch)
				for (let gy = offY; gy < frameH + pitch; gy += pitch)
					parts.push(`<path d="M${(gx - 1).toFixed(1)} ${(gy - 1).toFixed(1)} h2 v2 h-2 Z" />`);
		} else {
			for (let gx = offX; gx < frameW + pitch; gx += pitch)
				parts.push(`<path d="M${gx.toFixed(1)} 0 V${frameH.toFixed(1)}" fill="none" stroke="currentColor" stroke-width="1" />`);
			for (let gy = offY; gy < frameH + pitch; gy += pitch)
				parts.push(`<path d="M0 ${gy.toFixed(1)} H${frameW.toFixed(1)}" fill="none" stroke="currentColor" stroke-width="1" />`);
		}
		return `<svg viewBox="0 0 ${frameW.toFixed(1)} ${frameH.toFixed(1)}">${parts.join('')}</svg>`;
	});
</script>

<div class="box gap-xs {textsize} {className}">
	<div
		class="{shape}"
		style="position: relative; width: 100%; height: {Math.round(frameH)}px; border-radius: 6px; overflow: hidden; background-color: var(--bg, #ffffff); border: 1px solid var(--border, #dedede);"
		onlayout={layout}
		onmousedown={(e) => {
			dragging = true;
			lastX = e.x;
			lastY = e.y;
		}}
		onmousemove={(e) => {
			if (!dragging) return;
			panBy(e.x - lastX, e.y - lastY);
			lastX = e.x;
			lastY = e.y;
		}}
		onmouseup={() => (dragging = false)}
		onmouseleave={() => (dragging = false)}
		hitbox="self"
	>
		<div class="absolute" style="position: absolute; inset: 0; pointer-events: none;">
			<svg source={gridSource} style="width: {Math.round(frameW)}px; height: {Math.round(frameH)}px; color: var(--border, #cfcfcf);" />
		</div>
		<!-- the content plane: pointer-transparent so the frame's own mousedown/mousemove drive the
		     pan even where a node box covers the plane (a painted/absolute child would occlude it). -->
		<div
			class="absolute"
			style="position: absolute; left: {panX}px; top: {panY}px; width: {Math.round(planeWidth * zoom)}px; height: {Math.round(planeHeight * zoom)}px; pointer-events: none;"
		>
			{#if children}{@render children()}{/if}
		</div>
		<!-- controls -->
		<div class="absolute row gap-xs" style="position: absolute; right: 8px; bottom: 8px; display: flex; gap: 4px;">
			{#if controls}
				{@render controls()}
			{:else}
				<IconButton iconVariant="secondary" size="h-sm" label="Zoom out" onclick={() => stepZoom(-0.2)}><Icon icon={klMinus} size={14} /></IconButton>
				<IconButton iconVariant="secondary" size="h-sm" label="Reset view" onclick={reset}><Icon icon={klRotateCcw} size={14} /></IconButton>
				<IconButton iconVariant="secondary" size="h-sm" label="Zoom in" onclick={() => stepZoom(0.2)}><Icon icon={klPlus} size={14} /></IconButton>
			{/if}
		</div>
	</div>
	<text class="text-xs text-muted">zoom {zoom.toFixed(1)}× · pan {Math.round(panX)}, {Math.round(panY)}</text>
</div>
