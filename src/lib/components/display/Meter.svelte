<!-- @component A gauge bar for a value in a known range, coloured by low, high and optimum zones. Degrades: the DOM `shape` corner preset, `ref` and `child` are not ported — the track is a plain rectangle; the SVG track/fill becomes two boxes and the low/high/optimum zone colouring computes in JS because GPUI cannot express it; the bar paints via an inline `var(--token)` (no bg-success/-warning/-danger utility in the sheets); vertical is a fixed 160px tall. -->
<script lang="ts">
	import type { Size, MessageText, TextSize } from '../../types.ts';

	export type MeterZone = 'optimum' | 'sub-optimum' | 'critical';

	interface Props {
		value: number;
		min?: number;
		max?: number;
		low?: number;
		high?: number;
		optimum?: number;
		label?: string;
		showValue?: boolean;
		size?: Size;
		/** Bar colour. Unset, it follows the zone: success, warning or danger. */
		tone?: MessageText;
		direction?: 'horizontal' | 'vertical';
		formatValue?: (val: number) => string;
		textsize?: TextSize;
		class?: string;
	}

	let {
		value,
		min = 0,
		max = 100,
		low,
		high,
		optimum,
		label,
		showValue = false,
		size = 'h-md',
		tone,
		direction = 'horizontal',
		formatValue = (val: number) => String(val),
		textsize = 'text-md',
		class: className = ''
	}: Props = $props();

	const fraction = $derived(Math.min(1, Math.max(0, (value - min) / Math.max(1e-6, max - min))));
	const zone = $derived.by<MeterZone>(() => {
		if (low !== undefined && value < low) return 'critical';
		if (high !== undefined && value > high) return 'critical';
		const mid = optimum ?? (low !== undefined && high !== undefined ? (low + high) / 2 : (min + max) / 2);
		const dist = Math.abs(value - mid) / Math.max(1e-6, max - min);
		if (dist <= 0.15) return 'optimum';
		if (dist <= 0.35) return 'sub-optimum';
		return 'critical';
	});
	const ink = $derived(tone ?? { optimum: 'text-success', 'sub-optimum': 'text-warning', critical: 'text-danger' }[zone]);
	// GPUI paints a box through its background, and the vendored sheets have no
	// bg-success/bg-warning/bg-danger utility (only bg-theme and the surfaces), so the bar
	// colour rides an inline var() on the message token — the route Banner takes.
	// `text-theme` is the one ink whose token is not `--` plus the suffix: the palette name is
	// `--theme-color`, and GPUI logs an undefined var and drops the declaration.
	const barVar = $derived(
		tone
			? tone === 'text-theme'
				? 'theme-color'
				: tone.replace('text-', '')
			: { optimum: 'success', 'sub-optimum': 'warning', critical: 'danger' }[zone]
	);

	const THICK: Record<Size, number> = { 'h-xs': 3, 'h-sm': 4, 'h-md': 6, 'h-bs': 8, 'h-lg': 12, 'h-xl': 16 };
	const thick = $derived(THICK[size]);
	const vertical = $derived(direction === 'vertical');

	const trackStyle = $derived(vertical ? `width: ${thick}px; height: 160px;` : `width: 100%; height: ${thick}px;`);
	const fillStyle = $derived(vertical ? `width: 100%; height: ${Math.round(fraction * 100)}%; align-self: flex-end;` : `width: ${Math.round(fraction * 100)}%; height: 100%;`);
</script>

<div role="meter" aria-valuenow={Math.round(fraction * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label} class="box gap-xs {vertical ? 'xcenter' : ''} {textsize} {className}">
	{#if label || showValue}
		<div class="{vertical ? 'box xcenter' : 'row ycenter xbetween'} gap-sm">
			{#if label}<text class="text-sm weight-500 text-secondary">{label}</text>{/if}
			{#if showValue}<text class="text-sm text-muted {ink}">{formatValue(value)}</text>{/if}
		</div>
	{/if}
	<div class="fsui-track" style="opacity: 0.15; background-color: var(--{barVar}, var(--theme-color, #d84a00)); {trackStyle}">
		<div style="opacity: 1; background-color: var(--{barVar}, var(--theme-color, #d84a00)); {fillStyle}"></div>
	</div>
</div>
