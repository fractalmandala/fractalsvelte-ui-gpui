<script lang="ts">
	import Frame from '../src/lib/components/layout/Frame.svelte';
	import Button from '../src/lib/components/core/Button.svelte';

	let dyn = $state<'2-3' | '3-2'>('2-3');
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 12px; width: 100%;">
	<!-- Ratio row: three locked frames, each inside a px-wide parent so `wfull` resolves. -->
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<div style="width: 180px;">
			<Frame ratio="16-9" testid="f169">
				<text>MEDIA169</text>
			</Frame>
		</div>
		<div style="width: 140px;">
			<Frame ratio="1-1" testid="f11" surface="paneled">
				<text>MEDIA11</text>
			</Frame>
		</div>
		<div style="width: 120px;">
			<Frame ratio="9-16" testid="f916" shape="mincurved">
				<text>MEDIA916</text>
			</Frame>
		</div>
		<div style="width: 150px;">
			<Frame ratio="4-3" testid="f43" pad="pad-md">
				<text>PADMED</text>
			</Frame>
		</div>
	</div>

	<!-- Free-height frame with the in-flow caption bar, plus a state-driven ratio frame. -->
	<div style="display: flex; flex-direction: row; gap: 8px;">
		<div style="width: 260px;">
			<Frame testid="ffree" title="Frame title" text="Hand-rolled surface" align="xcenter">
				<text>FREEBODY</text>
			</Frame>
		</div>
		<div style="width: 120px;">
			<Frame ratio={dyn} testid="fdyn">
				<text>DYNMEDIA</text>
			</Frame>
		</div>
		<Button size="h-sm" onclick={() => (dyn = dyn === '2-3' ? '3-2' : '2-3')}>Swap ratio</Button>
	</div>
</div>
