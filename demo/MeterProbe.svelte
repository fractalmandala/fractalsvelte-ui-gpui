<script lang="ts">
	import { Meter } from '../src/lib/index.ts';

	// One shared value, driven from outside, so the probe watches the zone flip live.
	let value = $state(50);
	const fmt = (v: number) => `${v.toFixed(1)} pct`;
</script>

<div class="box" style="width: 100%;">
	<button testid="bump" onclick={() => (value = Math.min(100, value + 25))}>bump</button>
	<text testid="m-state">value={value}</text>

	<div testid="m-live" style="width: 300px;">
		<Meter value={value} low={20} high={80} optimum={50} size="h-md" label="Load" showValue formatValue={fmt} />
	</div>

	<div testid="m-plain" style="width: 300px;">
		<Meter value={40} />
	</div>

	<div testid="m-tone" style="width: 300px;">
		<Meter value={12} low={20} high={80} tone="text-warning" showValue />
	</div>

	<!-- The one tone whose var() name is not the palette's: `text-theme` strips to `theme`, while the
	     sheet defines `--theme-color`. If the nested fallback does not save it, GPUI drops the fill. -->
	<div testid="m-theme" style="width: 300px;">
		<Meter value={60} tone="text-theme" showValue />
	</div>

	<div testid="m-v" style="width: 200px;">
		<Meter value={25} min={0} max={50} size="h-lg" direction="vertical" />
	</div>
</div>
