<script lang="ts">
	import { TextArea } from '../src/lib/index.ts';

	let bio = $state('initial draft');
	let last = $state('none');
	let frozen = $state('locked');
	let showError = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 8px; width: 100%;">
	<div testid="ta-main">
		<TextArea
			label="Biography"
			bind:value={bio}
			placeholder="write about you"
			helperText="Markdown allowed"
			error={showError ? 'Too long' : undefined}
			onchange={(v) => (last = v)}
		/>
	</div>
	<text testid="ta-state">last={last}</text>
	<button testid="ta-error" onclick={() => (showError = !showError)}>Toggle error</button>

	<!-- Side by side: GPUI honours `rows`, so a stacked ladder of 2/4/6 pushes the rest of the fixture
	     past the 538 px headless window. -->
	<div style="display: flex; flex-direction: row; gap: 10px; align-items: flex-start;">
		<div testid="ta-r2" style="width: 220px;"><TextArea value="two rows" rows={2} /></div>
		<div testid="ta-r4" style="width: 220px;"><TextArea value="four rows" rows={4} /></div>
		<div testid="ta-r6" style="width: 220px;"><TextArea value="six rows" rows={6} /></div>
	</div>
	<div testid="ta-ro">
		<TextArea label="Locked" bind:value={frozen} readonly />
	</div>
	<text testid="ta-ro-state">frozen={frozen}</text>
</div>
