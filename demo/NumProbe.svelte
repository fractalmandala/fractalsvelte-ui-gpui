<script lang="ts">
	import NumberField from '../src/lib/components/forms/NumberField.svelte';
	let num = $state(7);
	let half = $state(1);
	let last = $state('none');
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; width: 100%;">
	<NumberField bind:value={num} min={0} max={10} onchange={(v: number) => (last = String(v))} />
	<NumberField bind:value={half} min={0} max={2} step={0.5} label="Half" />
	<NumberField value={3} readonly controls={false} label="ReadOnly" />
	<NumberField value={1} disabled controls={false} label="DisabledField" />
	<div testid="state" style="color: red; font-size: 11px;">num={num} half={half} last={last}</div>
</div>
