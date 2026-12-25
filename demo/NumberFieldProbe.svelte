<script lang="ts">
	import { NumberField } from '../src/lib/index.ts';

	let count = $state(5);
	let last = $state('none');
	let ro = $state(9);
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 12px;">
	<NumberField bind:value={count} min={0} max={12} step={3} label="Quantity" onchange={(v: number) => (last = String(v))} />
	<NumberField bind:value={ro} readonly label="Frozen" />
	<div testid="state" style="color: red; font-size: 11px;">count={count} ro={ro} last={last}</div>
</div>
