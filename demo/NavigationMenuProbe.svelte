<script lang="ts">
	import NavigationMenu from '../src/lib/components/navigation/NavigationMenu.svelte';

	let value = $state('');
	let last = $state('none');
</script>

<div class="box gap-md" style="padding: 24px; width: 100%;">
	<NavigationMenu
		bind:value
		testid="navmenu"
		items={[
			{
				value: 'products',
				label: 'Products',
				items: [
					{ label: 'Features', description: 'Every knob', onselect: () => (last = 'features') },
					{ label: 'Changelog', description: 'What shipped', onselect: () => (last = 'changelog') },
					{ kind: 'heading', label: 'Resources' },
					{
						kind: 'sub',
						label: 'Learn',
						items: [
							{ label: 'Docs', onselect: () => (last = 'docs') },
							{ label: 'Tutorials', onselect: () => (last = 'tutorials') }
						]
					}
				]
			},
			{
				value: 'solutions',
				label: 'Solutions',
				openOnHover: false,
				items: [{ label: 'Enterprise', onselect: () => (last = 'enterprise') }]
			},
			{ value: 'pricing', label: 'Pricing', kind: 'link', active: true, onselect: () => (last = 'pricing') },
			{ value: 'blog', label: 'Blog', kind: 'link', href: '/blog', onselect: () => (last = 'blog') }
		]}
	/>
	<div testid="state" style="color: red; font-size: 11px;">value={value || '(none)'} last={last}</div>
</div>
