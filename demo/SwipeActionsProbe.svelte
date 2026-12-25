<!-- Probe wrapper for the SwipeActions port: six rows covering trailing-only, both-sides, keepRow + programmatic open, a disabled action, a row with no actions, and a row whose content carries its own button (the structural no-swipe guard), with the reveal/run state echoed as text. -->
<script lang="ts">
	import SwipeActions, { type SwipeRow } from '../src/lib/components/actions/SwipeActions.svelte';

	let fired = $state('none');
	let changes = $state(0);
	let guard = $state('none');
	/** Reactive so the component's write-back of `row.open` reads here, and so the
	 *  "open row 3 from the outside" button drives the DOM's programmatic-open path. */
	let rows = $state<SwipeRow[]>([]);

	const run = (name: string) => () => (fired = name);

	// The rows hold snippet references, so they are built once the snippets exist.
	let seeded = false;
	$effect(() => {
		if (seeded) return;
		seeded = true;
		rows = [
			{
				label: 'Row: invoice from Nova',
				content: invoice,
				trailing: [
					{ label: 'Archive', onSelect: run('Archive'), tone: 'neutral' },
					{ label: 'Delete', onSelect: run('Delete'), tone: 'danger' }
				]
			},
			{
				label: 'Row: call from Priya',
				content: call,
				leading: [
					{ label: 'Pin', onSelect: run('Pin'), tone: 'accent', icon: pinIcon },
					{ label: 'Flag', onSelect: run('Flag'), tone: 'warning' }
				],
				trailing: [{ label: 'Hang up', onSelect: run('Hang up'), tone: 'danger' }]
			},
			{
				label: 'Row: draft reply',
				content: draft,
				open: false,
				trailing: [
					{ label: 'Edit', onSelect: run('Edit'), tone: 'info', keepRow: true },
					{ label: 'Done', onSelect: run('Done'), tone: 'success' }
				]
			},
			{
				label: 'Row: receipt',
				content: receipt,
				trailing: [{ label: 'Locked', onSelect: run('Locked'), tone: 'neutral', disabled: true }]
			},
			{ label: 'Row: plain note', content: note },
			{
				label: 'Row: reply thread',
				content: guardrow,
				threshold: 30,
				trailing: [{ label: 'Mute', onSelect: run('Mute'), tone: 'neutral' }]
			}
		];
	});
</script>

{#snippet invoice()}
	<div class="box gap-xs min0 grow">
		<text class="text-md weight-500 text-primary">Invoice from Nova</text>
		<text class="text-xs text-muted">Due Friday</text>
	</div>
{/snippet}
{#snippet call()}
	<div class="row ycenter gap-sm min0 grow">
		<text class="text-md weight-500 text-primary">Call from Priya</text>
	</div>
{/snippet}
{#snippet draft()}
	<div class="row ycenter gap-sm min0 grow">
		<text class="text-md weight-500 text-primary">Draft reply</text>
	</div>
{/snippet}
{#snippet receipt()}
	<div class="row ycenter gap-sm min0 grow">
		<text class="text-md weight-500 text-primary">Receipt</text>
	</div>
{/snippet}
{#snippet note()}
	<div class="row ycenter gap-sm min0 grow">
		<text class="text-md weight-500 text-primary">Plain note</text>
	</div>
{/snippet}
{#snippet guardrow()}
	<div class="row ycenter gap-sm min0 grow">
		<text class="text-md weight-500 text-primary">Reply thread</text>
		<button
			type="button"
			testid="sw-inner-btn"
			style="pointer-events: auto;"
			class="button secondary h-sm mincurved shrink-0"
			onclick={() => (guard = 'inner')}>
			<text>Star</text>
		</button>
	</div>
{/snippet}
{#snippet pinIcon()}
	<div style="width: 10px; height: 10px; border-radius: 5px; background-color: var(--white-fixed, #ffffff);"></div>
{/snippet}

<div class="box gap-md" style="padding: 16px; width: 100%;">
	<div class="row ycenter xbetween gap-sm">
		<text class="text-sm weight-500 text-secondary">Swipe actions</text>
		<button
			type="button"
			testid="sw-open-external"
			class="button primary h-sm mincurved shrink-0"
			onclick={() => {
				const row = rows[2];
				if (row) row.open = true;
				changes += 1;
			}}>
			<text>Open row 3</text>
		</button>
	</div>
	<SwipeActions testid="sw" label="Inbox" gap="gap-sm" {rows} onOpenChange={() => (changes += 1)} />
	<div testid="state" style="color: red; font-size: 11px;">
		fired={fired} changes={changes} guard={guard} open0={rows[0]?.open ? 1 : 0}
		open1={rows[1]?.open ? 1 : 0} open2={rows[2]?.open ? 1 : 0} open3={rows[3]?.open ? 1 : 0}
		open4={rows[4]?.open ? 1 : 0} open5={rows[5]?.open ? 1 : 0}
	</div>
</div>
