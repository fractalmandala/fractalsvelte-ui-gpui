<script lang="ts">
	import InlineEdit from '../src/lib/components/forms/InlineEdit.svelte';
	import type { InlineEditPhase } from '../src/lib/components/forms/InlineEdit.svelte';

	let title = $state('Studio');
	let nick = $state('');
	let locked = $state('Locked');
	let bio = $state('');
	let saves = $state(0);
	let phases = $state<InlineEditPhase>('idle');
	let bioPhase = $state<InlineEditPhase>('idle');

	function saveNick(next: string) {
		saves += 1;
		return Promise.resolve();
	}
	// Rejects a beat later so the probe can observe the `pending` leg before the
	// rollback lands.
	function failBio() {
		return new Promise((_resolve, reject) => {
			setTimeout(() => reject(new Error('nope')), 220);
		});
	}
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px; width: 100%;">
	<InlineEdit label="Title" bind:value={title} testid="ie1" />
	<InlineEdit
		label="Nickname"
		bind:value={nick}
		placeholder="type a nickname"
		onSave={saveNick}
		onPhaseChange={(p: InlineEditPhase) => (phases = p)}
		testid="ie2"
	/>
	<InlineEdit label="Locked" bind:value={locked} disabled testid="ie3" />
	<InlineEdit
		label="Bio"
		bind:value={bio}
		onSave={failBio}
		onPhaseChange={(p: InlineEditPhase) => (bioPhase = p)}
		emptyText="Set a bio"
		placeholder="tell us"
		testid="ie4"
	/>
	<div testid="state" style="color: red; font-size: 11px;">
		title={title} nick={nick} locked={locked} bio={bio} saves={saves} phase={phases}
		biophase={bioPhase}
	</div>
</div>
