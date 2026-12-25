<!-- The `core/` families, each mounted the way a consumer would. One Separator per family so the
     group reads as a list; demo/gallery-shot.ts screenshots the whole page headlessly. -->
<script lang="ts">
	import Scroller from '@fractaldesign/gpuix-fractalsvelte/components/Scroller.svelte';
	import {
		Alert,
		AlertDialog,
		Button,
		Card,
		Checkbox,
		Combobox,
		Command,
		ContextMenu,
		Dialog,
		DropdownMenu,
		Drawer,
		Icon,
		Input,
		Label,
		Modal,
		Select,
		Separator,
		Switch,
		TextArea,
		ThemeSwitch,
		Toast
	} from '../../src/lib/index.ts';
	import { klHeart, klSearch } from '../../src/lib/icons/keylinestroke.ts';

	const OPTIONS = [
		{ value: 'a', label: 'Alpha', group: 'Greek' },
		{ value: 'b', label: 'Beta', group: 'Greek' },
		{ value: 'g', label: 'Gamma', group: 'Greek' },
		{ value: 'x', label: 'X-ray', group: 'NATO' }
	];

	const COMMANDS = [
		{
			category: 'File',
			items: [
				{ id: 'new', label: 'New document', shortcut: '⌘N' },
				{ id: 'open', label: 'Open…', shortcut: '⌘O' }
			]
		},
		{ category: 'Edit', items: [{ id: 'find', label: 'Find in document', shortcut: '⌘F' }] }
	];

	const MENU = [
		{ id: 'copy', label: 'Copy', shortcut: '⌘C' },
		{ id: 'paste', label: 'Paste', shortcut: '⌘V' },
		{ id: 'sep', separator: true },
		{ id: 'del', label: 'Delete', danger: true }
	];

	let name = $state('Ada Lovelace');
	let notes = $state('');
	let agree = $state(true);
	let mixed = $state(false);
	let alerts = $state(true);
	let pick = $state<string | number>('b');
	let combo = $state<string | number | null>('a');
	let modal = $state(false);
	let dialog = $state(false);
	let drawer = $state(false);
	let alert2 = $state(false);
	let command = $state(false);

	function say(which: string) {
		name = which;
	}
</script>

