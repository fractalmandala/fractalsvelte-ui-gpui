<script lang="ts">
	import Select from '../src/lib/components/core/Select.svelte';
	const options = [
		{ value: 'a', label: 'Alpha' },
		{ value: 'b', label: 'Beta' },
		{ value: 'c', label: 'Gamma' }
	];
	const clearOpts = [
		{ value: 'x', label: 'One' },
		{ value: 'y', label: 'Two' },
		{ value: 'z', label: 'Three' }
	];
	const groups = [
		{ value: 'g1', label: 'Red', group: 'Warm' },
		{ value: 'g2', label: 'Blue', group: 'Cool' },
		{ value: 'g3', label: 'Teal', group: 'Cool', disabled: true }
	];
	const single = [{ value: 'solo', label: 'Solo' }];
	let picked = $state('b');
	let clr = $state('y');
	let colour = $state<string | undefined>(undefined);
	let frozen = $state<string | undefined>(undefined);
	let last = $state('none');
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; width: 100%;">
	<Select bind:value={picked} {options} label="Letters" onchange={(v: unknown) => (last = String(v))} />
	<Select bind:value={clr} options={clearOpts} label="Clearable" clearable />
	<Select bind:value={colour} options={groups} label="Grouped" placeholder="Pick a colour" />
	<Select bind:value={frozen} options={single} label="Frozen" disabled placeholder="Nothing here" />
	<div testid="state" style="color: red; font-size: 11px;">
		picked={picked} clr={clr} colour={colour} frozen={frozen} last={last}
	</div>
</div>
