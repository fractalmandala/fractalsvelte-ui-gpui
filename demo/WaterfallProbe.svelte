<!-- Probe wrapper for the Waterfall port. Four instances, each isolating one honoured prop, laid
     out in two short rows so everything stays inside the 538 px headless band. Anchors follow the
     component's testid scheme: header `wN-header`, columns `wN-col-buy` / `wN-col-sell`, rows
     `wN-row-{side}-{i}`, price text `wN-price-{side}-{i}`, tracks `wN-track-{side}-{i}`, fills
     `wN-fill-{side}-{i}`. -->
<script lang="ts">
	import Waterfall from '../src/lib/components/display/Waterfall.svelte';
	import type { WaterfallLevelData } from '../src/lib/components/display/Waterfall.svelte';

	// w1: the default book — header on, derived axis (largest size 3000), two columns.
	const w1Bids: WaterfallLevelData[] = [
		{ price: 500.25, size: 1500 },
		{ price: 499.75, size: 3000 },
		{ price: 499.5, size: 800 }
	];
	const w1Asks: WaterfallLevelData[] = [
		{ price: 501.25, size: 2200 },
		{ price: 501.5, size: 900 },
		{ price: 502, size: 500 }
	];
	// w2: one-sided ladder, no caption row, integer prices.
	const w2Bids: WaterfallLevelData[] = [{ price: 500.125, size: 700 }];
	// w3: the staggered row entrance (clock-driven). Eight rows so the 60 ms ladder stays
	// mid-flight across the probe's first read even with headless mount latency.
	const w3Bids: WaterfallLevelData[] = [
		{ price: 99.5, size: 1000 },
		{ price: 99.45, size: 2000 },
		{ price: 99.4, size: 3000 },
		{ price: 99.35, size: 4000 },
		{ price: 99.3, size: 5000 },
		{ price: 99.25, size: 6000 },
		{ price: 99.2, size: 7000 },
		{ price: 99.15, size: 8000 }
	];
	// w4: pinned axis, live-tick fills, round tracks, compact size labels, custom captions.
	const w4Bids: WaterfallLevelData[] = [{ price: 64.5, size: 4000 }];
	const w4Asks: WaterfallLevelData[] = [
		{ price: 64.75, size: 1500 },
		{ price: 65, size: 2400000 }
	];
</script>

<div class="box gap-sm pad-sm bg-main text-primary" style="width: 100%;">
	<text class="text-sm">Waterfall probe</text>

	<div class="row gap-md" style="width: 100%;">
		<div style="width: 320px;">
			<Waterfall testid="w1" bids={w1Bids} asks={w1Asks} />
		</div>
		<div style="width: 320px;">
			<Waterfall testid="w3" bids={w3Bids} asks={w3Bids} reveal />
		</div>
	</div>

	<div class="row gap-md" style="width: 100%;">
		<div style="width: 320px;">
			<Waterfall testid="w2" bids={w2Bids} asks={w1Asks} side="buy" showHeader={false} decimals={0} />
		</div>
		<div style="width: 320px;">
			<Waterfall
				testid="w4"
				bids={w4Bids}
				asks={w4Asks}
				maxVolume={10000}
				animate
				shape="round"
				barHeight="h-md"
				gap="gap-sm"
				priceLabel="BID"
				sizeLabel="ASK"
			/>
		</div>
	</div>
</div>
