<script lang="ts">
	import HoverCard from '../src/lib/components/overlays/HoverCard.svelte';

	let log = $state('idle');
	let pinned = $state(true);
</script>

<div class="box gap-lg pad-lg bg-surface">
	<div class="row gap-md">
		<!-- the family's own mode: uncontrolled, hover opens it, leaving closes it -->
		<HoverCard openDelay={0} closeDelay={0} onOpenChange={(o) => (log = `open:${o}`)}>
			byline link
			{#snippet content(handle)}
				<text class="text-bs weight-500">Render Bot</text>
				<text class="text-sm text-secondary lh15">Posts mandelbrot frames. Joined 2 cycles ago.</text>
				<text class="text-xs text-muted">{handle.open}</text>
			{/snippet}
		</HoverCard>
	</div>

	<div class="row gap-md">
		<!-- forced open through the bindable DOM prop, with the built-in HoverCard.Close writing back -->
		<HoverCard bind:open={pinned} side="bottom" showClose closeText="Close card" width="width-xs" panelSurface="bg-overlay">
			Pinned card
			{#snippet content()}
				<text class="text-sm">Pinned card body</text>
			{/snippet}
		</HoverCard>
		<button class="row ycenter xcenter pointer weight-500 px-md h-md mincurved outline text-md" onclick={() => (pinned = !pinned)}>
			Toggle pin
		</button>

		<!-- disabled beats the force, so this card never paints -->
		<HoverCard open={true} disabled>
			Locked card
			{#snippet content()}
				<text class="text-sm">Locked card body</text>
			{/snippet}
		</HoverCard>
	</div>

	<div class="row gap-md">
		<!-- DOM openOnHover={false}: the card opens on press and Escape settles it -->
		<HoverCard openOnHover={false} side="top" panelPad="pad-sm">
			Press card
			{#snippet content()}
				<text class="text-sm">Press card body</text>
			{/snippet}
		</HoverCard>
	</div>

	<text class="text-sm text-secondary">state {log}</text>
</div>
