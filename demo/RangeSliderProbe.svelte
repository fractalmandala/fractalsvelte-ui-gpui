<script lang="ts">
	import RangeSlider from '../src/lib/components/forms/RangeSlider.svelte';
	let from = $state(10);
	let to = $state(60);
	let last = $state('none');
	let stepFrom = $state(0);
	let stepTo = $state(100);
	let frozenFrom = $state(20);
	let frozenTo = $state(80);
	let vFrom = $state(20);
	let vTo = $state(80);
</script>
<div style="display: flex; flex-direction: column; gap: 20px; padding: 20px; width: 100%;">
	<RangeSlider bind:from={from} bind:to={to} showValue label="Span" min={0} max={100} onchange={(r: { from: number; to: number }) => (last = `${r.from}-${r.to}`)} />
	<RangeSlider bind:from={stepFrom} bind:to={stepTo} label="Stepped" step={25} min={0} max={100} />
	<RangeSlider bind:from={frozenFrom} bind:to={frozenTo} label="Frozen" disabled min={0} max={100} />
	<RangeSlider bind:from={vFrom} bind:to={vTo} label="Vert" direction="vertical" tone="text-warning" min={0} max={100} />
	<div testid="state" style="color: red; font-size: 11px;">from={from} to={to} last={last} stepFrom={stepFrom} stepTo={stepTo} frozen={frozenFrom}-{frozenTo} vfrom={vFrom} vto={vTo}</div>
</div>
