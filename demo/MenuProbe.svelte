<script lang="ts">
	// Mount page for demo/menu-probe.ts: the shared menu list rendered standalone (label, separator,
	// disabled and danger rows), an empty boundary list, and a Popover-hosted instance proving the
	// list rides a floating layer the way DropdownMenu/ContextMenu consume it. Reported state echoes
	// as text for all_text().
	import { Menu, type MenuEntry } from '../src/lib/index.ts';
	import Popover from '@fractaldesign/gpuix-fractalsvelte/components/Popover.svelte';

	let sel = $state('none');
	let closeN = $state(0);
	let hostSel = $state('none');
	let hostOpen = $state(false);

	const items: MenuEntry[] = [
		{ id: 'copy', label: 'Copy', shortcut: '⌘C' },
		{ id: 'sep', separator: true },
		{ id: 'paste', label: 'Paste' },
		{ id: 'rename', label: 'Rename', disabled: true },
		{ id: 'remove', label: 'Remove', danger: true }
	];

	const record = (item: MenuEntry, i: number) => (sel = `${item.id}@${i}`);
	const hostItems: MenuEntry[] = [
		{ id: 'alpha', label: 'Alpha move' },
		{ id: 'beta', label: 'Beta move' }
	];
</script>

<div style="display: flex; flex-direction: column; gap: 14px; padding: 16px;">
	<div testid="m1">
		<Menu {items} label="Actions" onselect={record} onclose={() => (closeN += 1)} />
	</div>
	<div testid="m2">
		<Menu items={[]} label="Empty shelf" onselect={() => (sel = 'ghost')} />
	</div>
	<Popover open={hostOpen} onclose={() => (hostOpen = false)} side="bottom" align="start" testid="mn-pop" style="padding: 0px; border-radius: 0px; border-width: 0px; background-color: transparent;">
		<button testid="mn-trigger" class="button outline h-md mincurved" onclick={() => (hostOpen = !hostOpen)}>
			<text>Show hosted menu</text>
		</button>
		{#snippet content()}
			<Menu
				items={hostItems}
				onselect={(item) => (hostSel = item.id ?? '?')}
				onclose={() => (hostOpen = false)}
			/>
		{/snippet}
	</Popover>
	<div testid="state" style="font-size: 11px;">
		<text>sel={sel} closeN={closeN} hostOpen={hostOpen} hostSel={hostSel}</text>
	</div>
</div>
