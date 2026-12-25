<!-- @component An order-book depth ladder: a header caption row and two price-level columns (asks,
     bids), each row a formatted price, a size, and a volume fill measured against one shared axis.
     Ported from ../fractalsvelte-ui waterfall/ (Waterfall.Root + Waterfall.Level + Waterfall.Header +
     waterfall-tokens.ts + var-attachments.svelte.ts + reveal.ts flattened into this one file). The
     compound Level part becomes the `bids` / `asks` arrays (`{ price, size, side? }` per api.md);
     the Header part's `priceLabel` / `sizeLabel` ride the root with their own defaults; the context
     triplet and the `--value` / `--from` / `--i` css-var attachments are dropped — GPUI has no
     element-scoped custom properties, so the fill fraction lands directly as an inline percentage
     width and the stagger index as a JS delay (the display/Progress.svelte and Meter.svelte recipe).
     formatPrice / formatSize / the side colour map are copied verbatim from waterfall-tokens.ts.
     Degrades (documented divergences, GPUI facts from PORTING.md): `reveal` is a clock path, not a
     scroll path — GPUI has no IntersectionObserver, so rows enter staggered by `index * 60ms` from
     mount (the canonical `--stagger` default) and settle after 440ms (the canonical `.reveal`
     opacity leg, 2 x --speed3) instead of at a scroll threshold; a row is unmounted pre-reveal
     because GPUI has no `display: none`. `animate` is the canonical `.anim-shimmer` 1.6s cycle
     re-expressed as a JS opacity breathe on the fills (GPUI has no gradients, keyframes or
     background-clip, so the travelling band collapses to a whole-fill pulse; the 1600ms period is
     kept — same route TextShimmer took). The canonical `.track` (background `var(--state-selected)`,
     full radius) becomes a `state-selected` + `overflow-hidden` box whose radius the `shape` rung
     overrides, and the fill carries the same `shape` class because GPUI's clip of a rounded child
     is not dependable. Buy/sell fills paint inline `background-color: var(--success|–danger)` (the
     vendored sheets carry no bg-success/bg-danger utility; display/Meter.svelte route), the size
     label keeps the vendored `text-success` / `text-danger` inks. `ref` is dropped (no HTMLElement);
     `children` (the DOM custom body placing `Waterfall.Level` by hand) is accepted and ignored — the
     parts are the arrays here; the row's own `onlayout`-free geometry means nothing to measure.
     `testid` is a port-local anchor prop (house convention, cf. display/Timeline.svelte): rows
     `{testid}-row-{side}-{i}`, price text `{testid}-price-{side}-{i}`, tracks `{testid}-track-{side}-{i}`,
     fills `{testid}-fill-{side}-{i}`, columns `{testid}-col-{side}`, header `{testid}-header`. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** DOM waterfall-tokens.ts WaterfallLevelData. */
	export interface WaterfallLevelData {
		price: number;
		size: number;
		side?: 'buy' | 'sell';
	}

	/** DOM waterfall-tokens.ts WaterfallSide. */
	export type WaterfallSide = 'buy' | 'sell' | 'both';

	// Canonical `.reveal` stagger default (`--stagger: 60ms`, fractalstyler motion-animation.css)
	// and its opacity leg (`2 x --speed3` = 440ms), carried into the JS clock.
	const REVEAL_STAGGER_MS = 60;
	const REVEAL_SETTLE_MS = 440;
	// Canonical `.anim-shimmer` runs `shimmer 1.6s linear infinite`; the JS loop mirrors the period.
	const SHIMMER_CYCLE_MS = 1600;

	// DOM waterfall-tokens.ts formatPrice, verbatim.
	function formatPrice(value: number, decimals: number): string {
		return value.toLocaleString(undefined, {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals
		});
	}

	// DOM waterfall-tokens.ts formatSize, verbatim.
	function formatSize(value: number): string {
		if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
		if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
		return `${Math.round(value)}`;
	}
</script>

