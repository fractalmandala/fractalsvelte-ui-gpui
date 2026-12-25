<script lang="ts">
	import { BottomNav, type BottomNavItem } from '../src/lib/index.ts';

	let picked = $state('home');
	const items: BottomNavItem[] = [
		{ id: 'home', label: 'Map Home', badge: 2 },
		{ id: 'search', label: 'Find Search' },
		{ id: 'alerts', label: 'Bell Alerts', disabled: true },
		{ id: 'me', label: 'Face Me' }
	];
</script>

<div testid="bnav" style="width: 480px;">
	<BottomNav items={items} bind:activeId={picked} />
</div>
<text testid="state">active={picked}</text>

<div testid="bnav2" style="width: 480px;">
	<BottomNav items={[{ id: 'a', label: 'Plain One' }, { id: 'b', label: 'Plain Two', active: true }]} />
</div>
