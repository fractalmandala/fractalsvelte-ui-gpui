<script lang="ts">
	import AspectRatio from '../src/lib/components/layout/AspectRatio.svelte';
	import Button from '../src/lib/components/core/Button.svelte';

	let dyn = $state(1);
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 12px; width: 100%;">
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<div style="width: 160px;">
			<AspectRatio testid="ar1">
				<text>ARSQUARE</text>
			</AspectRatio>
		</div>
		<div style="width: 240px;">
			<AspectRatio ratio={16 / 9} testid="ar169" shape="mincurved">
				<text>ARWIDE</text>
			</AspectRatio>
		</div>
		<div style="width: 120px;">
			<AspectRatio ratio={0.6} testid="artall" class="bg-surface">
				<text>ARTALL</text>
			</AspectRatio>
		</div>
	</div>

	<div style="display: flex; flex-direction: row; gap: 8px; align-items: flex-start;">
		<div style="width: 180px;">
			<AspectRatio ratio={dyn} testid="ardyn">
				<text>ARDYN</text>
			</AspectRatio>
		</div>
		<Button size="h-sm" onclick={() => (dyn = dyn === 1 ? 3 : 1)}>Stretch ratio</Button>
	</div>
</div>
