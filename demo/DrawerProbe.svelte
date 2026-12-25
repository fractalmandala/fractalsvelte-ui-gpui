<script lang="ts">
	// Mount page for demo/drawer-probe.ts: a default right drawer with every close path, a bottom
	// sheet, and a left drawer without the header X opened programmatically by the host. Reported
	// state is echoed as text for all_text().
	import { Drawer, Button } from '../src/lib/index.ts';

	let open = $state(false);
	let bot = $state(false);
	let left = $state(false);
	let closes = $state(0);
	let botCloses = $state(0);
	let leftCloses = $state(0);
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px;">
	<Drawer bind:open title="Drawer log" description="side panel" onclose={() => (closes += 1)}>
		{#snippet trigger(h: { open: () => void })}
			<Button onclick={h.open}>Open drawer</Button>
		{/snippet}
		<text>Row one of the drawer.</text>
		<text>Row two of the drawer.</text>
		{#snippet footer()}
			<Button size="h-sm" variant="outline" onclick={() => (open = false)}>Archive</Button>
		{/snippet}
	</Drawer>
	<Drawer bind:open={bot} placement="bottom" title="Sheet" onclose={() => (botCloses += 1)}>
		{#snippet trigger(h: { open: () => void })}
			<Button onclick={h.open}>Open sheet</Button>
		{/snippet}
		<text>Sheet body.</text>
	</Drawer>
	<Drawer bind:open={left} placement="left" title="Left rail" showCloseButton={false} onclose={() => (leftCloses += 1)}>
		<text>Rail content.</text>
	</Drawer>
	<button testid="drw-toggle-left" class="button secondary h-sm mincurved" onclick={() => (left = !left)}>
		<text>Toggle left</text>
	</button>
	<div testid="state" style="font-size: 11px;">
		<text>open={open} bot={bot} left={left} closes={closes} botCloses={botCloses} leftCloses={leftCloses}</text>
	</div>
</div>
