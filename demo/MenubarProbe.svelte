<script lang="ts">
	import Menubar from '../src/lib/components/navigation/Menubar.svelte';
	import type { MenubarMenuData } from '../src/lib/components/navigation/Menubar.svelte';

	let value = $state('');
	let last = $state('none');

	const menus: MenubarMenuData[] = [
		{
			value: 'file',
			label: 'File',
			items: [
				{ label: 'New', shortcut: 'N', onselect: () => (last = 'new') },
				{ label: 'Open', onselect: () => (last = 'open') },
				{ kind: 'separator' },
				{
					kind: 'group',
					type: 'radio',
					label: 'Theme',
					groupValue: 'light',
					onValueChange: (v) => (last = `theme:${Array.isArray(v) ? v.join(',') : v}`),
					items: [
						{ kind: 'radio', label: 'Light', value: 'light', closeOnSelect: false },
						{ kind: 'radio', label: 'Dark', value: 'dark', closeOnSelect: false }
					]
				},
				{
					kind: 'sub',
					label: 'Import',
					items: [{ label: 'From URL', onselect: () => (last = 'url') }]
				}
			]
		},
		{
			value: 'edit',
			label: 'Edit',
			items: [
				{
					kind: 'checkbox',
					label: 'Word Wrap',
					value: 'wrap',
					closeOnSelect: false,
					oncheckedchange: (c) => (last = `wrap:${c}`)
				},
				{ label: 'Find', disabled: true, onselect: () => (last = 'find') },
				{ label: 'Replace', onselect: () => (last = 'replace') }
			]
		},
		{
			value: 'view',
			label: 'View',
			items: [
				{ label: 'Zoom In', onselect: () => (last = 'zin') },
				{ label: 'Zoom Out', onselect: () => (last = 'zout') },
				{ kind: 'heading', label: 'Workspace' },
				{ kind: 'checkbox', label: 'Danger Zone', tone: 'danger', closeOnSelect: false, oncheckedchange: (c) => (last = `danger:${c}`) }
			]
		}
	];
</script>

<div class="box gap-md" style="padding: 24px; width: 100%;">
	<Menubar bind:value {menus} testid="bar" />
	<div testid="state" style="color: red; font-size: 11px;">value={value || '(none)'} last={last}</div>
</div>
