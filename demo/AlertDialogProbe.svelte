<script lang="ts">
	// Mount page for demo/alert-dialog-probe.ts.
	import { AlertDialog, Button } from '../src/lib/index.ts';

	let open = $state(false);
	let openL = $state(false);
	let prog = $state(false);
	let confirmed = $state(0);
	let cancelled = $state(0);
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px;">
	<AlertDialog
		bind:open
		title="Delete account"
		description="Everything goes."
		onconfirm={() => (confirmed += 1)}
		oncancel={() => (cancelled += 1)}
	>
		{#snippet trigger(h: { open: () => void })}
			<Button onclick={h.open}>Ask me</Button>
		{/snippet}
	</AlertDialog>
	<AlertDialog
		bind:open={openL}
		title="Working"
		confirmText="Yes do it"
		cancelText="Nope"
		loading
		onconfirm={() => (confirmed += 100)}
		oncancel={() => (cancelled += 100)}
	>
		{#snippet trigger(h: { open: () => void })}
			<Button onclick={h.open}>Ask loaded</Button>
		{/snippet}
	</AlertDialog>
	<AlertDialog
		bind:open={prog}
		title="Programmatic"
		confirmText="Go"
		onconfirm={() => (confirmed += 7)}
	>
		<text>Host-driven panel.</text>
	</AlertDialog>
	<button testid="ad-toggle-prog" class="button secondary h-sm mincurved" onclick={() => (prog = !prog)}>
		<text>Toggle prog</text>
	</button>
	<div testid="state" style="font-size: 11px;">
		<text>open={open} openL={openL} prog={prog} confirmed={confirmed} cancelled={cancelled}</text>
	</div>
</div>
