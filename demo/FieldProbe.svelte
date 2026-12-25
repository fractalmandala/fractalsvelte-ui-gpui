<script lang="ts">
	import { Field, Input, Text } from '../src/lib/index.ts';

	let showError = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 8px; width: 100%;">
	<Field
		label="Display name"
		description="Shown on your profile"
		helperText="Letters and spaces only"
		error={showError ? 'Name is taken' : undefined}
		required
		counter="12/20"
	>
		<div testid="f-ctl" class="bg-input pad-sm"><Text>type here</Text></div>
	</Field>

	<button testid="f-toggle" onclick={() => (showError = !showError)}>Toggle error</button>

	<Field label="Quiet field">
		<div testid="f-ctl2" class="bg-input pad-sm"><Text>no helper</Text></div>
	</Field>
</div>