<script lang="ts">
	export interface WaterfallProps {
		/** Buy-side levels, rendered in the bid column. DOM default []. */
		bids?: WaterfallLevelData[];
		/** Sell-side levels, rendered in the ask column. DOM default []. */
		asks?: WaterfallLevelData[];
		/** Volume axis maximum; unset derives the largest size across both sides. */
		maxVolume?: number;
		/** Which ladders to render. DOM default `both`. */
		side?: WaterfallSide;
		/** Live-tick feel on the fills. GPUI: a JS opacity breathe on the canonical 1.6s cycle. */
		animate?: boolean;
		/** Staggered row entrance. GPUI: driven by the harness clock from mount, not by scroll. */
		reveal?: boolean;
		/** Corner radius of the track and its fill. DOM default `rect`. */
		shape?: 'rect' | 'mincurved' | 'modern' | 'curved' | 'round';
		/** Height rung of each track. DOM default `h-sm`. */
		barHeight?:
			| 'h-xs'
			| 'h-sm'
			| 'h-md'
			| 'h-bs'
			| 'h-lg'
			| 'h-xl'
			| 'h-2xl'
			| 'h-3xl';
		/** Fraction digits on price labels. DOM default 2. */
		decimals?: number;
		/** Render the Price/Size caption row. DOM default true. */
		showHeader?: boolean;
		/** Spacing between rows and between the columns. DOM default `gap-xs`. */
		gap?:
			| ''
			| 'gap-xs'
			| 'gap-sm'
			| 'gap-md'
			| 'gap-bs'
			| 'gap-lg'
			| 'gap-xl'
			| 'gap-2xl'
			| 'gap-3xl';
		/** Header caption for the price axis. DOM default `Price`. */
		priceLabel?: string;
		/** Header caption for the volume axis. DOM default `Size`. */
		sizeLabel?: string;
		/** Port-local anchor prefix for probes (no DOM counterpart). */
		testid?: string;
		/** Accepted and ignored: GPUI has no HTMLElement. */
		ref?: unknown;
		/** Accepted and ignored: the DOM custom body places Level parts by hand; here the rows are the arrays. */
		children?: Snippet;
		class?: string;
	}

	let {
		bids = [],
		asks = [],
		maxVolume,
		side = 'both',
		animate = false,
		reveal = false,
		shape = 'rect',
		barHeight = 'h-sm',
		decimals = 2,
		showHeader = true,
		gap = 'gap-xs',
		priceLabel = 'Price',
		sizeLabel = 'Size',
		testid = '',
		ref: _ref,
		children: _children,
		class: className = ''
	}: WaterfallProps = $props();

	const computedMax = $derived(
		maxVolume ??
			Math.max(
				1,
				...bids.map((level) => level.size ?? 0),
				...asks.map((level) => level.size ?? 0)
			)
	);

	// DOM WaterfallRoot: `side` gates the columns, asks ladder first (left), bids second.
	const askRows = $derived(side === 'buy' ? [] : asks);
	const bidRows = $derived(side === 'sell' ? [] : bids);

	let elapsed = $state(-1);

	// The clock only runs when a motion path exists (reveal stagger / shimmer breathe); with
	// elapsed parked at -1 every helper below resolves to the settled state.
	$effect(() => {
		if (!reveal && !animate) return;
		const start = performance.now();
		const tick = () => (elapsed = performance.now() - start);
		tick();
		const timer = setInterval(tick, 40);
		return () => clearInterval(timer);
	});

	// Row reveal, mirroring TextReveal's stage machine: 0 = unmounted (GPUI has no
	// display:none), 1 = entering (row washed at part opacity), 2 = settled.
	function stage(index: number): 0 | 1 | 2 {
		if (!reveal) return 2;
		if (elapsed < index * REVEAL_STAGGER_MS) return 0;
		if (elapsed < index * REVEAL_STAGGER_MS + REVEAL_SETTLE_MS) return 1;
		return 2;
	}

	// Canonical .anim-shimmer band → a 1.6s opacity breathe across all fills (no gradient layer
	// exists in GPUI to sweep); per-row phase offset keeps the columns alive rather than blinking.
	function fillOpacity(base: number, index: number): number {
		if (!animate) return base;
		if (elapsed < 0) return base;
		const band = (((elapsed + index * 200) % SHIMMER_CYCLE_MS) + SHIMMER_CYCLE_MS) % SHIMMER_CYCLE_MS / SHIMMER_CYCLE_MS;
		const peak = 1 - Math.abs(band - 0.5) * 2;
		return Math.round((0.6 + 0.4 * peak) * 100) / 100;
	}

	// DOM WaterfallLevel: --value = size / maxVolume clamped 0..1, painted as % width.
	function ratio(level: WaterfallLevelData): number {
		return computedMax > 0 ? Math.min(1, Math.max(0, (level.size ?? 0) / computedMax)) : 0;
	}

	const SIDE_TOKEN: Record<'buy' | 'sell', string> = { buy: 'success', sell: 'danger' };
	const SIDE_FALLBACK: Record<'buy' | 'sell', string> = { buy: '#45a903', sell: '#ef0028' };
	const SIDE_TEXT: Record<'buy' | 'sell', string> = { buy: 'text-success', sell: 'text-danger' };

	function column(levels: WaterfallLevelData[], columnSide: 'buy' | 'sell') {
		return levels.map((level, index) => ({
			level,
			index,
			side: level.side ?? columnSide,
			pct: Math.round(ratio(level) * 100)
		}));
	}

	const askCells = $derived(column(askRows, 'sell'));
	const bidCells = $derived(column(bidRows, 'buy'));
