<script lang="ts">
	import Popover from '../src/lib/components/overlays/Popover.svelte';

	let log = $state('idle');
	let pinned = $state(true);
</script>

<div class="box gap-lg pad-lg bg-surface">
	<div class="row gap-md">
		<!-- press-driven, the DOM family's default mode: open / onOpenChange / the content handle -->
		<Popover onOpenChange={(o) => (log = `open:${o}`)}>
			Open panel
			{#snippet content(handle)}
				<text class="text-sm">Panel body text</text>
				<button class="row ycenter xcenter pointer weight-500 px-md h-md mincurved ghost text-md" onclick={handle.close}>Dismiss panel</button>
			{/snippet}
		</Popover>

		<!-- the built-in Popover.Close, a side/align rung and an explicit panelSurface -->
		<Popover showClose closeText="Done here" side="right" align="end" panelSurface="bg-panel" width="width-xs" panelPad="pad-sm">
			Side panel
			{#snippet content(handle)}
				<text class="text-sm">Right edge body</text>
				<text class="text-xs text-muted">{handle.open}</text>
			{/snippet}
		</Popover>

		<!-- hover-driven trigger (DOM Popover.Trigger.openOnHover), zero delays for the probe -->
		<Popover openOnHover openDelay={0} closeDelay={0}>
			Hover panel
			{#snippet content()}
				<text class="text-sm">Hover body text</text>
			{/snippet}
		</Popover>
	</div>

	<div class="row gap-md">
		<!-- forced open through the bindable DOM prop, toggled by a caller button -->
		<Popover open={pinned} side="top">
			Pinned panel
			{#snippet content()}
				<text class="text-sm">Pinned body text</text>
			{/snippet}
		</Popover>
		<button class="row ycenter xcenter pointer weight-500 px-md h-md mincurved outline text-md" onclick={() => (pinned = !pinned)}>
			Toggle pin
		</button>

		<!-- iconOnly trigger + the default width rung and padding -->
		<Popover iconOnly size="h-md" pad="">
			<text class="text-bs">P</text>
			{#snippet content()}
				<text class="text-sm">Icon panel body</text>
			{/snippet}
		</Popover>
	</div>

	<text class="text-sm text-secondary">state {log}</text>
</div>
