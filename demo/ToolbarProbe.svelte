<script lang="ts">
	import Toolbar from '../src/lib/components/navigation/Toolbar.svelte';
	import Icon from '../src/lib/components/core/Icon.svelte';
	import { klLock } from '../src/lib/icons/keylinestroke.ts';

	let mode = $state('left');
	let marks = $state<string[]>([]);
	let action = $state('none');
</script>

{#snippet lockIcon()}
	<Icon icon={klLock} size={14} />
{/snippet}

<div class="bg-surface" style="display: flex; flex-direction: column; gap: 16px; padding: 24px; width: 100%; height: 100%;">
	<Toolbar
		testid="bar-h"
		items={[
			{ kind: 'button', label: 'Bold', testid: 'tb-bold', onaction: () => (action = 'bold') },
			{ kind: 'button', label: 'Italic', testid: 'tb-italic', tone: 'danger' },
			{ kind: 'separator', testid: 'sep-h1' },
			{
				kind: 'group',
				type: 'single',
				testid: 'group-align',
				groupValue: 'left',
				items: [
					{ label: 'Left', value: 'left' },
					{ label: 'Center', value: 'center' },
					{ label: 'Right', value: 'right' },
					{ label: 'Justify', value: 'justify', iconOnly: true, testid: 'tb-justify', icon: lockIcon }
				],
				onValueChange: (v) => (mode = typeof v === 'string' ? v : v.join('+'))
			},
			{
				kind: 'group',
				type: 'multiple',
				testid: 'group-marks',
				items: [
					{ label: 'Bullet', value: 'bullet' },
					{ label: 'Quote', value: 'quote' }
				],
				onValueChange: (v) => (marks = Array.isArray(v) ? v : [v])
			},
			{ kind: 'separator', testid: 'sep-h2' },
			{ kind: 'link', label: 'Docs', href: 'https://example.com/docs', onaction: () => (action = 'docs') },
			{ kind: 'link', label: 'Support', href: 'https://example.com/support', iconOnly: true, testid: 'tb-support', icon: lockIcon, onaction: () => (action = 'support') },
			{ kind: 'button', label: 'Lock', iconOnly: true, testid: 'tb-lock', icon: lockIcon },
			{ kind: 'button', label: 'Delete', testid: 'tb-delete', disabled: true, onaction: () => (action = 'delete') }
		]}
	>
		<!-- The kept Toolbar.Root `children` slot: content the items array cannot describe. -->
		<div class="row ycenter gap-xs px-md text-sm text-muted" testid="slotted">Zoom 140%</div>
	</Toolbar>
	<!-- GPUI has no width: max-content fallback, so a vertical bar is as wide as its
	     parent lets it be; a fixed-width host shows it at its natural rail width. -->
	<div style="display: flex; width: 160px;">
		<Toolbar
			orientation="vertical"
			surface="paneled"
			gap="gap-xs"
			testid="bar-v"
			items={[
				{ kind: 'button', label: 'Cut', testid: 'tb-cut' },
				{ kind: 'button', label: 'Copy', testid: 'tb-copy', onaction: () => (action = 'copy') },
				{ kind: 'separator', testid: 'sep-v' },
				{ kind: 'button', label: 'Paste', disabled: true }
			]}
		/>
	</div>
	<div testid="state" style="color: red; font-size: 11px;">mode={mode} marks={marks.join('+')} action={action}</div>
</div>
