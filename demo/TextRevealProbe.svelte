<script lang="ts">
	import { TextReveal } from '../src/lib/index.ts';

	let text = $state('Spline\nmesh and light');
	let revealKey = $state(0);
	const replay = () => {
		revealKey++;
	};
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 8px; width: 100%;">
	<div testid="tr-lines">
		{#key revealKey}
			<TextReveal text={text} stagger={90} spring="snappy" />
		{/key}
	</div>
	<button testid="tr-replay" onclick={replay}>Replay reveal</button>

	<div testid="tr-char">
		<TextReveal text="abcdef" unit="char" stagger={40} spring="stiff" />
	</div>
</div>
