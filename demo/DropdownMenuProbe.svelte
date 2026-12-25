<script lang="ts">
	// Mount page for demo/dropdown-menu-probe.ts: a populated menu (label, separator, disabled and
	// danger rows), a closeOnSelect={false} instance, a children-snippet body with its own close
	// handle, a right-side placement, and an empty-items boundary — plus a host button driving
	// bind:open. Reported state echoes as text for all_text().
	import { DropdownMenu, type DropdownMenuItem } from '../src/lib/index.ts';

	let open1 = $state(false);
	let close1 = $state(0);
	let close2 = $state(0);
	let fired = $state('none');

	const run = (id: string) => () => (fired = id);

	const items: DropdownMenuItem[] = [
		{ id: 'copy', label: 'Copy', shortcut: '⌘C', onclick: run('copy') },
		{ id: 'sep', separator: true },
		{ id: 'paste', label: 'Paste', onclick: run('paste') },
		{ id: 'rename', label: 'Rename', disabled: true, onclick: run('rename') },
		{ id: 'remove', label: 'Remove', danger: true, onclick: run('remove') }
	];
</script>

<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px;">
	<DropdownMenu bind:open={open1} onclose={() => (close1 += 1)} items={items} label="Clipboard">
		{#snippet trigger(h: { open: boolean; toggle: () => void })}
			<button testid="dm-open1" class="button outline h-md mincurved" onclick={h.toggle}>
				<text>Menu actions</text>
			</button>
		{/snippet}
	</DropdownMenu>
	<DropdownMenu
		closeOnSelect={false}
		onclose={() => (close2 += 1)}
		items={[{ id: 'pin', label: 'Pin', onclick: run('pin') }]}
	>
		{#snippet trigger(h: { open: boolean; toggle: () => void })}
			<button testid="dm-open2" class="button outline h-md mincurved" onclick={h.toggle}>
				<text>Keep open</text>
			</button>
		{/snippet}
	</DropdownMenu>
	<DropdownMenu>
		{#snippet trigger(h: { open: boolean; toggle: () => void })}
			<button testid="dm-open3" class="button outline h-md mincurved" onclick={h.toggle}>
				<text>Custom body</text>
			</button>
		{/snippet}
		{#snippet children(handle: { close: () => void })}
			<div class="box gap-sm pad-sm">
				<text>Inside the custom body.</text>
				<button testid="dm-done3" class="button primary h-sm mincurved" onclick={handle.close}>
					<text>Done here</text>
				</button>
			</div>
		{/snippet}
	</DropdownMenu>
	<DropdownMenu placement="right-start" items={[{ id: 'east', label: 'Go east', onclick: run('east') }]}>
		{#snippet trigger(h: { open: boolean; toggle: () => void })}
			<button testid="dm-open4" class="button outline h-md mincurved" onclick={h.toggle}>
				<text>Side menu</text>
			</button>
		{/snippet}
	</DropdownMenu>
	<DropdownMenu items={[]} label="Empty shelf">
		{#snippet trigger(h: { open: boolean; toggle: () => void })}
			<button testid="dm-open5" class="button outline h-md mincurved" onclick={h.toggle}>
				<text>Open empty</text>
			</button>
		{/snippet}
	</DropdownMenu>
	<button testid="dm-prog" class="button secondary h-sm mincurved" onclick={() => (open1 = !open1)}>
		<text>Toggle first</text>
	</button>
	<div testid="state" style="font-size: 11px;">
		<text>open1={open1} close1={close1} close2={close2} fired={fired}</text>
	</div>
</div>