<Scroller gap={14} pad="18px">
	<Separator label="Button" />
	<div class="row" style="flex-wrap: wrap; gap: 8px;">
		<Button variant="primary">Primary</Button>
		<Button variant="secondary">Secondary</Button>
		<Button variant="themed">Themed</Button>
		<Button variant="outline">Outline</Button>
		<Button variant="ghost">Ghost</Button>
		<Button variant="danger">Danger</Button>
		<Button disabled>Disabled</Button>
		<Button loading>Loading</Button>
	</div>
	<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
		<Button size="h-xs">h-xs</Button>
		<Button size="h-sm">h-sm</Button>
		<Button size="h-md">h-md</Button>
		<Button size="h-bs">h-bs</Button>
		<Button size="h-lg">h-lg</Button>
		<Button size="h-xl">h-xl</Button>
	</div>
	<div class="row" style="flex-wrap: wrap; align-items: center; gap: 8px;">
		<Button shape="rect" variant="secondary">rect</Button>
		<Button shape="mincurved" variant="secondary">mincurved</Button>
		<Button shape="modern" variant="secondary">modern</Button>
		<Button shape="curved" variant="secondary">curved</Button>
		<Button shape="round" variant="secondary"><Icon icon={klHeart} /></Button>
	</div>

	<Separator label="Icon" />
	<div class="row" style="align-items: center; gap: 10px;">
		<Icon icon={klHeart} />
		<Icon icon={klSearch} />
		<div class="text-danger"><Icon icon={klHeart} /></div>
	</div>

	<Separator label="Card" />
	<Card padding={16}>
		<div style="display: flex; flex-direction: column; gap: 6px;">
			<text class="weight-600">Analytical engine</text>
			<text class="text-muted">Cards hold a heading and whatever sits under them.</text>
		</div>
	</Card>

	<Separator label="Input / TextArea / Label" />
	<div style="display: flex; flex-direction: column; gap: 12px;">
		<Input label="Name" placeholder="Ada Lovelace" bind:value={name} clearable helperText="Shown on your profile" />
		<Input label="Workspace" placeholder="Required" required error="That slug is taken" />
		<Input label="Disabled" value="read-only" disabled />
		<TextArea label="Notes" placeholder="A few lines…" bind:value={notes} rows={3} />
		<Label for="core-label" required>Field label</Label>
	</div>

	<Separator label="Checkbox / Switch" />
	<div style="display: flex; flex-direction: column; gap: 10px;">
		<Checkbox checked={agree} onchange={(v) => (agree = v)} label="Accept the terms" description="You cannot use this software without agreeing." />
		<Checkbox checked={mixed} indeterminate onchange={(v) => (mixed = v)} label="Mixed state" />
		<Checkbox checked={false} disabled label="Disabled" />
		<Switch checked={alerts} onchange={(v) => (alerts = v)} label="Notifications" description="Ping me when a build finishes." />
		<text testid="core-state">name={name} agree={agree} alerts={alerts}</text>
	</div>

	<Separator label="Select / Combobox" />
	<div class="row" style="flex-wrap: wrap; gap: 12px;">
		<div style="width: 220px;">
			<Select label="Pick one" options={OPTIONS} bind:value={pick} />
		</div>
		<div style="width: 220px;">
			<Combobox label="Search options" options={OPTIONS} bind:value={combo} placeholder="Type to filter" />
		</div>
	</div>
	<text testid="core-pick">selected={pick} combo={combo}</text>

	<Separator label="Alert" />
	<div style="display: flex; flex-direction: column; gap: 8px;">
		<Alert message="info" title="Heads up" description="A plain informational alert." dismissible />
		<Alert message="success" title="Saved" description="Everything synced." />
		<Alert message="warning" title="Check this" description="The quota is nearly exhausted." />
		<Alert message="danger" title="Failed" description="The build could not start." />
	</div>

	<Separator label="Toast" />
	<div style="display: flex; flex-direction: column; gap: 8px;">
		<Toast messageText="success" title="Uploaded" description="three files, 840 B each." duration={0} />
		<Toast messageText="danger" title="Sync failed" description="Retry in a moment." duration={0} dismissible />
	</div>

	<Separator label="ThemeSwitch" />
	<div style="display: flex; align-items: center; gap: 12px;">
		<ThemeSwitch show="both" />
		<text class="text-muted">switches the renderer palette</text>
	</div>

	<Separator label="Overlays (triggers)" />
	<div class="row" style="flex-wrap: wrap; gap: 8px;">
		<Button variant="secondary" onclick={() => (modal = true)}>Modal</Button>
		<Button variant="secondary" onclick={() => (dialog = true)}>Dialog</Button>
		<Button variant="secondary" onclick={() => (drawer = true)}>Drawer</Button>
		<Button variant="secondary" onclick={() => (alert2 = true)}>AlertDialog</Button>
		<Button variant="secondary" onclick={() => (command = true)}>Command</Button>
		<DropdownMenu items={MENU} label="DropdownMenu" />
		<ContextMenu items={MENU} label="ContextMenu (right-press)">
			<Card padding={12}><text>Press this box to open the context menu.</text></Card>
		</ContextMenu>
	</div>
	<text testid="core-last">last={name}</text>
</Scroller>

{#if modal}
	<Modal open onclose={() => (modal = false)} width={380}>
		<div style="display: flex; flex-direction: column; gap: 10px;">
			<text class="weight-600">Modal panel</text>
			<text class="text-muted">The panel is a Card; the scrim closes it.</text>
			<Button onclick={() => (modal = false)}>Close</Button>
		</div>
	</Modal>
{/if}

{#if dialog}
	<Dialog open title="Rename document" description="Names cannot be empty." onclose={() => (dialog = false)}>
		<div style="display: flex; flex-direction: column; gap: 10px;">
			<Input label="New name" value="quarterly-report.md" />
		</div>
		{#snippet footer()}
			<Button variant="secondary" onclick={() => (dialog = false)}>Cancel</Button>
			<Button onclick={() => (dialog = false)}>Rename</Button>
		{/snippet}
	</Dialog>
{/if}

{#if drawer}
	<Drawer open placement="right" title="Filters" onclose={() => (drawer = false)}>
		<div style="display: flex; flex-direction: column; gap: 10px;">
			<Checkbox checked={true} label="Only runnable" />
			<Checkbox checked={false} label="Hide stale" />
		</div>
	</Drawer>
{/if}

{#if alert2}
	<AlertDialog
		open
		message="danger"
		title="Delete 3 files?"
		description="This cannot be undone."
		onconfirm={() => (alert2 = false)}
		oncancel={() => (alert2 = false)}
	/>
{/if}

{#if command}
	<Command open groups={COMMANDS} shortcut="K" onselect={say} />
{/if}
