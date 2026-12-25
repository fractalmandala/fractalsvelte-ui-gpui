<script lang="ts">
	// Mount page for demo/combobox-probe.ts: a searchable field with a floating suggestion panel, split
	// into instances so each check starts from a fresh draft (the port keeps the draft open-and-shut, it
	// only clears on a pick): main filter field, disabled-option field, pick/keyboard field, disabled
	// root, error rung, and a custom empty-snippet field. Reported state echoes as text.
	import { Combobox, type SelectOption } from '../src/lib/index.ts';

	let a = $state<string | number | null>(null);
	let c = $state<string | number | null>(null);
	let chosen = $state('none');

	const people: SelectOption[] = [
		{ value: 'ada', label: 'Ada Lovelace' },
		{ value: 'grace', label: 'Grace Hopper' },
		{ value: 'alan', label: 'Alan Turing' }
	];
	const locked: SelectOption[] = [
		{ value: 'bob', label: 'Bob Locked', disabled: true },
		{ value: 'carol', label: 'Carol Open' }
	];
	const pets: SelectOption[] = [
		{ value: 'p1', label: 'Panda' },
		{ value: 'p2', label: 'Fennec' }
	];
	const off: SelectOption[] = [{ value: 'z1', label: 'Zed' }];
	const err: SelectOption[] = [{ value: 'e1', label: 'Error target' }];
	const snippetOpts: SelectOption[] = [{ value: 's1', label: 'Snipe' }];
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px;">
	<Combobox options={people} bind:value={a} label="People" onchoose={(o) => (chosen = `A:${o.value}`)} />
	<Combobox options={locked} bind:value={a} onchoose={(o) => (chosen = `B:${o.value}`)} />
	<Combobox options={people} bind:value={c} onchoose={(o) => (chosen = `C:${o.value}`)} />
	<Combobox options={off} disabled placeholder="Locked field" />
	<Combobox options={err} error="Pick a target" />
	<Combobox options={snippetOpts} emptyText="Default empty">
		{#snippet empty()}
			<text>Custom empty view</text>
		{/snippet}
	</Combobox>
	<div testid="state" style="font-size: 11px;">
		<text>valueA={a} valueC={c} chosen={chosen}</text>
	</div>
</div>
