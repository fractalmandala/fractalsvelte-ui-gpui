<!-- @component A single-thumb slider for choosing a value in a range. Ported from ../fractalsvelte-ui slider/SliderRoot.svelte — the SVG track becomes drawn boxes: the fill rides % on width, the thumb sits at a px offset from the onlayout-measured track length, and dragging is mouseDown/mouseMove/mouseUp on the track. Degrades: the DOM `orientation` prop is ported as `direction` (kept for API stability with earlier lanes); a vertical track has no DOM hfull parent to inherit, so it measures a fixed 160 px like the Fader and vertical Meter (GPUI flex gives an indefinite-height parent zero); message-toned and disabled fills ride inline `var()` colours because the sheets carry no bg-success/bg-warning/bg-danger utility and a text-* class on an empty box paints nothing; keyboard stepping listens for the renderer's real key vocabulary (gpuix-fractalsvelte/src/dom.ts key_name: lowercase, `arrow` prefix stripped — right/up/left/down/pageup/pagedown/home/end); a drag that leaves the track ends at the border (no pointer capture). -->
<script lang="ts">
	import type { MessageText, Size, TextSize } from '../../types.ts';

	interface Props {
		value?: number;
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
		onchange?: (value: number) => void;
		class?: string;
	}

	let {
		value = $bindable(0),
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

	let dragging = $state(false);
	let focused = $state(false);
	let trackLen = $state(0);

	const THICK: Record<Size, number> = { 'h-xs': 12, 'h-sm': 16, 'h-md': 20, 'h-bs': 27, 'h-lg': 32, 'h-xl': 40 };
	const thick = $derived(THICK[size]);
	const r = $derived(Math.max(8, thick / 2 + 2));
	const trackH = $derived(Math.max(4, Math.round(thick / 5)));
	const vert = $derived(direction === 'vertical');
	// The vertical run is a fixed 160 px (the Fader/vertical-Meter pattern): GPUI flex
	// gives a height-inheriting track nothing to measure against.
	const LEN = 160;
	// The thumb border is the message fill. `text-theme` has no `--theme` counterpart.
	const fillToken = $derived(tone === 'text-theme' ? 'theme-color' : tone?.replace('text-', '') ?? 'theme-color');
	// No bg-success/bg-warning/bg-danger utility exists, and a text-* class on an empty
	// box paints nothing: the ghost/fill colour rides inline var() (the Meter's pattern).
	const ink = $derived(disabled ? 'var(--text-muted, #bcbfbc)' : `var(--${fillToken}, #497100)`);
	const fraction = $derived(max <= min ? 0 : (Math.max(min, Math.min(max, value)) - min) / (max - min));

	function roundToStep(val: number): number {
		const raw = min + Math.round((val - min) / step) * step;
		const decimals = (step.toString().split('.')[1] || '').length;
		return Number(Math.max(min, Math.min(max, raw)).toFixed(decimals));
	}

	function fromPointer(x: number, y: number) {
		if (disabled) return;
		// The pointer arrives in window coordinates; the track's origin comes from
		// onlayout. The thumb radius is the dead zone at each end.
		const pos = vert ? y : x;
		const len = trackLen;
		const d = vert ? trackTop + len - pos : pos - trackLeft;
		const ratio = Math.max(0, Math.min(1, (d - r) / Math.max(1, len - r * 2)));
		set(min + ratio * (max - min));
	}

	function set(v: number) {
		value = roundToStep(v);
		onchange?.(value);
	}

	function onkeydown(e: { key: string; preventDefault: () => void }) {
		if (disabled) return;
		// The renderer spells keys the way `press()` does: lowercase, and with the `arrow`
		// prefix stripped (gpuix-fractalsvelte/src/dom.ts key_name) — `right`, not `ArrowRight`.
		let k = e.key.toLowerCase();
		if (k.startsWith('arrow')) k = k.slice(5);
		const map: Record<string, number> = {
			right: value + step,
			up: value + step,
			left: value - step,
			down: value - step,
			pageup: value + step * 10,
			pagedown: value - step * 10,
			home: min,
			end: max
		};
		if (!(k in map)) return;
		e.preventDefault();
		set(map[k]);
	}

	let trackLeft = 0;
	let trackTop = 0;

	function layout(e: { x: number; y: number; width: number; height: number }) {
		trackLeft = e.x;
		trackTop = e.y;
		trackLen = (vert ? e.height : e.width) || LEN;
	}

	// thumbAt runs from the min end: the left edge horizontally, the bottom edge vertically.
	const thumbAt = $derived(r + Math.max(0, Math.min(1, fraction)) * Math.max(0, trackLen - r * 2));
	const cross = $derived((thick - r * 2) / 2);
	const trackStyle = $derived(
		`display: flex; align-items: center; background-color: transparent; ${vert ? `width: ${thick}px; height: ${LEN}px;` : `width: 100%; height: ${thick}px;`}`
	);
	const ghostStyle = $derived(
		`position: absolute; opacity: 0.35; background-color: ${ink}; border-radius: ${trackH / 2}px; ${vert
			? `top: 0; left: ${(thick - trackH) / 2}px; width: ${trackH}px; height: 100%;`
			: `left: 0; top: ${(thick - trackH) / 2}px; width: 100%; height: ${trackH}px;`}`
	);
	const fillStyle = $derived(
		`position: absolute; background-color: ${ink}; border-radius: ${trackH / 2}px; ${vert
			? `bottom: 0; left: ${(thick - trackH) / 2}px; width: ${trackH}px; height: ${Math.round(fraction * 1000) / 10}%;`
			: `top: ${(thick - trackH) / 2}px; left: 0; width: ${Math.round(fraction * 1000) / 10}%; height: ${trackH}px;`}`
	);
	const thumbStyle = $derived(
		`position: absolute; ${vert
			? `top: ${Math.max(0, trackLen - thumbAt - r).toFixed(1)}px; left: ${cross.toFixed(1)}px`
			: `left: ${(thumbAt - r).toFixed(1)}px; top: ${cross.toFixed(1)}px`}; width: ${r * 2}px; height: ${r * 2}px; border-radius: 999px; background-color: var(--bg-overlay, #ffffff); border: 2px solid ${ink};`
	);
</script>

<div class="box gap-xs {vert ? 'xcenter' : 'wfull'} {textsize} {className}">
	{#if label || showValue}
		<div class="row ycenter xbetween gap-sm">
			{#if label}<text class="text-sm weight-500 text-secondary">{label}</text>{/if}
			{#if showValue}<text class="px-sm mincurved text-xs text-secondary state-hover">{formatValue(value)}</text>{/if}
		</div>
	{/if}
	{#if description}<text class="text-sm text-muted lh15">{description}</text>{/if}
	<div
		id={id}
		class="relative pointer {disabled ? 'disabled' : ''}"
		hitbox="self"
		style={trackStyle}
		role="slider"
		tabindex={disabled ? undefined : 0}
		aria-valuetext={formatValue(value)}
		aria-label={label}
		onlayout={layout}
		onclick={(e) => {
				if (disabled) return;
			fromPointer(e.x, e.y);
		}}
		onmousedown={(e) => {
			if (disabled) return;
			dragging = true;
			fromPointer(e.x, e.y);
		}}
		onmousemove={(e) => dragging && fromPointer(e.x, e.y)}
		onmouseup={() => (dragging = false)}
		onmouseleave={() => (dragging = false)}
		onkeydown={onkeydown}
		onfocus={() => (focused = true)}
		onblur={() => (focused = false)}
	>
		<!-- the track's ghost -->
		<div style={ghostStyle}></div>
		<!-- the fill -->
		<div style={fillStyle}></div>
		<!-- the thumb -->
		<div style={thumbStyle}>
			{#if focused && !disabled}
				<div style="position: absolute; inset: -2px; border-radius: 999px; background-color: currentColor; opacity: 0.25;"></div>
			{/if}
		</div>
	</div>
</div>
