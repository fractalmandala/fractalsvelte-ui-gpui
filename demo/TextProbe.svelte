<script lang="ts">
	// Probe wrapper for the Text hitbox fix. Direct imports; the barrel is orchestrator-owned.
	import Text from '../src/lib/components/typography/Text.svelte';
	import Icon from '../src/lib/components/core/Icon.svelte';
	import { klStar } from '../src/lib/icons/keylinestroke.ts';

	let n = $state(0);
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px;">
	<Text onclick={() => (n += 1)}>Tap text</Text>
	<Text textsize="text-lg" onclick={() => (n += 10)}>
		<Icon icon={klStar} size={20} />
		<text>Starred</text>
	</Text>
	<Text onclick={() => (n += 100)}>
		<div style="width: 18px; height: 18px; background-color: rgb(51, 51, 51);"></div>
	</Text>
	<div testid="state" style="color: red; font-size: 11px;">n={n}</div>
</div>
