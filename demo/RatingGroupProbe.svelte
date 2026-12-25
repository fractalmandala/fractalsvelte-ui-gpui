<script lang="ts">
	import RatingGroup from '../src/lib/components/forms/RatingGroup.svelte';

	let v = $state(0);
	let ro = $state(2);
	let dv = $state(0);
	let hv = $state(0);
	let last = $state('none');
</script>

<div style="display: flex; flex-direction: column; gap: 20px; padding: 24px; width: 100%;">
	<RatingGroup bind:value={v} testid="rg" onValueChange={(n: number) => (last = String(n))} />
	<RatingGroup bind:value={ro} testid="rgro" readonly />
	<RatingGroup bind:value={dv} testid="rgd" disabled />
	<RatingGroup bind:value={hv} testid="rgh" allowHalf tone="success" />
	<div testid="state" style="color: red; font-size: 11px;">v={v} ro={ro} d={dv} h={hv} last={last}</div>
</div>
