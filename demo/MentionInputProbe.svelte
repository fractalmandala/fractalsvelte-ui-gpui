<script lang="ts">
	import MentionInput from '../src/lib/components/forms/MentionInput.svelte';

	const roster = [
		{ value: 'ada', label: 'Ada', detail: 'computers' },
		{ value: 'grace', label: 'Grace', detail: 'navy' },
		{ value: 'alan', label: 'Alan', disabled: true }
	];

	const symbolsOpts = [
		{ value: 'rocket', label: 'rocket' },
		{ value: 'rock', label: 'rock' }
	];

	let v1 = $state('');
	let q1 = $state('');
	let o1 = $state(false);
	let sel = $state('none');

	let v2 = $state('');
	let o2 = $state(false);

	let v3 = $state('');
	let o3 = $state(false);

	let v4 = $state('');
	let o4 = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: 18px; padding: 20px; width: 100%;">
	<MentionInput
		label="Mention a teammate"
		options={roster}
		bind:value={v1}
		bind:query={q1}
		bind:open={o1}
		testid="mi1"
		fieldPlaceholder="Say something"
		onSelect={(s: { label: string }) => (sel = s.label)}
	/>
	<MentionInput
		label="Emoji"
		symbols={['@', ':']}
		options={symbolsOpts}
		bind:value={v2}
		bind:open={o2}
		testid="mi2"
	/>
	<MentionInput
		label="Empty"
		options={roster}
		bind:value={v3}
		bind:open={o3}
		testid="mi3"
		showWhenEmpty
	/>
	<MentionInput label="Locked" options={roster} bind:value={v4} bind:open={o4} testid="mi4" disabled />
	<div testid="state">
		text=[{v1}] q={q1} o1={o1} sel={sel} t2=[{v2}] o2={o2} o3={o3} o4={o4}
	</div>
</div>
