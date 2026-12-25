<script lang="ts">
	// Mount page for demo/input-probe.ts.
	import { Input } from '../src/lib/index.ts';
	import Icon from '../src/lib/components/core/Icon.svelte';
	import { klSearch, klChevronRight } from '../src/lib/icons/keylinestroke.ts';

	let v1 = $state('abc');
	let changes = $state(0);
	let v3 = $state('locked');
	let v5 = $state('nope');
</script>

{#snippet lead()}
	<Icon icon={klSearch} />
{/snippet}
{#snippet trail()}
	<Icon icon={klChevronRight} />
{/snippet}

<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px; width: 340px;">
	<div testid="w1">
		<Input bind:value={v1} clearable label="Name" helperText="pick one" onchange={() => (changes += 1)} />
	</div>
	<div testid="w2">
		<Input value="oops" error="Email is wrong" helperText="Never shown" />
	</div>
	<div testid="w3">
		<Input bind:value={v3} readonly onchange={() => (changes += 100)} />
	</div>
	<div testid="w4">
		<Input value="slot" leading={lead} trailing={trail} />
	</div>
	<div testid="w5">
		<Input bind:value={v5} clearable disabled />
	</div>
	<div testid="state" style="font-size: 11px;">
		<text>v1={v1} v3={v3} changes={changes}</text>
	</div>
</div>
