<!-- @component A two-thumb range slider. Ported from ../fractalsvelte-ui range-slider/RangeSliderRoot.svelte — the SVG track becomes drawn boxes (see Slider); the two thumbs drag independently, and the fills clamp so they never cross. Degrades (same as Slider): a vertical track measures a fixed 160 px (GPUI flex has no inheritable track height); message-toned and disabled fills ride inline `var()` colours (no bg-success/bg-warning/bg-danger utilities, text-* on an empty box paints nothing); keyboard stepping uses the renderer's key vocabulary (right/up/left/down/pageup/pagedown/home/end — dom.ts key_name strips the arrow prefix) and steps the last touched thumb, defaulting to the lower one on a fresh tab focus; the DOM `orientation` prop is ported as `direction`; a drag that leaves the track ends at the border (no pointer capture), and the click the release also emits is ignored so a drag cannot yank the thumb it did not grab (the DOM root listens to pointerdown/pointerup only and has no click path). -->
<script lang="ts">
	import type { MessageText, Size, TextSize } from '../../types.ts';

	interface Props {
		/** The lower thumb; bind both to keep them ordered. */
		from?: number;
		/** The upper thumb. */
		to?: number;
		min?: number;
		max?: number;
		step?: number;
		label?: string;
		description?: string;
		showValue?: boolean;
		formatValue?: (val: number) => string;
		tone?: MessageText;
		/** Thumb diameter / track thickness */
		size?: Size;
		direction?: 'horizontal' | 'vertical';
		disabled?: boolean;
		id?: string;
		textsize?: TextSize;
		onchange?: (range: { from: number; to: number }) => void;
		class?: string;
	}

	let {
		from = $bindable(0),
		to = $bindable(100),
		min = 0,
		max = 100,
		step = 1,
		label,
		description,
		showValue = false,
		formatValue = (v: number) => String(v),
		tone,
		size = 'h-sm',
		direction = 'horizontal',
		disabled = false,
		id,
		textsize = 'text-md',
		onchange,
		class: className = ''
	}: Props = $props();

	let dragging = $state<0 | 1 | null>(null);
	let focused = $state<number | null>(null);
	let trackLen = $state(0);

	const THICK: Record<Size, number> = { 'h-xs': 12, 'h-sm': 16, 'h-md': 20, 'h-bs': 27, 'h-lg': 32, 'h-xl': 40 };
	const thick = $derived(THICK[size]);
	const r = $derived(Math.max(8, thick / 2 + 2));
	const trackH = $derived(Math.max(4, Math.round(thick / 5)));
	const vert = $derived(direction === 'vertical');
	// The vertical run is a fixed 160 px (the Fader/vertical-Meter pattern).
	const LEN = 160;
	const clampV = (v: number) => Math.max(min, Math.min(max, v));

	function roundToStep(val: number): number {
		const raw = min + Math.round((val - min) / step) * step;
		const decimals = (step.toString().split('.')[1] || '').length;
		return Number(clampV(raw).toFixed(decimals));
	}

	function set(which: 0 | 1, v: number) {
		const rounded = roundToStep(v);
		if (which === 0) from = Math.min(rounded, to);
		else to = Math.max(rounded, from);
		onchange?.({ from, to });
	}

	function fromPointer(which: 0 | 1, x: number, y: number) {
		if (disabled) return;
		const pos = vert ? y : x;
		// trackBottom already carries the height — do not add trackLen again (the Slider fix's bug).
		const d = vert ? trackBottom - pos : x - trackLeft;
		const ratio = Math.max(0, Math.min(1, (d - r) / Math.max(1, trackLen - r * 2)));
		set(which, min + ratio * (max - min));
	}

	function onkeydown(e: { key: string; preventDefault: () => void }) {
		if (disabled) return;
		// A fresh tab focus has not touched a thumb yet; step the lower one, like the DOM first thumb.
		const which = focused ?? 0;
		const current = which === 0 ? from : to;
		// The renderer spells keys lowercase with the `arrow` prefix stripped (dom.ts key_name).
		let k = e.key.toLowerCase();
		if (k.startsWith('arrow')) k = k.slice(5);
		const map: Record<string, number> = {
			right: current + step,
			up: current + step,
			left: current - step,
			down: current - step,
			pageup: current + step * 10,
			pagedown: current - step * 10,
			home: min,
			end: max
		};
		if (!(k in map)) return;
		e.preventDefault();
		focused = which;
		set(which, map[k]);
	}

	let trackLeft = 0;
	let trackBottom = 0;

	function layout(e: { x: number; y: number; width: number; height: number }) {
		trackLeft = e.x;
		trackBottom = e.y + e.height;
		trackLen = (vert ? e.height : e.width) || LEN;
	}

	const fFrom = $derived((clampV(from) - min) / Math.max(1, max - min));
	const fTo = $derived((clampV(to) - min) / Math.max(1, max - min));
	const lo = $derived(Math.min(fFrom, fTo));
	const hi = $derived(Math.max(fFrom, fTo));
	// `text-theme` has no `--theme` counterpart; the theme fill is `--theme-color`.
	const border_ink = $derived(tone === 'text-theme' ? 'theme-color' : tone?.replace('text-', '') ?? 'theme-color');
	// No bg-success/bg-warning/bg-danger utility exists: the bar colour rides inline var() (the Meter's pattern).
	const ink = $derived(disabled ? 'var(--text-muted, #bcbfbc)' : `var(--${border_ink}, #497100)`);
	const ghostStyle = $derived(
		`position: absolute; opacity: 0.35; background-color: ${ink}; border-radius: ${trackH / 2}px; ${vert
			? `top: 0; left: ${(thick - trackH) / 2}px; width: ${trackH}px; height: 100%;`
			: `left: 0; top: ${(thick - trackH) / 2}px; width: 100%; height: ${trackH}px;`}`
	);
	const fillStyle = $derived(
		`position: absolute; background-color: ${ink}; border-radius: ${trackH / 2}px; ${vert
			? `bottom: ${Math.round(lo * trackLen)}px; left: ${(thick - trackH) / 2}px; width: ${trackH}px; height: ${Math.max(0, Math.round((hi - lo) * trackLen))}px;`
			: `left: ${Math.round(lo * trackLen)}px; top: ${(thick - trackH) / 2}px; width: ${Math.max(0, Math.round((hi - lo) * trackLen))}px; height: ${trackH}px;`}`
	);
	// `at` runs from the min end: the left edge horizontally, the bottom edge vertically.
	function thumbStyle(f: number): string {
		const at = r + f * Math.max(0, trackLen - r * 2);
		return `position: absolute; ${vert
			? `top: ${Math.max(0, trackLen - at - r).toFixed(1)}px; left: ${((thick - r * 2) / 2).toFixed(1)}px;`
			: `left: ${(at - r).toFixed(1)}px; top: ${((thick - r * 2) / 2).toFixed(1)}px;`} width: ${r * 2}px; height: ${r * 2}px; border-radius: 999px; background-color: var(--bg-overlay, #ffffff); border: 2px solid ${ink};`;
	}
