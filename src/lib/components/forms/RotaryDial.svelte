<!-- @component A rotary dial for values that read as a knob. Ported from ../fractalsvelte-ui rotary-dial/RotaryDialRoot.svelte — the svg arc becomes a drawn ring; dragging is vertical (up increases), like the canonical one. Degrades: keyboard stepping uses the renderer's real key vocabulary (gpuix-fractalsvelte/src/dom.ts key_name lowercases and strips the `arrow` prefix, so `right`/`up`/`left`/`down`/`pageup`/`pagedown`/`home`/`end`, with the DOM spellings tolerated) and steps the same eight keys the DOM root does, but the knob is a tab stop only when enabled (the DOM's `tabindex=-1` becomes no tab stop); `sweep`, `startAngle`, `drag`, `tone`, `onValueCommit`, `textSize` and `ref`/`children` of the DOM compound root are not ported (flat single-component port, the arc is fixed at 270 degrees from 135 degrees); `aria-valuemin`/`aria-valuemax`/`aria-valuenow`/`aria-disabled` are outside the renderer's attribute ceiling (AGENTS.md) and never reach the node, so the value is announced through `aria-valuetext` alone; a drag that leaves the knob ends at the border (no pointer capture). GPUI's svg engine paints shapes in the inherited text colour and ignores literal hex strokes (PORTING.md), so the ring source paints every stroke/fill in currentColor and the svg carries the `text-theme` class: the track circle is the same ink at ghost opacity, the way Graphs' gauge ring does it. The earlier `onchchange` prop was a doubled-letter typo of the canonical `onValueChange` (fractalsvelte-ui rotary-dial/api.md); `onchchange` is still accepted as a deprecated alias so pre-fix callers keep working. -->
<script lang="ts">
	import type { Size, TextSize } from '../../types.ts';

	interface Props {
		value?: number;
		min?: number;
		max?: number;
		step?: number;
		disabled?: boolean;
		size?: Size;
		label?: string;
		showValue?: boolean;
		formatValue?: (val: number) => string;
		textsize?: TextSize;
		onValueChange?: (value: number) => void;
		/** Deprecated misspelled alias of `onValueChange` (this port's original typo); use `onValueChange`. */
		onchchange?: (value: number) => void;
		class?: string;
	}

	let {
		value = $bindable(0),
		min = 0,
		max = 100,
		step = 1,
		disabled = false,
		size = 'h-xl',
		label,
		showValue = true,
		formatValue = (val: number) => String(val),
		textsize = 'text-md',
		onValueChange,
		onchchange,
		class: className = ''
	}: Props = $props();

	const PX: Record<Size, number> = { 'h-xs': 24, 'h-sm': 32, 'h-md': 40, 'h-bs': 48, 'h-lg': 56, 'h-xl': 72 };
	const px = $derived(PX[size]);
	const R = $derived(px / 2);
	const STROKE = 4;
	const r = $derived(R - STROKE - 2);

	// The dial sweeps 270°, from 135° (min) through 0° (mid) to -135° (max).
	const fraction = $derived(Math.max(0, Math.min(1, (value - min) / Math.max(1e-6, max - min))));
	const sweep = 270;
	const startAngle = 135;

	let lastY = 0;
	let dragging = $state(false);

	function set(v: number) {
		const raw = min + Math.round((v - min) / step) * step;
		const decimals = (step.toString().split('.')[1] || '').length;
		value = Number(Math.max(min, Math.min(max, raw)).toFixed(decimals));
		(onValueChange ?? onchchange)?.(value);
	}

	function byPixels(dy: number) {
		if (disabled) return;
		set(value - (dy / 120) * (max - min));
	}

	// The DOM root steps the same eight keys (rotary-dial/RotaryDialRoot.svelte handleKeydown). The
	// renderer spells them lowercase with the `arrow` prefix stripped, so `right` steps and `ArrowRight`
	// would be silently dead — both shapes are accepted here.
	function onkeydown(e: { key: string; preventDefault: () => void }) {
		if (disabled) return;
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

	// svg source: the full track ring at the canonical ghost opacity, the swept arc,
	// the indicator dot and the pointer needle. Everything rides currentColor: GPUI's
	// svg engine paints shapes in the inherited text colour and drops literal hex
	// strokes (PORTING.md), so the host svg carries the canonical `text-theme` class.
	// The arc's endpoints compute in JS since GPUI's svg parser has no dash tricks.
	const source = $derived.by(() => {
		const angle = (startAngle - fraction * sweep) * (Math.PI / 180);
		const cx = R, cy = R;
		const ax = cx + r * Math.cos(angle), ay = cy - r * Math.sin(angle);
		const sx = cx + r * Math.cos((startAngle * Math.PI) / 180), sy = cy - r * Math.sin((startAngle * Math.PI) / 180);
		const largeArc = fraction * sweep > 180 ? 1 : 0;
		return (
			`<svg viewBox="0 0 ${px} ${px}">` +
			`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${STROKE}" opacity="0.2" />` +
			(fraction > 0.001
				? `<path d="M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} 1 ${ax.toFixed(2)} ${ay.toFixed(2)}" fill="none" stroke="currentColor" stroke-width="${STROKE}" stroke-linecap="round" />`
				: '') +
			`<circle cx="${ax.toFixed(2)}" cy="${ay.toFixed(2)}" r="${STROKE / 1.4}" fill="currentColor" />` +
			`<line x1="${cx}" y1="${cy}" x2="${(cx + r * Math.cos(angle) * 0.75).toFixed(2)}" y2="${(cy - r * Math.sin(angle) * 0.75).toFixed(2)}" stroke="currentColor" stroke-width="2" stroke-linecap="round" />` +
			`</svg>`
		);
	});
</script>

<div class="box gap-xs xcenter {textsize} {className}">
	{#if label || showValue}
		<div class="row ycenter gap-sm">
			{#if label}<text class="text-sm weight-500 text-secondary">{label}</text>{/if}
			{#if showValue}<text class="text-xs text-secondary">{formatValue(value)}</text>{/if}
		</div>
	{/if}
	<div
		role="slider"
		tabindex={disabled ? undefined : 0}
		aria-valuetext={formatValue(value)}
		aria-label={label ?? 'Dial'}
		class="pointer {disabled ? 'disabled' : ''}"
		style="width: {px}px; height: {px}px; background-color: transparent;"
		onkeydown={onkeydown}
		onmousedown={(e) => {
			dragging = true;
			lastY = e.y;
		}}
		onmousemove={(e) => {
			if (!dragging) return;
			byPixels(e.y - lastY);
			lastY = e.y;
		}}
		onmouseup={() => (dragging = false)}
		onmouseleave={() => (dragging = false)}
		hitbox="self"
	>
		<svg {source} class="text-theme" style="width: {px}px; height: {px}px;" />
	</div>
</div>
