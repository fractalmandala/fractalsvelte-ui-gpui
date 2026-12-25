<script lang="ts">
	import Alert from '../src/lib/components/core/Alert.svelte';
	import { klHeart } from '../src/lib/icons/keylinestroke.ts';
	let closes = $state(0);
	let dismissed = $state('none');
	let acted = $state('none');
</script>
<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; width: 100%;">
	<Alert message="info" title="Heads up" description="Plain info." testid="a-info" />
	<Alert
		message="danger"
		title="Failed"
		description="The build broke."
		dismissible
		testid="a-danger"
		onclose={() => {
			closes = closes + 1;
			dismissed = 'danger';
		}}
	/>
	<Alert messageText="text-success" title="Saved" description="Everything synced." testid="a-text">
		Alert body copy
	</Alert>
	<Alert message="warning" title="With actions" description="Quota low." icon={klHeart} testid="a-actions">
		{#snippet actions()}
			<div
				testid="retry"
				onclick={() => (acted = 'retry')}
				hitbox="self"
				style="width: 70px; height: 22px; border: 1px solid #999;"
			>
				<text style="font-size: 12px;">Retry</text>
			</div>
		{/snippet}
	</Alert>
	<div testid="state" style="color: red; font-size: 11px;">closes={closes} dismissed={dismissed} acted={acted}</div>
</div>
