<script lang="ts">
	let n = $state(0);
	let outer = $state(0);
	let key = $state('none');
</script>
<div
	style="width: 100%; height: 100%; padding: 12px;"
	testid="outer"
	onclick={() => (outer = outer + 1)}
>
	<div
		onclick={() => (n = n + 1)}
		hitbox="self"
		testid="box"
		style="width: 200px; height: 40px; background-color: transparent; border: 1px solid #999; display: flex; align-items: center;"
	>
		<text style="font-size: 12px;">clicked {n}</text>
	</div>
	<div
		onkeydown={(e) => (key = e.key)}
		tabindex={0}
		hitbox="self"
		testid="keyzone"
		style="width: 200px; height: 32px; margin-top: 8px; border: 1px solid #999; display: flex; align-items: center;"
	>
		<text style="font-size: 12px;">press a key here</text>
	</div>
	<div testid="state" style="margin-top: 8px; color: red; font-size: 11px;">
		box={n} outer={outer} key={key}
	</div>
</div>
