<script lang="ts">
	let grown = $state(false);
	let shown = $state(true);
</script>
<div style="display: flex; flex-direction: column; gap: 8px; padding: 16px; width: 100%; height: 100%;">
	<div testid="row" style="display: flex; gap: 8px;">
		<div testid="one" style="width: 80px; height: 30px; background-color: #cccccc;">
			<div testid="nested" style="width: 40px; height: 10px; background-color: #888888;"></div>
		</div>
		<div testid="two" style="width: {grown ? '160px' : '80px'}; height: 30px; background-color: #dddddd;"></div>
		{#if shown}
			<div testid="three" style="width: 30px; height: 30px; background-color: #eeeeee;"></div>
		{/if}
	</div>
	<div
		testid="grow"
		onclick={() => (grown = !grown)}
		hitbox="self"
		style="width: 80px; height: 24px; border: 1px solid #999999;"
	>
		<text style="font-size: 12px;">{grown ? 'shrink' : 'grow'}</text>
	</div>
	<div
		testid="hide"
		onclick={() => (shown = !shown)}
		hitbox="self"
		style="width: 80px; height: 24px; border: 1px solid #999999;"
	>
		<text style="font-size: 12px;">{shown ? 'hide' : 'show'}</text>
	</div>
	<div testid="state" style="font-size: 11px; color: red;">grown={grown} shown={shown}</div>
</div>
