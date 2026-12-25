<script lang="ts">
	import Tooltip from '../src/lib/components/overlays/Tooltip.svelte';

	let pinned = $state(true);
	let log = $state('idle');
</script>

<div class="box gap-lg pad-lg bg-surface">
	<div class="row gap-md">
		<!-- pinned open: the forced `open` stands in for the DOM's bindable open -->
		<Tooltip tip="Copy the render URL" open={pinned} onOpenChange={(o) => (log = `open:${o}`)}>
			Copy
		</Tooltip>

		<!-- uncontrolled: hidden until hover/focus -->
		<Tooltip tip="Hover-to-reveal tip" delayDuration={0}>
			Archive
		</Tooltip>

		<!-- disabled wins over the force, so this tip never paints -->
		<Tooltip tip="Never shown" open={true} disabled={true}>
			Locked
		</Tooltip>
	</div>

	<div class="row gap-md">
		<!-- surface + width rung + larger bubble text -->
		<Tooltip
			tip="A much longer tooltip body that has to wrap onto several lines under the small width rung"
			open={true}
			side="bottom"
			surface="bg-overlay"
			width="width-sm"
			panelTextSize="text-sm"
		>
			Wrapped
		</Tooltip>

		<!-- side/align rungs and the trigger's own visual props -->
		<Tooltip tip="Right aligned tip" open={true} side="right" align="end" variant="primary" size="h-md" shape="curved">
			Share
		</Tooltip>

		<!-- icon-only trigger, snippet tip -->
		<Tooltip open={true} side="left" iconOnly={true} tip="Icon trigger">
			<text class="text-bs">G</text>
		</Tooltip>

		<button class="row ycenter xcenter pointer weight-500 px-md h-md mincurved outline text-md" onclick={() => (pinned = !pinned)}>
			Toggle pin
		</button>
	</div>

	<text class="text-sm text-secondary">state {log}</text>
</div>
