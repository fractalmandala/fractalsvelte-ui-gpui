<script lang="ts">
	import { SideNav, type SideNavItem } from '../src/lib/index.ts';

	let picked = $state('home');
	let collapsed = $state(false);
	const items: SideNavItem[] = [
		{ id: 'home', label: 'House Entry', group: 'Main', badge: 4 },
		{ id: 'files', label: 'Drawer Files', group: 'Main' },
		{ id: 'trash', label: 'Bin Trash', group: 'Other', disabled: true }
	];
</script>

<div testid="nav" style="width: 260px;">
	<SideNav items={items} bind:activeId={picked} bind:collapsed={collapsed} />
</div>
<text testid="state">active={picked} collapsed={collapsed}</text>
<button class="row ycenter xcenter pointer px-md h-md mincurved outline text-sm" testid="fold" onclick={() => (collapsed = !collapsed)}>
	Fold rail
</button>

<div testid="nav2" style="width: 260px;">
	<SideNav items={[{ id: 'solo', label: 'Solo Item' }, { id: 'twin', label: 'Twin Item', active: true }]} />
</div>
