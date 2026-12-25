<script lang="ts">
	import Resizable from '../src/lib/components/layout/Resizable.svelte';
	let info = $state('');
	let wide = $state(true);
	let collapsed = $state<'a' | 'b' | null>(null);
	function layout(e: { x: number; y: number; width: number; height: number }) {
		info = `${Math.round(e.width)}x${Math.round(e.height)}@${Math.round(e.x)},${Math.round(e.y)}`;
	}
</script>
<div style="width: 100%; height: 100%; padding: 12px; display: flex; flex-direction: column; gap: 8px;">
	<div
		testid="flow"
		onlayout={layout}
		style="width: {wide ? '80%' : '40%'}; height: 40px; background-color: #eee;"
	>
		<text style="font-size: 12px;">{info || 'no layout yet'}</text>
	</div>
	<div testid="row-a" style="width: 100px; height: 20px; background-color: #ccc;"></div>
	<div testid="row-b" style="width: 100px; height: 20px; background-color: #ddd;"></div>
	<div
		testid="toggle"
		onclick={() => (wide = !wide)}
		hitbox="self"
		style="width: 90px; height: 24px; border: 1px solid #999;"
	>
		<text style="font-size: 12px;">{wide ? 'wide' : 'narrow'}</text>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">wide={wide}</div>
	<!-- Resizable: stacked vertically so a long drag fits the 538 px headless cap. -->
	<div testid="resizable-host" style="display: flex; flex-direction: column; height: 300px;">
		<Resizable direction="vertical" bind:collapsed testid="resizable">
			{#snippet paneA()}
				<div testid="pane-a" style="padding: 4px;"><text style="font-size: 12px;">pane A</text></div>
			{/snippet}
			{#snippet paneB()}
				<div testid="pane-b" style="padding: 4px;"><text style="font-size: 12px;">pane B</text></div>
			{/snippet}
		</Resizable>
	</div>
	<div testid="rstate" style="color: red; font-size: 11px;">collapsed={collapsed ?? 'none'}</div>
</div>
