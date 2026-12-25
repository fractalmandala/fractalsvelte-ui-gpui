<script lang="ts">
	import TopNav from '../src/lib/components/navigation/TopNav.svelte';

	let activeId = $state('home');
	const items = [
		{ id: 'home', label: 'Home' },
		{ id: 'docs', label: 'Docs' },
		{ id: 'blog', label: 'Blog' },
		{ id: 'locked', label: 'Locked', disabled: true },
		{ id: 'pro', label: 'Pro', badge: 2 }
	];
</script>

<div style="display: flex; flex-direction: column; gap: 24px; padding: 24px; width: 100%;">
	<div testid="nav-underline">
		<TopNav {items} bind:activeId variant="underline" />
	</div>
	<div testid="nav-pills">
		<TopNav {items} activeId="docs" variant="pills" />
	</div>
	<div testid="state" style="color: red; font-size: 11px;">active={activeId}</div>
</div>
