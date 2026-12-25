<!-- @component A flat figure that paints bar, stacked, spark, bullet, gauge, axis and legend charts from data props. Ported from ../fractalsvelte-ui graphs/ (Graphs.Root + Axis + Bars + Stacked + Spark + Gauge + Bullet + Legend compound namespace + graphs-tokens.ts + context.ts) — flat-component convention: the eight parts collapse into one component; each part is gated by its own data prop (barsData/stackedRows/sparkData/bulletData/gaugeData/axis/legendItems) and rendered in a fixed order (bars, stacked, spark, bullet, gauge, axis, legend) instead of the caller's children order; part props ride the root prefixed by their part name (barsTone, stackedGap, sparkShowTrend, bulletMax, gaugeSize, axisTicks, legendGap …), each keeping the DOM part's own default from api.md; root prop names and defaults are mirrored verbatim. The context triplet and registerScale disappear: one component owns the domain, so the auto high is the reduction of the bars and bullet series maxima over `low + 1` directly (the DOM push-registration and this reduction agree on any sane dataset, since both take the union of the registered maxima). Degrades (documented divergences): the DOM `tone-*` classes only re-point `--theme-color` for the registered `.track/.fill/.ring/.thumb` rules, and none of those var()-arithmetic rules exist in the GPUI sheets — fills are inline `var(--token, #hexfallback)` colours and rings/dots are svg shapes painted `currentColor` behind the canonical `text-*` tone classes, so theming still flows from the palette; the `.fill` height/width from `--value` becomes measured `%` on width/height (the only two properties GPUI takes `%` on), so bars, stacks and spark ticks need no measuring; the bullet's value fill and bands overlay the track as absolute siblings (the Slider's ghost/fill pattern: each child carries its own opacity — a parent opacity washes absolute overlays), the fill and bands take %-widths the track paints frame 1, and only the `.thumb` target — `left` is not a %-able property here — rides the track's `onlayout` px width, which arrives one frame late, so it appears on the second frame (accepted-and-waited in the probe); the conic-gradient `.ring` becomes an svg arc whose start/sweep are computed in JS (0deg = 12 o'clock, clockwise, matching conic's frame), thickness = 0.3 x the textSize px (the canonical `0.3em` of the inherited font, computed in px because GPUI has no em), so the ring follows the theme without a literal hex; `surface` values (elevated/outlined/…) have no GPUI recipe classes and map to the nearest bg/border utility; `labelledBy` is dropped (aria-labelledby does not reach the node); `ref` is dropped (no DOM element); `aria-pressed` on bars becomes the `selected` state class plus the aria-label, since only the whitelisted aria-* attributes survive; the spark `labels` tooltips are dropped (no title attribute in the renderer); `gap-overlap` on Spark degrades to no gap (the ridge fuse needs negative space); `pointer-none` on a disabled figure is carried by the JS click guard instead of the missing class; the vertical `height` token rides the Bars plot box rather than the frame, because GPUI's flex gives a definite-height frame zero plot left over; GPUI hit tests painted children without bubbling, so a bar's click handler rides the button and its track/fill divs alike. No `shadow` prop exists on this family. -->
<script lang="ts" module>
	import type { Size, TextSize } from '../../types.ts';

	export type GraphsTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
	export type GraphsOrientation = 'vertical' | 'horizontal';
	/** DOM graphs-tokens.ts GRAPHS_SERIES_TONES: the segment tone cycle, five because five tone classes exist. */
	export const GRAPHS_SERIES_TONES = ['info', 'warning', 'success', 'danger', 'neutral'] as const;

	export type GraphsHeight = 'h-xs' | 'h-sm' | 'h-md' | 'h-bs' | 'h-lg' | 'h-xl' | 'h-2xl' | 'h-3xl';
	export type GraphsBarHeight = 'h-xs' | 'h-sm' | 'h-md' | 'h-bs' | 'h-lg';
	export type GraphsRingSize = 'sm' | 'md' | 'lg';

	export interface GraphsDatum {
		label: string;
		value: number;
		tone?: GraphsTone;
	}
	export interface GraphsStackSegment {
		label: string;
		value: number;
		tone?: GraphsTone;
	}
	export interface GraphsStackRow {
		label: string;
		segments: GraphsStackSegment[];
	}
	export interface GraphsBulletRange {
		from: number;
		to: number;
		tone?: GraphsTone;
	}
	export interface GraphsBulletDatum {
		label: string;
		value: number;
		target?: number;
		max?: number;
		tone?: GraphsTone;
		ranges?: GraphsBulletRange[];
	}
	export interface GraphsGaugeDatum {
		label: string;
		value: number;
		max?: number;
		start?: number;
		sweep?: number;
		tone?: GraphsTone;
	}
	export interface GraphsLegendItem {
		label: string;
		tone?: GraphsTone;
	}

	/** DOM graphs-tokens.ts defaultGraphsFormat, mirrored. */
	export function defaultGraphsFormat(value: number): string {
		if (!Number.isFinite(value)) return '—';
		if (Number.isInteger(value)) return String(value);
		return value >= 100 || value <= -100 ? String(Math.round(value)) : value.toFixed(1);
	}
