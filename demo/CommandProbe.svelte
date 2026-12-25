<script lang="ts">
	// Mount page for demo/command-probe.ts: a ⌘K palette with grouped items, an item-level onselect,
	// a children footer snippet, and a second instance on a custom shortcut with no trigger button
	// and a custom empty message. Reported state is echoed as text for all_text().
	import { Command, Button, type CommandGroup } from '../src/lib/index.ts';

	let open = $state(false);
	let openJ = $state(false);
	let picked = $state('none');
	let itemFired = $state('none');

	const groups: CommandGroup[] = [
		{
			category: 'Edit',
			items: [
				{ id: 'undo', label: 'Undo', description: 'Revert last change', shortcut: '⌘Z', onselect: () => (itemFired = 'undo') },
				{ id: 'redo', label: 'Redo', description: 'Reapply the change' }
			]
		},
		{ category: 'View', items: [{ id: 'zoom', label: 'Zoom in', description: 'Enlarge the canvas' }] }
	];

	const groupsJ: CommandGroup[] = [{ category: 'File', items: [{ id: 'save', label: 'Save all', description: 'Write to disk' }] }];
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px;">
	<Command bind:open {groups} onselect={(id) => (picked = id)}>
		{#snippet trigger(h: { open: () => void })}
			<Button onclick={h.open}>Open palette</Button>
		{/snippet}
		<text testid="cmd-foot">Palette footer</text>
	</Command>
	<Command bind:open={openJ} shortcut="j" emptyMessage="Nothing matches" groups={groupsJ} onselect={(id) => (picked = id)} />
	<div testid="state" style="font-size: 11px;">
		<text>open={open} openJ={openJ} picked={picked} itemFired={itemFired}</text>
	</div>
</div>
