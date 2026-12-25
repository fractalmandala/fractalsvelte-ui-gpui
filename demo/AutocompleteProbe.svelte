<script lang="ts">
	import Autocomplete from '../src/lib/components/forms/Autocomplete.svelte';

	const people = [
		{ value: 'ada', label: 'Ada Lovelace' },
		{ value: 'grace', label: 'Grace Hopper' },
		{ value: 'alan', label: 'Alan Turing' },
		{ value: 'bob', label: 'Bob Case', disabled: true },
		{ value: 'izzy', label: 'Izzy Wong' }
	];

	let v1 = $state('');
	let iv1 = $state('');
	let o1 = $state(false);
	let lastOpen = $state('none');
	let hot = $state('-');

	let v2 = $state<string[]>([]);
	let iv2 = $state('');

	let v3 = $state('');
	let iv3 = $state('');
</script>

<div style="display: flex; flex-direction: column; gap: 18px; padding: 20px; width: 100%;">
	<Autocomplete
		items={people}
		bind:value={v1}
		bind:inputValue={iv1}
		bind:open={o1}
		testid="ac1"
		placeholder="Search people"
		onOpenChange={(n: boolean) => (lastOpen = String(n))}
		onHighlightedChange={(h: string | null) => (hot = h ?? '-')}
	/>
	<Autocomplete type="multiple" items={people} bind:value={v2} bind:inputValue={iv2} testid="ac2" />
	<Autocomplete items={people} bind:value={v3} bind:inputValue={iv3} testid="ac3" allowDeselect />
	<Autocomplete items={people} testid="ac4" disabled placeholder="Locked" />
	<div testid="state">v1=[{v1}] iv1=[{iv1}] o1={o1} lastOpen={lastOpen} hot={hot} v2=[{v2.join('+')}] v3=[{v3}]</div>
</div>
