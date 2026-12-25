<script lang="ts">
	// Mount page for demo/dialog-probe.ts: a prose dialog with every close path, a stubborn dialog
	// (no backdrop/Escape dismissal), and a full-size instance with the header X suppressed that the
	// host opens and closes programmatically. Reported state is echoed as text for all_text().
	import { Dialog, Button } from '../src/lib/index.ts';

	let open = $state(false);
	let stubborn = $state(false);
	let full = $state(false);
	let closes = $state(0);
	let fullCloses = $state(0);
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px;">
	<div testid="t1">
		<Dialog
			bind:open
			title="Delete file"
			description="This cannot be undone."
			onclose={() => (closes += 1)}
		>
			{#snippet trigger(h: { open: () => void })}
				<Button onclick={h.open}>Open dialog</Button>
			{/snippet}
			<text>The body of the dialog.</text>
			{#snippet footer()}
				<Button size="h-sm" variant="outline" onclick={() => (open = false)}>Done</Button>
			{/snippet}
		</Dialog>
	</div>
	<div testid="t2">
		<Dialog bind:open={stubborn} title="Stubborn" closeOnBackdrop={false} closeOnEscape={false}>
			{#snippet trigger(h: { open: () => void })}
				<Button onclick={h.open}>Open stubborn</Button>
			{/snippet}
			<text>Will not be dismissed.</text>
		</Dialog>
	</div>
	<div testid="t3">
		<Dialog
			bind:open={full}
			title="Wide panel"
			size="full"
			showCloseButton={false}
			onclose={() => (fullCloses += 1)}
		>
			<text>Full width body.</text>
			{#snippet footer()}
				<Button size="h-sm" variant="outline" onclick={() => (full = false)}>Close full</Button>
			{/snippet}
		</Dialog>
	</div>
	<button
		testid="dlg-programmatic"
		class="button secondary h-sm mincurved"
		onclick={() => (full = !full)}
	>
		<text>Toggle full</text>
	</button>
	<div testid="dlg-state" style="font-size: 11px;">
		<text>open={open} stubborn={stubborn} full={full} closes={closes} fullCloses={fullCloses}</text>
	</div>
</div>
