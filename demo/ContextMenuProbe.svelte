<script lang="ts">
	// Probe wrapper for the ContextMenu hitbox fix. Direct imports; the barrel is orchestrator-owned.
	import ContextMenu from '../src/lib/components/core/ContextMenu.svelte';

	let picked = $state('none');
	const items = [{ id: 'rename', label: 'Rename thing', onselect: () => (picked = 'rename') }];
</script>

<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px;">
	<ContextMenu {items} label="Actions">
		<div testid="region-box" style="width: 160px; height: 60px; background-color: rgb(200, 120, 60);">
			<text>Region</text>
		</div>
	</ContextMenu>
	<div testid="state" style="color: red; font-size: 11px;">picked={picked}</div>
</div>
