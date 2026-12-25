<script lang="ts">
	import Icon from '../src/lib/components/core/Icon.svelte';
	import { klHeart, klX, klPlus } from '../src/lib/icons/keylinestroke.ts';
	let swapped = $state(false);
</script>

<div style="display: flex; gap: 8px; padding: 20px; width: 100%; color: #ff0000; background-color: #ffffff;">
	<Icon icon={klHeart} size={24} label="Favourite" />
	<Icon icon={klX} size={24} />
	<Icon icon={klPlus} size="h-lg" />
	<Icon icon={klX} size={20} strokeWidth={4} />
	<Icon icon={swapped ? klPlus : klHeart} />
	<div
		testid="swap"
		onclick={() => (swapped = !swapped)}
		hitbox="self"
		style="width: 70px; height: 24px; border: 1px solid #999;"
	>
		<text style="font-size: 12px;">swap</text>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">swapped={swapped}</div>
</div>