</script>

<script lang="ts">
	import type { Shape, Surface } from '../../types.ts';

	export interface GraphsProps {
		/** Plot direction for the Bars part: vertical is a column chart, horizontal a bar row set. DOM default `vertical`. */
		orientation?: GraphsOrientation;
		/** Domain floor of the figure. DOM default 0. */
		low?: number;
		/** Domain ceiling; null auto-fits to the highest registered series (bars + bullets). DOM default null. */
		high?: number | null;
		/** Number formatter used by bar values, axis ticks, bullets and gauges. DOM default `defaultGraphsFormat`. */
		format?: (value: number) => string;
		/** Visible caption above the plot; also the figure's accessible name. */
		title?: string;
		/** Quiet right-aligned note beside the title, e.g. a unit. */
		caption?: string;
		/** Id of an external naming element; does not reach the GPUI node — accepted and ignored. */
		labelledBy?: string;
		/** Definite plot height of the frame, applied only in vertical orientation. DOM default `h-xl`. */
		height?: GraphsHeight;
		/** Space between the plot, the axis and any stacked rows. DOM default `gap-sm`. */
		gap?: string;
		/** Inset of the figure frame. DOM default `pad-md`. */
		pad?: string;
		/** Corner radius preset of the figure frame. DOM default `modern`. */
		shape?: Shape;
		/** Surface recipe of the frame; mapped to the nearest GPUI bg/border utility (the named recipes have no sheet rule). DOM default `paneled`. */
		surface?: string;
		/** Font step inherited by labels; also sets the Gauge ring thickness (0.3 of it, in px). DOM default `text-sm`. */
		textSize?: TextSize;
		/** Bindable datum index highlighted across the Bars part; -1 means none. DOM default -1. */
		highlight?: number;
		/** Dims the figure and blocks highlighting. DOM default false. */
		disabled?: boolean;
		/** Called with the new highlight index whenever it changes. */
		onHighlightChange?: (index: number) => void;
		/** Tree anchor prefix: bars anchor as `<testid>-bar-<i>`, bullet targets as `<testid>-bullet-<i>-target`, gauge rings as `<testid>-gauge-<i>`, and so on. */
		testid?: string;

		// Graphs.Bars part (gated by barsData), props prefixed and defaults mirrored from api.md.
		/** One { label, value, tone? } per column or bar. DOM default []. */
		barsData?: GraphsDatum[];
		/** Series tone; a datum's own tone wins. Without either, bars follow the theme colour. */
		barsTone?: GraphsTone;
		/** Lets a bar toggle the shared highlight index. DOM default false. */
		barsSelectable?: boolean;
		/** Prints the formatted value above each column / after each horizontal bar. DOM default false. */
		barsShowValues?: boolean;
		/** Prints the datum label under each column / before each horizontal bar. DOM default true. */
		barsShowLabels?: boolean;
		/** Thickness of a horizontal bar; vertical columns stretch to the plot. DOM default `h-md`. */
		barsBarHeight?: GraphsBarHeight;
		/** Space between columns or bar rows. DOM default `gap-xs`. */
		barsGap?: string;
		/** Accessible name of the series group. DOM default `Bar series`. */
		barsLabel?: string;

		// Graphs.Stacked part (gated by stackedRows).
		/** One { label, segments } row each; segment fractions normalize to that row's total. DOM default []. */
		stackedRows?: GraphsStackRow[];
		/** Segment tone cycle when a segment sets no own tone. DOM default GRAPHS_SERIES_TONES. */
		stackedTones?: readonly GraphsTone[];
		/** Segment label to emphasize; every other segment dims. */
		stackedAccent?: string;
		/** Thickness of each stacked track. DOM default `h-md`. */
		stackedBarHeight?: GraphsBarHeight;
		/** Prints the row label before each track. DOM default true. */
		stackedShowLabels?: boolean;
		/** Prints the summed value after each track. DOM default false. */
		stackedShowTotals?: boolean;
		/** Space between stacked rows. DOM default `gap-sm`. */
		stackedGap?: string;
		/** Accessible name of the stacked group. DOM default `Stacked series`. */
		stackedLabel?: string;

		// Graphs.Spark part (gated by sparkData).
		/** Series values; the sparkline normalizes to its own min/max, not the root domain. DOM default []. */
		sparkData?: number[];
		/** Per-tick labels surfaced as tooltips in the DOM; there is no title attribute here — accepted and ignored. */
		sparkLabels?: string[];
		/** Tick tone; without it they follow the theme colour. */
		sparkTone?: GraphsTone;
		/** Definite tick-row height the bars stretch inside. DOM default `h-sm`. */
		sparkHeight?: Size;
		/** Space between ticks; `gap-overlap` degrades to no gap (the ridge fuse needs negative space). DOM default `gap-xs`. */
		sparkGap?: 'gap-xs' | 'gap-sm' | 'gap-overlap';
		/** Prints the latest value below the ticks. DOM default true. */
		sparkShowValue?: boolean;
		/** Prints a first-to-last delta with a success/danger dot. DOM default false. */
		sparkShowTrend?: boolean;
		/** Accessible name of the tick row. DOM default `Sparkline`. */
		sparkLabel?: string;

		// Graphs.Bullet part (gated by bulletData).
		/** One { label, value, target?, max?, tone?, ranges? } per row. DOM default []. */
		bulletData?: GraphsBulletDatum[];
		/** Series tone for the value bar; a datum's own tone wins. */
		bulletTone?: GraphsTone;
		/** Ceiling for every row; null falls back to the datum max, then the domain. DOM default null. */
		bulletMax?: number | null;
		/** Thickness of each bullet track. DOM default `h-md`. */
		bulletBarHeight?: GraphsBarHeight;
		/** Draws the target marker (px-positioned from the measured track width). DOM default true. */
		bulletShowTarget?: boolean;
		/** Prints the row label and formatted value above each track. DOM default true. */
		bulletShowLabels?: boolean;
		/** Space between bullet rows. DOM default `gap-sm`. */
		bulletGap?: string;
		/** Accessible name of the bullet group. DOM default `Bullet series`. */
		bulletLabel?: string;

		// Graphs.Gauge part (gated by gaugeData).
		/** One { label, value, max?, start?, sweep?, tone? } per ring. DOM default []. */
		gaugeData?: GraphsGaugeDatum[];
		/** Series tone; a datum's own tone wins. */
		gaugeTone?: GraphsTone;
		/** Default ceiling of a ring when its datum sets no max. DOM default 100. */
		gaugeMax?: number;
		/** Ring diameter step (2.5/3.5/5 em of the root textSize, computed to px). DOM default `md`. */
		gaugeSize?: GraphsRingSize;
		/** Prints the formatted value beside each ring. DOM default true. */
		gaugeShowValue?: boolean;
		/** Prints the datum label beside each ring. DOM default true. */
		gaugeShowLabel?: boolean;
		/** Space between gauge items. DOM default `gap-lg`. */
		gaugeGap?: string;
		/** Accessible name of the gauge group. DOM default `Gauge set`. */
		gaugeLabel?: string;

		// Graphs.Axis part (gated by axis).
		/** Draw the value axis under the plot. The DOM part's presence was structural; here it is this flag. */
		axis?: boolean;
		/** Intervals; ticks + 1 labels spread from low to the resolved high. DOM default 4. */
		axisTicks?: number;
		/** Per-axis override of the value formatter. Defaults to the root format. */
		axisFormat?: (value: number) => string;

		// Graphs.Legend part (gated by legendItems).
		/** One { label, tone? } per key row. DOM default []. */
		legendItems?: GraphsLegendItem[];
		/** Space between legend items. DOM default `gap-md`. */
		legendGap?: string;
		/** Accessible name of the legend list. DOM default `Series legend`. */
		legendLabel?: string;

		/** Bindable ref to the figure element; there is no DOM element here — accepted and ignored. */
		ref?: unknown;
		/** Extra classes, added last. */
		class?: string;
	}

	let {
		orientation = 'vertical',
		low = 0,
		high = null,
		format,
		title,
		caption,
		labelledBy,
		height = 'h-xl',
		gap = 'gap-sm',
		pad = 'pad-md',
		shape = 'modern',
		surface = 'paneled',
		textSize = 'text-sm',
		highlight = $bindable(-1),
		disabled = false,
		onHighlightChange,
		testid,
		barsData = [],
		barsTone,
		barsSelectable = false,
		barsShowValues = false,
		barsShowLabels = true,
		barsBarHeight = 'h-md',
		barsGap = 'gap-xs',
		barsLabel = 'Bar series',
		stackedRows = [],
		stackedTones,
		stackedAccent,
		stackedBarHeight = 'h-md',
		stackedShowLabels = true,
		stackedShowTotals = false,
		stackedGap = 'gap-sm',
		stackedLabel = 'Stacked series',
		sparkData = [],
		sparkLabels,
		sparkTone,
		sparkHeight = 'h-sm',
		sparkGap = 'gap-xs',
		sparkShowValue = true,
		sparkShowTrend = false,
		sparkLabel = 'Sparkline',
		bulletData = [],
		bulletTone,
		bulletMax = null,
		bulletBarHeight = 'h-md',
		bulletShowTarget = true,
		bulletShowLabels = true,
		bulletGap = 'gap-sm',
		bulletLabel = 'Bullet series',
		gaugeData = [],
		gaugeTone,
		gaugeMax = 100,
		gaugeSize = 'md',
		gaugeShowValue = true,
		gaugeShowLabel = true,
		gaugeGap = 'gap-lg',
		gaugeLabel = 'Gauge set',
		axis = false,
		axisTicks = 4,
		axisFormat,
		legendItems = [],
		legendGap = 'gap-md',
		legendLabel = 'Series legend',
		ref,
		class: className = ''
	}: GraphsProps = $props();

	// DOM graphs-tokens.ts, ported helpers (the tone channel of GRAPHS_TONE_CLASS becomes an
	// inline var() fill per the header comment; GRAPHS_DOT_CLASS becomes the text-* class,
	// which paints svg currentColor).
	const TONE_FILL: Record<GraphsTone, string> = {
		neutral: 'var(--text-neutral, #4c4d4c)',
		info: 'var(--info, #0058d4)',
		success: 'var(--success, #45a903)',
		warning: 'var(--warning, #f7c900)',
		danger: 'var(--danger, #ef0028)'
	};
	const TONE_TEXT: Record<GraphsTone, string> = {
		neutral: 'text-primary',
		info: 'text-info',
		success: 'text-success',
		warning: 'text-warning',
		danger: 'text-danger'
	};
	const THEME_FILL = 'var(--theme-color, #497100)';

	// Canonical surface recipes have no GPUI classes; map to the nearest bg/border utility
	// (the same treatment InlineEdit.svelte gives its fieldSurface).
	const SURFACE_CLASS: Record<string, string> = {
		elevated: 'bg-surface',
		outlined: 'border bg-none',
		vacant: 'bg-none',
		overlayed: 'bg-overlay',
		paneled: 'bg-panel',
		glass: 'bg-surface'
	};

	// typography.css ladder, rem x 16: GPUI has no em, so the ring's 0.3em thickness and
	// the 2.5/3.5/5em diameters compute off these px values (the Spinner/Progress idiom).
	const TEXT_PX: Record<string, number> = {
		'text-xs': 10.7,
		'text-sm': 12,
		'text-md': 12.8,
		'text-bs': 15.2,
		'text-lg': 17.9,
		'text-xl': 21,
		'text-2xl': 24.6,
		'text-3xl': 28.8
	};
	const RING_EM: Record<GraphsRingSize, number> = { sm: 2.5, md: 3.5, lg: 5 };
	// shapes-sizes.css ladder in px. The DOM root takes `height` on the figure frame,
	// but GPUI's flex resolves hard (a 64 px frame minus title/axis leaves the plot 0
	// tall), so in vertical orientation the definite height rides the Bars group box
	// instead — which is what api.md means by "definite plot height so column tracks
	// can stretch". Documented divergence.
	const H_PX: Record<string, number> = {
		'h-xs': 12, 'h-sm': 16, 'h-md': 20, 'h-bs': 27, 'h-lg': 32, 'h-xl': 40, 'h-2xl': 48, 'h-3xl': 64
	};

	function clampNumber(value: number, lo: number, hi: number): number {
		if (Number.isNaN(value)) return lo;
		return Math.max(lo, Math.min(hi, value));
	}
	function fractionBetween(value: number, lo: number, hi: number): number {
		if (!(hi > lo)) return 0;
		return clampNumber((value - lo) / (hi - lo), 0, 1);
	}
	function seriesHigh(values: number[]): number {
		return values.reduce((acc, v) => Math.max(acc, v), 0);
	}
	function seriesLow(values: number[]): number {
		if (values.length === 0) return 0;
		return values.reduce((acc, v) => Math.min(acc, v), Number.POSITIVE_INFINITY);
	}
	function totalOf(values: number[]): number {
		return values.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
	}
	function seriesToneAt(index: number, cycle: readonly GraphsTone[]): GraphsTone {
		return cycle[index % cycle.length] ?? 'neutral';
	}

	const vertical = $derived(orientation === 'vertical');
	const enabled = $derived(!disabled);
	const fmt = $derived(format ?? defaultGraphsFormat);

	// Domain: the DOM parts push their maxima through registerScale; the flat figure
	// reduces them in place (Bars tops + the Bullet fallback top, clamped >= low + 1).
	const barsTop = $derived(seriesHigh(barsData.map((d) => d.value)));
	const bulletTop = $derived(
		bulletMax !== null && bulletMax !== undefined
			? Math.max(bulletMax, 1)
			: Math.max(
					seriesHigh(bulletData.map((d) => Math.max(d.value, d.target ?? 0))),
					seriesHigh((bulletData[0]?.ranges ?? []).map((r) => r.to)),
					barsTop
				)
	);
	const domainHigh = $derived(
		high !== null && high !== undefined
			? Math.max(high, low + 1)
			: Math.max(barsTop, bulletTop, low + 1)
	);
	function fraction(value: number): number {
		return fractionBetween(value, low, domainHigh);
	}

	function setHighlightIndex(index: number) {
		if (!enabled) return;
		highlight = highlight === index ? -1 : index;
		onHighlightChange?.(highlight);
	}

	function tid(name: string, index?: number): string | undefined {
		if (!testid) return undefined;
		return index === undefined ? `${testid}-${name}` : `${testid}-${name}-${index}`;
	}

	function fillOf(tone: GraphsTone | undefined, fallback?: GraphsTone | undefined): string {
		const picked = tone ?? fallback;
		return picked ? TONE_FILL[picked] : THEME_FILL;
	}

	// ---- Bars --------------------------------------------------------------
	function barDimmed(index: number): boolean {
		return highlight >= 0 && highlight !== index;
	}
	// GPUI hit tests the topmost painted node and does not bubble a click to an
	// ancestor's handler, so the button and its painted children all carry this.
	// (The DOM part relies on the button's disabled state for the same guard.)
	function barClick(index: number) {
		if (!enabled || !barsSelectable) return;
		setHighlightIndex(index);
	}

	// ---- Stacked -----------------------------------------------------------
	const stackedPainted = $derived.by(() =>
		stackedRows.map((row) => {
			const total = totalOf(row.segments.map((s) => Math.max(0, s.value)));
			const segments = row.segments.map((segment, index) => ({
				label: segment.label,
				share: total > 0 ? Math.max(0, segment.value) / total : 0,
				fill: TONE_FILL[segment.tone ?? seriesToneAt(index, stackedTones ?? GRAPHS_SERIES_TONES)],
				dimmed: stackedAccent !== undefined && segment.label !== stackedAccent
			}));
			return { label: row.label, total, segments };
		})
	);

	// ---- Spark -------------------------------------------------------------
	const sparkLow = $derived(Math.min(0, seriesLow(sparkData)));
	const sparkHigh = $derived(Math.max(seriesHigh(sparkData), sparkLow + 1));
	const sparkLast = $derived(sparkData.length > 0 ? (sparkData[sparkData.length - 1] ?? 0) : 0);
	const sparkFirst = $derived(sparkData.length > 0 ? (sparkData[0] ?? 0) : 0);
	const sparkRising = $derived(sparkLast >= sparkFirst);
	const sparkDelta = $derived(sparkLast - sparkFirst);
	const sparkGapClass = $derived(sparkGap === 'gap-overlap' ? '' : sparkGap);
	function sparkTickPct(value: number): number {
		// A zero-height tick floors at 0.04 so the smallest datum still paints a nub.
		const raw = fractionBetween(value, sparkLow, sparkHigh);
		return (raw === 0 ? 0.04 : raw) * 100;
	}
	const sparkFill = $derived(fillOf(sparkTone));

	// ---- Bullet ------------------------------------------------------------
	let bulletWidths = $state<number[]>([]);
	const bulletCeiling = $derived(
		bulletMax !== null && bulletMax !== undefined
			? Math.max(bulletMax, 1)
			: Math.max(
					seriesHigh(bulletData.map((d) => Math.max(d.value, d.target ?? 0))),
					seriesHigh((bulletData[0]?.ranges ?? []).map((r) => r.to)),
					domainHigh
				)
	);
	const bulletPainted = $derived.by(() =>
		bulletData.map((datum) => {
			const limit = datum.max !== undefined && datum.max > 0 ? datum.max : bulletCeiling;
			return {
				label: datum.label,
				valueText: fmt(datum.value),
				valueFrac: fractionBetween(datum.value, 0, limit),
				fill: datum.tone || bulletTone ? fillOf(datum.tone, bulletTone) : THEME_FILL,
				targetFrac:
					bulletShowTarget && datum.target !== undefined
						? fractionBetween(datum.target, 0, limit)
						: null,
				ranges: (datum.ranges ?? []).map((range) => ({
					from: clampNumber(fractionBetween(range.from, 0, limit), 0, 1),
					to: clampNumber(fractionBetween(range.to, 0, limit), 0, 1),
					fill: TONE_FILL[range.tone ?? 'neutral']
				}))
			};
		})
	);

	// ---- Gauge -------------------------------------------------------------
	const GRAPHS_FULL_TURN = 360;
	const ringFont = $derived(TEXT_PX[textSize] ?? 12);
	const ringDiameter = $derived(Math.round(RING_EM[gaugeSize] * ringFont));
	// svg space is a 24-unit box; the ring stroke is 0.3 x the font px in real space.
	const ringStroke = $derived(
		((Math.max(2, 0.3 * ringFont)) / ringDiameter) * 24
	);
	function ringPoint(angle: number, r: number): [number, number] {
		const rad = (angle * Math.PI) / 180;
		return [12 + r * Math.sin(rad), 12 - r * Math.cos(rad)];
	}
	const gauges = $derived.by(() =>
		gaugeData.map((datum) => {
			const limit = datum.max !== undefined && datum.max > 0 ? datum.max : gaugeMax;
			const sweep = clampNumber(datum.sweep ?? GRAPHS_FULL_TURN, 0, GRAPHS_FULL_TURN);
			const start = clampNumber(datum.start ?? 0, 0, GRAPHS_FULL_TURN);
			const turn = fractionBetween(datum.value, 0, limit) * (sweep / GRAPHS_FULL_TURN);
			return {
				label: datum.label,
				valueText: fmt(datum.value),
				arc: gaugeArcSource(turn * GRAPHS_FULL_TURN, start, ringStroke),
				ink: TONE_TEXT[datum.tone ?? gaugeTone ?? 'neutral']
			};
		})
	);
	function gaugeArcSource(deg: number, start: number, sw: number): string {
		// The conic .ring becomes one svg source: a currentColor track circle at the
		// canonical ghost opacity plus the swept arc. Angles run from 12 o'clock
		// clockwise, the conic-gradient frame the DOM ring used with --rot.
		const r = Math.max(1, 12 - sw / 2 - 0.5);
		const track = `<circle cx="12" cy="12" r="${r.toFixed(2)}" fill="none" stroke="currentColor" stroke-width="${sw.toFixed(2)}" opacity="0.15" />`;
		if (deg < 0.5) return `<svg viewBox="0 0 24 24">${track}</svg>`;
		const clamped = Math.min(deg, 359.9);
		const [sx, sy] = ringPoint(start, r);
		const [ex, ey] = ringPoint(start + clamped, r);
		const large = clamped > 180 ? 1 : 0;
		const arc =
			`<path d="M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}" ` +
			`fill="none" stroke="currentColor" stroke-width="${sw.toFixed(2)}" stroke-linecap="round" />`;
		return `<svg viewBox="0 0 24 24">${track}${arc}</svg>`;
	}

	// ---- Axis --------------------------------------------------------------
	const axisLabels = $derived.by(() => {
		if (!axis) return [];
		const count = Math.round(clampNumber(axisTicks, 1, 12));
		const print = axisFormat ?? ((value: number) => fmt(value));
		const out: string[] = [];
		for (let step = 0; step <= count; step += 1) {
			out.push(print(low + ((domainHigh - low) * step) / count));
		}
		return out;
	});
