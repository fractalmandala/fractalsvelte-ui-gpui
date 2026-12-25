<script lang="ts">
	import { TextMorph } from '../src/lib/index.ts';

	let stage = $state('Draft');
	let quiet = $state('Alpha');
	let note = $state('note to self');
</script>

<div style="display: flex; flex-direction: column; gap: 8px; padding: 8px; width: 100%;">
	<div class="row wmin0 min0" testid="tm-char">
		<TextMorph text={stage} />
	</div>
	<button testid="tm-mutate" onclick={() => (stage = stage === 'Draft' ? 'Drama' : 'Draft')}>Mutate</button>

	<div class="row wmin0 min0" testid="tm-static">
		<TextMorph text={quiet} animated={false} />
	</div>
	<button testid="tm-swap" onclick={() => (quiet = quiet === 'Alpha' ? 'Omega' : 'Alpha')}>Swap static</button>

	<div class="row wmin0 min0" testid="tm-word">
		<TextMorph text={note} unit="word" />
	</div>
	<button testid="tm-word-swap" onclick={() => (note = note === 'note to self' ? 'note to file' : 'note to self')}>Swap word</button>
</div>
