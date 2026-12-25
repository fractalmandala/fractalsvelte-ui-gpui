<!-- Probe fixture for the EmptyState port: a full zero-state with custom icon slot, description and CTA actions (each wired to $state echoed as a text testid), plus a default-instance one (no title, children slot only) to prove the 'No items' fallback and slot optionality. -->
<script lang="ts">
	import { EmptyState, Button, Icon } from '../src/lib/index.ts';
	import { klSparkles } from '../src/lib/icons/keylinestroke.ts';

	let created = $state(0);
</script>

<div style="display: flex; flex-direction: column; gap: 20px; padding: 16px; width: 100%;">
	<div testid="es-full" style="width: 100%;">
		<EmptyState
			title="No runs yet"
			description="Start a run to see it listed here."
			surface="bg-surface"
			border="border-dashed"
			shape="modern"
			padding="pad-md"
			shadow="shad-lg"
			icon={spark}
			actions={acts}
		/>
	</div>
	<div testid="es-default" style="width: 100%;">
		<EmptyState children={extra} />
	</div>
	<text testid="es-state" style="color: red; font-size: 11px;">created={created}</text>
</div>

{#snippet spark()}
	<Icon icon={klSparkles} class="text-theme" />
{/snippet}

{#snippet acts()}
	<Button size="h-sm" onclick={() => (created += 1)}>Start a run</Button>
	<Button size="h-sm" variant="secondary" onclick={() => (created = 0)}>Reset</Button>
{/snippet}

{#snippet extra()}
	<text class="text-xs text-muted">children slot body</text>
{/snippet}
