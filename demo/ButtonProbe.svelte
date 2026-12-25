<script lang="ts">
	// Mount page for demo/button-probe.ts. The barrel is the consumer entry point.
	import { Button } from '../src/lib/index.ts';
	import Icon from '../src/lib/components/core/Icon.svelte';
	import { klSearch, klChevronRight } from '../src/lib/icons/keylinestroke.ts';

	let clicks = $state(0);
	let selClicks = $state(0);
</script>

{#snippet lead()}
	<Icon icon={klSearch} />
{/snippet}
{#snippet trail()}
	<Icon icon={klChevronRight} />
{/snippet}

<div style="display: flex; flex-direction: column; gap: 14px; padding: 20px;">
	<div testid="w-prim">
		<Button ariaLabel="Go do it" onclick={() => (clicks += 1)}>Go</Button>
	</div>
	<div testid="w-ghost">
		<Button variant="ghost" onclick={() => (clicks += 1)}>Ghostly</Button>
	</div>
	<div testid="w-danger">
		<Button variant="danger" onclick={() => (clicks += 1)}>Risk</Button>
	</div>
	<div testid="w-sm">
		<Button size="h-sm" onclick={() => (clicks += 1)}>Small</Button>
	</div>
	<div testid="w-dis">
		<Button disabled onclick={() => (clicks += 1)}>Nope</Button>
	</div>
	<div testid="w-sel">
		<Button selected onclick={() => (selClicks += 1)}>Chosen</Button>
	</div>
	<div testid="w-slots">
		<Button leading={lead} trailing={trail}>Slotted</Button>
	</div>
	<div testid="state" style="font-size: 11px;">
		<text>clicks={clicks} sel={selClicks}</text>
	</div>
</div>
