<script lang="ts">
	import { Collapsible } from '../src/lib/index.ts';

	let open = $state(false);
	let locked = $state(false);
	let custom = $state(false);
</script>

<div testid="cl" style="width: 520px;">
	<Collapsible title="Shipping details" bind:open>
		<text testid="body">Free over forty credits</text>
	</Collapsible>
</div>
<text testid="state">open={open}</text>
<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="pin" onclick={() => (open = !open)}>
	Pin open
</button>

<div testid="cl2" style="width: 520px;">
	<Collapsible title="Locked details" bind:open={locked} disabled>
		<text>Should stay hidden</text>
	</Collapsible>
</div>
<text testid="fstate">locked={locked}</text>

<div testid="cl3" style="width: 520px;">
	<Collapsible bind:open={custom}>
		{#snippet header({ isOpen, toggle })}
			<button
				class="row ycenter xcenter pointer px-md h-md mincurved ghost text-sm"
				testid="chead"
				onclick={toggle}
			>
				{isOpen ? 'Collapse mine' : 'Expand mine'}
			</button>
		{/snippet}
		<text>custom body here</text>
	</Collapsible>
</div>
<text testid="cstate">custom={custom}</text>