</script>

<div
	role="figure"
	aria-label={title ?? 'Chart'}
	testid={testid}
	class="box wfull min0 gap-xs {SURFACE_CLASS[surface] ?? 'bg-panel'} {shape} {pad} {textSize}{disabled ? ' dim' : ''} {className}"
>
	{#if title}
		<div class="row wrap xbetween ycenter gap-sm wfull">
			<text class="text-primary weight-600 truncate">{title}</text>
			{#if caption}
				<text class="text-xs text-muted tabular-nums">{caption}</text>
			{/if}
		</div>
	{/if}

	<!-- the plot region: auto-height (the frame is), the vertical Bars box carries the definite
	     height token so GPUI's flex does not squeeze the % fills to zero -->
	<div class="box min0 wfull {gap}">
		{#if barsData.length > 0}
			<!-- Graphs.Bars -->
			<div
				role="group"
				aria-label={barsLabel}
				testid={tid('bars')}
				class="{vertical ? 'row' : 'box'} {vertical ? 'min0' : 'grow min0'} wfull {barsGap}"
				style={vertical ? `height: ${H_PX[height] ?? 40}px;` : ''}
			>
				{#each barsData as datum, index (index)}
					<button
						type="button"
						testid={tid('bar', index)}
						aria-label="{datum.label}: {fmt(datum.value)}"
						disabled={!enabled || !barsSelectable}
						onclick={() => barClick(index)}
						class="{vertical ? 'box hfull xcenter' : 'row wfull ycenter'} grow min0 {barsGap}{barDimmed(index) ? ' dim' : ''}{highlight === index ? ' state-selected' : ''}"
					>
						{#if barsShowLabels && !vertical}
							<text class="text-xs text-muted shrink-0">{datum.label}</text>
						{/if}
						{#if barsShowValues && vertical}
							<text class="text-xs tabular-nums text-secondary shrink-0">{fmt(datum.value)}</text>
						{/if}
						<!-- the channel: a % fill needs no measuring (Progress idiom) -->
						<div
							class="grow min0 {vertical ? 'box ybot wfull' : ''}{vertical ? '' : ` ${barsBarHeight}`}"
							style="opacity: 0.15; background-color: {fillOf(datum.tone, barsTone)}; {vertical ? '' : 'width: 100%;'}"
							onclick={() => barClick(index)}
						>
							<div
								class="wfull"
								onclick={() => barClick(index)}
								style="opacity: 1; {vertical
									? `height: ${Math.round(fraction(datum.value) * 1000) / 10}%;`
									: `width: ${Math.round(fraction(datum.value) * 1000) / 10}%; height: 100%;`} background-color: {fillOf(datum.tone, barsTone)};"
							></div>
						</div>
						{#if barsShowLabels && vertical}
							<div class="box xcenter wfull min0">
								<text class="text-xs text-muted truncate">{datum.label}</text>
							</div>
						{/if}
						{#if barsShowValues && !vertical}
							<text class="text-xs tabular-nums text-secondary shrink-0">{fmt(datum.value)}</text>
						{/if}
					</button>
				{/each}
			</div>
		{/if}

		{#if stackedRows.length > 0}
			<!-- Graphs.Stacked: consecutive % widths in a flex row, normalized per row -->
			<div
				role="group"
				aria-label={stackedLabel}
				testid={tid('stacked')}
				class="box grow min0 wfull {stackedGap}"
			>
				{#each stackedPainted as row, rowIndex (rowIndex)}
					<div class="row xcenter gap-sm wfull min0" testid={tid('stack', rowIndex)}>
						{#if stackedShowLabels}
							<text class="text-xs text-muted shrink-0">{row.label}</text>
						{/if}
						<div
							class="row grow min0 {stackedBarHeight}"
							style="opacity: 0.15; background-color: {THEME_FILL};"
						>
							{#each row.segments as segment, segmentIndex (segmentIndex)}
								<div
									style="opacity: {segment.dimmed ? 0.5 : 1}; width: {Math.round(segment.share * 1000) / 10}%; height: 100%; background-color: {segment.fill};"
								></div>
							{/each}
						</div>
						{#if stackedShowTotals}
							<text class="text-xs tabular-nums text-secondary shrink-0">{row.total}</text>
						{/if}
					</div>
				{/each}
			</div>
		{/if}

		{#if sparkData.length > 0}
			<!-- Graphs.Spark: micro-track row, ticks are % heights of the definite sparkHeight -->
			<div class="box wfull min0 gap-xs">
				<div
					role="img"
					aria-label="{sparkLabel}, latest {fmt(sparkLast)}"
					testid={tid('spark')}
					class="row xright min0 wfull {sparkHeight} {sparkGapClass}"
				>
					{#each sparkData as value, index (index)}
						<div
							class="box ybot grow min0 hfull"
							style="opacity: 0.15; background-color: {sparkFill};"
						>
							<div
								class="wfull"
								style="opacity: 1; height: {Math.round(sparkTickPct(value) * 10) / 10}%; background-color: {sparkFill};"
							></div>
						</div>
					{/each}
				</div>
				{#if sparkShowValue || sparkShowTrend}
					<div class="row xbetween ycenter gap-sm wfull">
						{#if sparkShowTrend}
							<div class="row xcenter ycenter gap-xs min0">
								<!-- the .dot paints currentColor: an svg circle behind a text-success/-danger class -->
								<svg
									source='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="currentColor" /></svg>'
									class={sparkRising ? 'text-success' : 'text-danger'}
									style="width: 8px; height: 8px;"
								/>
								<text class="text-xs tabular-nums text-muted">
									{sparkDelta >= 0 ? '+' : ''}{fmt(sparkDelta)}
								</text>
							</div>
						{:else}
							<div></div>
						{/if}
						{#if sparkShowValue}
							<text class="text-sm tabular-nums weight-600 text-primary">{fmt(sparkLast)}</text>
						{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#if bulletData.length > 0}
			<!-- Graphs.Bullet: dim range bands, the value fill overlays from 0, the target
			     is a px `left` off the onlayout-measured track width (one frame late) -->
			<div
				role="group"
				aria-label={bulletLabel}
				testid={tid('bullets')}
				class="box grow min0 wfull {bulletGap}"
			>
				{#each bulletPainted as row, index (index)}
					<div class="box gap-xs wfull min0">
						{#if bulletShowLabels}
							<div class="row xbetween ycenter gap-sm wfull">
								<text class="text-xs text-muted truncate">{row.label}</text>
								<text class="text-xs tabular-nums text-secondary">{row.valueText}</text>
							</div>
						{/if}
						<!-- The Slider's proven overlay route: the track div carries no
						     opacity (a parent opacity washed the absolute overlays here —
						     the Slider's own ghost/fill siblings each carry their own and
						     paint correctly), later absolute siblings paint on top:
						     bands (0.5), the solid value fill (% width, frame 1), target. -->
						<div
							class="relative wfull min0 {bulletBarHeight}"
							testid={tid('bullet', index)}
							onlayout={(e) => (bulletWidths[index] = e.width)}
						>
							<div
								style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0.15; background-color: {THEME_FILL};"
							></div>
							{#each row.ranges as range, rangeIndex (rangeIndex)}
								<div
									style="opacity: 0.5; position: absolute; top: 0; left: {Math.round(range.from * (bulletWidths[index] ?? 1))}px; width: {Math.round((range.to - range.from) * (bulletWidths[index] ?? 1))}px; height: 100%; background-color: {range.fill};"
								></div>
							{/each}
							<div
								style="position: absolute; top: 0; left: 0; width: {Math.round(row.valueFrac * 1000) / 10}%; height: 100%; background-color: {row.fill};"
							></div>
							{#if row.targetFrac !== null && (bulletWidths[index] ?? 0) > 0}
								<div
									testid={tid('bullet-target', index)}
									style="position: absolute; top: 0; left: {Math.max(0, Math.round(row.targetFrac * ((bulletWidths[index] ?? 1) - 2))).toFixed(1)}px; width: 2px; height: 100%; background-color: var(--text-primary, #16100e);"
								></div>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}

		{#if gaugeData.length > 0}
			<!-- Graphs.Gauge: the conic .ring is an svg arc behind a text-* tone class -->
			<div
				role="group"
				aria-label={gaugeLabel}
				testid={tid('gauges')}
				class="row wrap xbetween {gaugeGap} wfull min0"
			>
				{#each gauges as gauge, index (index)}
					<div class="row xcenter ycenter gap-sm min0">
						<div
							class="relative {gauge.ink}"
							testid={tid('gauge', index)}
							role="img"
							aria-label="{gauge.label}: {gauge.valueText}"
							style="width: {ringDiameter}px; height: {ringDiameter}px;"
						>
							<svg source={gauge.arc} style="width: {ringDiameter}px; height: {ringDiameter}px;" />
						</div>
						{#if gaugeShowValue || gaugeShowLabel}
							<div class="box xleft gap-xs min0">
								{#if gaugeShowValue}
									<text class="text-sm tabular-nums weight-600 text-primary">{gauge.valueText}</text>
								{/if}
								{#if gaugeShowLabel}
									<text class="text-xs text-muted truncate">{gauge.label}</text>
								{/if}
							</div>
						{/if}
					</div>
				{/each}
			</div>
		{/if}

		{#if axis}
			<!-- Graphs.Axis: ticks + 1 tabular labels over one baseline rule (the canonical
			     family has no tick-mark class either) -->
			<div
				class="row xbetween wfull bt bt-sub py-xs"
				role="note"
				aria-label="Value axis"
				testid={tid('axis')}
			>
				{#each axisLabels as label, index (index)}
					<text class="text-xs tabular-nums text-muted">{label}</text>
				{/each}
			</div>
		{/if}

		{#if legendItems.length > 0}
			<!-- Graphs.Legend -->
			<div
				role="list"
				aria-label={legendLabel}
				testid={tid('legend')}
				class="row wrap ycenter {legendGap} wfull min0"
			>
				{#each legendItems as item, index (index)}
					<div class="row xcenter ycenter gap-xs min0" role="listitem">
						<svg
							source='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="currentColor" /></svg>'
							class={item.tone ? TONE_TEXT[item.tone] : 'text-primary'}
							style="width: 8px; height: 8px;"
						/>
						<text class="text-xs text-secondary truncate">{item.label}</text>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
