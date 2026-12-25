<script lang="ts">
	import { Carousel } from '../src/lib/index.ts';

	let idx = $state(0);
	const items = [1, 2, 3, 4, 5, 6];
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 12px;">
	<Carousel items={items} bind:index={idx} perView={2} label="Deck">
		{#snippet slide(item: number, i: number)}
			<div style="padding: 10px; background-color: var(--bg-panel, #eee); border-radius: 6px;">
				<text>card{item}</text>
			</div>
		{/snippet}
	</Carousel>
	<div testid="state" style="color: red; font-size: 11px;">idx={idx}</div>
</div>