</script>

<div class="box gap-sm wfull min0 {className}" testid={testid || undefined}>
	{#if showHeader}
		<div class="row xbetween wfull pad-xs text-xs weight-600 text-muted" testid={`${testid}-header`}>
			<text>{priceLabel}</text>
			<text>{sizeLabel}</text>
		</div>
	{/if}
	<div class="row wfull min0 {gap}">
		{#if askCells.length > 0}
			<div class="box grow min0 {gap}" testid={`${testid}-col-sell`}>
				{#each askCells as cell (`s-${cell.index}`)}
					{#if stage(cell.index) > 0}
						<div
							class="box gap-xs wfull min0"
							testid={`${testid}-row-sell-${cell.index}`}
							style="opacity: {stage(cell.index) === 1 ? 0.45 : 1};"
						>
							<div class="row xbetween wfull text-xs tabular-nums">
								<text
									class="text-secondary"
									testid={`${testid}-price-sell-${cell.index}`}
								>{formatPrice(cell.level.price, decimals)}</text>
								<text class="weight-500 {SIDE_TEXT[cell.side]}">{formatSize(cell.level.size)}</text>
							</div>
							<div
								class="state-selected overflow-hidden wfull min0 {barHeight} {shape}"
								testid={`${testid}-track-sell-${cell.index}`}
							>
								{#if cell.pct > 0}
									<div
										class="hfull {shape}"
										testid={`${testid}-fill-sell-${cell.index}`}
										style="width: {cell.pct}%; background-color: var(--{SIDE_TOKEN[cell.side]}, {SIDE_FALLBACK[cell.side]}); opacity: {fillOpacity(1, cell.index)};"
									></div>
								{/if}
							</div>
						</div>
					{/if}
				{/each}
			</div>
		{/if}
		{#if bidCells.length > 0}
			<div class="box grow min0 {gap}" testid={`${testid}-col-buy`}>
				{#each bidCells as cell (`b-${cell.index}`)}
					{#if stage(cell.index) > 0}
						<div
							class="box gap-xs wfull min0"
							testid={`${testid}-row-buy-${cell.index}`}
							style="opacity: {stage(cell.index) === 1 ? 0.45 : 1};"
						>
							<div class="row xbetween wfull text-xs tabular-nums">
								<text
									class="text-secondary"
									testid={`${testid}-price-buy-${cell.index}`}
								>{formatPrice(cell.level.price, decimals)}</text>
								<text class="weight-500 {SIDE_TEXT[cell.side]}">{formatSize(cell.level.size)}</text>
							</div>
							<div
								class="state-selected overflow-hidden wfull min0 {barHeight} {shape}"
								testid={`${testid}-track-buy-${cell.index}`}
							>
								{#if cell.pct > 0}
									<div
										class="hfull {shape}"
										testid={`${testid}-fill-buy-${cell.index}`}
										style="width: {cell.pct}%; background-color: var(--{SIDE_TOKEN[cell.side]}, {SIDE_FALLBACK[cell.side]}); opacity: {fillOpacity(1, cell.index)};"
									></div>
								{/if}
							</div>
						</div>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</div>
