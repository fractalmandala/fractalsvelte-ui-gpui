<!-- @component A two-axis pad for dragging a point in a rectangle, like a filter XY or morph position. Ported from ../fractalsvelte-ui xypad/XYPadRoot.svelte — the pad is a drawn box; the point sits at onlayout-measured coordinates, and dragging is mouseDown/mouseMove/mouseUp. Degrades: the pad is a fixed `length` px square (GPUI flex gives an inheritable size nothing to measure, same call as the vertical Slider and Fader) and the `size` preset is accepted and ignored because `length` is what the DOM `--size` resolves to here; a drag that leaves the pad ends at the border (no pointer capture); the DOM snap-on-release grid arrives on each pointer commit since GPUI has no separate release measurement; `yOrigin`, `showValue`/`formatValue` (no readout row), `onValueCommit`, `tone`, `ref` and the part snippets are not ported (flat single-component port); `aria-valuemin`/`aria-valuemax`/`aria-valuenow`/`aria-disabled` are outside the renderer's attribute ceiling (AGENTS.md), so both axes ride `aria-valuetext`; keyboard stepping uses the renderer's real key vocabulary (`right`/`left`/`up`/`down`/`pageup`/`pagedown`/`home`/`end`, DOM spellings tolerated), moving x with Left/Right and y with the vertical keys like the DOM root. The earlier `onchchange` prop was a doubled-letter typo of the canonical `onValueChange` (fractalsvelte-ui xypad/api.md); `onchchange` is still accepted as a deprecated alias so pre-fix callers keep working. -->
<script lang="ts">
	import type { Size, TextSize } from '../../types.ts';

	interface Props {
		/** 0–1 per axis; 0,0 is the bottom-left corner. */
		x?: number;
		y?: number;
		/** Normalized increment the arrow keys move by (the DOM `step`, default 0.05). */
		step?: number;
		/** Snap the released point to a grid of 1/divisions per axis (0 = free). */
		divisions?: number;
		disabled?: boolean;
		size?: Size;
		/** Pad size in px. */
		length?: number;
		label?: string;
		textsize?: TextSize;
		onValueChange?: (position: { x: number; y: number }) => void;
		/** Deprecated misspelled alias of `onValueChange` (this port's original typo); use `onValueChange`. */
		onchchange?: (position: { x: number; y: number }) => void;
		class?: string;
	}

	let {
		x = $bindable(0.5),
		y = $bindable(0.5),
		step = 0.05,
		divisions = 0,
		disabled = false,
		size = 'h-lg',
		length = 160,
		label,
		textsize = 'text-md',
		onValueChange,
		onchchange,
		class: className = ''
	}: Props = $props();

	let dragging = $state(false);
	let originX = $state(0);
	let originY = $state(0);
	let padLen = $state(160);

	const snap = (v: number) => (divisions > 0 ? Math.round(v * divisions) / divisions : v);

	const r = 9;
	const norm = (v: number) => Number(snap(Math.max(0, Math.min(1, v))).toFixed(4));

	function setPoint(nx: number, ny: number) {
		x = norm(nx);
		y = norm(ny);
		(onValueChange ?? onchchange)?.({ x, y });
	}

	// The point is drawn inset by `r` from every edge (`pointAt`), so the pointer maths has to divide by
	// the travel, not the box: without the inset the point lagged the cursor by up to `r` px and could
	// never be parked under it (the DOM root's `positioning: contain`, and this package's own Slider).
	function fromPointer(px: number, py: number) {
		if (disabled) return;
		const travel = Math.max(1, padLen - r * 2);
		setPoint((px - originX - r) / travel, (originY + padLen - py - r) / travel);
	}

	// The DOM root steps one axis per key (xypad/XYPadRoot.svelte handleKeydown): Left/Right move x,
	// Up/Down/PageUp/PageDown move y, Home/End jump to the corners. The renderer spells the keys
	// lowercase with the `arrow` prefix stripped (gpuix-fractalsvelte/src/dom.ts key_name), so `right`
	// is live and `ArrowRight` would be silently dead; both shapes are accepted.
	function onkeydown(e: { key: string; preventDefault: () => void }) {
		if (disabled) return;
		let k = e.key.toLowerCase();
		if (k.startsWith('arrow')) k = k.slice(5);
		const coarse = step * 10;
		const map: Record<string, [number, number]> = {
			right: [x + step, y],
			left: [x - step, y],
			up: [x, y + step],
			down: [x, y - step],
			pageup: [x, y + coarse],
			pagedown: [x, y - coarse],
			home: [0, 0],
			end: [1, 1]
		};
		if (!(k in map)) return;
		e.preventDefault();
		setPoint(map[k][0], map[k][1]);
	}

	function layout(e: { x: number; y: number; width: number; height: number }) {
		originX = e.x;
		originY = e.y;
		padLen = e.width || padLen;
	}

	const pointAt = $derived(r + Math.max(0, Math.min(1, x)) * Math.max(0, padLen - r * 2));
	const pointY = $derived(r + (1 - Math.max(0, Math.min(1, y))) * Math.max(0, padLen - r * 2));
	const pad = $derived(length);
</script>

<div class="box gap-xs {textsize} {className}">
	{#if label}<text class="text-sm weight-500 text-secondary">{label}</text>{/if}
	<div
		class="pointer {disabled ? 'disabled' : ''}"
		style="position: relative; width: {pad}px; height: {pad}px; border-radius: 6px; background-color: var(--bg-input, #f2f2f2); border: 1px solid var(--border, #dedede); overflow: hidden;"
		role="slider"
		tabindex={disabled ? undefined : 0}
		aria-label={label ?? 'XY pad'}
		aria-valuetext={`${Math.round(x * 100)}%, ${Math.round(y * 100)}%`}
		onlayout={layout}
		onkeydown={onkeydown}
		onclick={(e) => fromPointer(e.x, e.y)}
		onmousedown={(e) => {
			dragging = true;
			fromPointer(e.x, e.y);
		}}
		onmousemove={(e) => dragging && fromPointer(e.x, e.y)}
		onmouseup={() => (dragging = false)}
		onmouseleave={() => (dragging = false)}
		hitbox="self"
	>
		<!-- the crosshair through the point -->
		<div style="position: absolute; left: {Math.round(pointAt)}px; top: 0; width: 1px; height: 100%; background-color: var(--border, #dedede);"></div>
		<div style="position: absolute; top: {Math.round(pointY)}px; left: 0; height: 1px; width: 100%; background-color: var(--border, #dedede);"></div>
		<!-- the point -->
		<div style="position: absolute; left: {Math.round(pointAt - r)}px; top: {Math.round(pointY - r)}px; width: {r * 2}px; height: {r * 2}px; border-radius: 999px; background-color: var(--theme-color, #497100); border: 2px solid var(--bg-overlay, #ffffff);"></div>
	</div>
</div>
