<script lang="ts">
	import Slider from '../src/lib/components/forms/Slider.svelte';
	import RangeSlider from '../src/lib/components/forms/RangeSlider.svelte';
	let level = $state(40);
	let stepv = $state(0);
	let frozen = $state(50);
	let last = $state('none');
	let vlevel = $state(40);
	let vlast = $state('none');
	let vfrom = $state(0);
	let vto = $state(100);
</script>
<div style="display: flex; flex-direction: column; gap: 20px; padding: 24px; width: 100%;">
	<Slider bind:value={level} showValue label="Level" min={0} max={100} onchange={(v: number) => (last = String(v))} />
	<Slider bind:value={stepv} showValue label="Stepped" step={25} min={0} max={100} />
	<Slider bind:value={frozen} showValue label="Frozen" disabled min={0} max={100} />
	<div style="display: flex; flex-direction: row; gap: 40px;">
		<Slider bind:value={vlevel} label="Vertical" direction="vertical" tone="text-success" min={0} max={100} onchange={(v: number) => (vlast = String(v))} />
		<RangeSlider bind:from={vfrom} bind:to={vto} label="VRange" direction="vertical" tone="text-warning" min={0} max={100} />
	</div>
	<div testid="state" style="color: red; font-size: 11px;">level={level} stepv={stepv} frozen={frozen} last={last} vlevel={vlevel} vlast={vlast} vfrom={vfrom} vto={vto}</div>
</div>
