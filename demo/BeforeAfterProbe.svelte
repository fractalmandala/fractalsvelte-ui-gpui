<script lang="ts">
	import { BeforeAfter } from '../src/lib/index.ts';

	let split = $state(50);
	let fixed = $state(30);
</script>

{#snippet offBefore()}
	<text>OffBefore</text>
{/snippet}
{#snippet offAfter()}
	<text>OffAfter</text>
{/snippet}

<div style="display: flex; flex-direction: column; gap: 14px; padding: 12px;">
	<div testid="ba" style="width: 420px;">
		<BeforeAfter bind:value={split} labels={{ before: 'BEFORECHIP', after: 'AFTERCHIP' }}>
			{#snippet before()}
				<text class="weight-600">BPane</text>
			{/snippet}
			{#snippet after()}
				<text class="weight-600">APane</text>
			{/snippet}
		</BeforeAfter>
	</div>
	<div testid="ba-off" style="width: 300px;">
		<BeforeAfter bind:value={fixed} disabled before={offBefore} after={offAfter} />
	</div>
	<div testid="state" style="color: red; font-size: 11px;">split={split.toFixed(0)} fixed={fixed.toFixed(0)}</div>
</div>