</script>

<div class="box gap-xs {vert ? 'xcenter' : 'wfull'} {textsize} {className}">
	{#if label || showValue}
		<div class="row ycenter xbetween gap-sm">
			{#if label}<text class="text-sm weight-500 text-secondary">{label}</text>{/if}
			{#if showValue}<text class="px-sm mincurved text-xs text-secondary state-hover">{formatValue(from)} – {formatValue(to)}</text>{/if}
		</div>
	{/if}
	{#if description}<text class="text-sm text-muted lh15">{description}</text>{/if}
	<!-- There is deliberately no onclick: the DOM root jumps on pointerdown alone, and GPUI turns a
	     released drag into a click as well, which re-picked the thumb by midpoint at the release
	     point and yanked the untouched thumb along (proved in demo/range-slider-probe.ts). -->
	<div
		id={id}
		class="relative pointer {disabled ? 'disabled' : ''}"
		hitbox="self"
		style="display: flex; align-items: center; background-color: transparent; {vert ? `width: ${thick}px; height: ${LEN}px;` : `width: 100%; height: ${thick}px;`}"
		role="slider"
		tabindex={disabled ? undefined : 0}
		aria-valuetext={`${formatValue(from)} – ${formatValue(to)}`}
		aria-label={label}
		onlayout={layout}
		onmousedown={(e) => {
			if (disabled) return;
			const pos = vert ? e.y : e.x;
			const d = vert ? trackBottom - pos : pos - trackLeft;
			const ratio = Math.max(0, Math.min(1, (d - r) / Math.max(1, trackLen - r * 2)));
			// the thumb the press landed closer to
			dragging = ratio < (lo + hi) / 2 ? 0 : 1;
			focused = dragging;
			fromPointer(dragging, e.x, e.y);
		}}
		onmousemove={(e) => dragging !== null && fromPointer(dragging, e.x, e.y)}
		onmouseup={() => (dragging = null)}
		onmouseleave={() => (dragging = null)}
		onkeydown={onkeydown}
		onblur={() => (focused = null)}
	>
		<div style={ghostStyle}></div>
		<div style={fillStyle}></div>
		{#each [lo, hi] as f, i (i)}
			<div style={thumbStyle(f)}>
				{#if focused === i && !disabled}
					<div style="position: absolute; inset: -2px; border-radius: 999px; background-color: currentColor; opacity: 0.25;"></div>
				{/if}
			</div>
		{/each}
	</div>
</div>
