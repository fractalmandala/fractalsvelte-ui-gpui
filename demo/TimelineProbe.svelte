<!-- Probe wrapper for the Timeline port. Ten instances, each isolating one honoured prop, laid out in
     three short rows so everything stays inside the 538 px headless band (demo/timeline-probe.ts reads
     text, tree nodes and bounds — nothing off-screen). Anchors follow the component's testid scheme:
     items `t1-item-<i>`, rails `t1-rail-<i>`, beads `t1-bead-<i>`, connectors `t1-connector-<i>`, body
     columns `t1-body-<i>`, and the shortcut rows `t1-date-<i>` / `t1-title-<i>` / `t1-description-<i>` /
     `t1-content-<i>`. -->
<script lang="ts">
	import Timeline from '../src/lib/components/display/Timeline.svelte';
	import type { TimelineEntry, TimelineEntryState } from '../src/lib/components/display/Timeline.svelte';

	// t1: the default recipe — dot beads, solid connectors, one Content panel, one tone, one current.
	const stacked: TimelineEntry[] = [
		{
			date: '2026-01-12',
			datetime: '2026-01-12T09:00',
			title: 'Kickoff',
			description: 'Charter signed',
			content: 'PANEL-COPY-ALPHA'
		},
		{ date: '2026-02-03', title: 'Beta', description: 'Seeded cohort', tone: 'success' },
		{ date: '2026-03-20', title: 'Ship', description: 'Public build', current: true }
	];
	// t2 / t3 / t4: numbered beads, plain beads at the regular rung, and a marker-less dashed rail.
	const titled: TimelineEntry[] = [
		{ date: 'MAY 04', title: 'Alpha' },
		{ date: 'JUN 11', title: 'Omega' }
	];
	// t5: the horizontal ladder, which needs almost no width per rung.
	const tiny: TimelineEntry[] = [
		{ date: 'Q1', title: 'One' },
		{ date: 'Q2', title: 'Two' },
		{ date: 'Q3', title: 'Three' }
	];
	// t6: caps, machine stamp, a level-2 heading, the current ring and a danger bead in one column.
	const capped: TimelineEntry[] = [
		{ date: 'mar 02', datetime: '2026-03-02', title: 'Caps', current: true },
		{ date: 'apr 02', title: 'Danger', tone: 'danger' }
	];
	// t7 / t8: the same two rungs at opposite ends of the block-spacing ladder.
	const spaced: TimelineEntry[] = [
		{ date: '2026-07-01', title: 'Near' },
		{ date: '2026-07-08', title: 'Far' }
	];
</script>

<div class="box gap-sm pad-sm text-primary" style="width: 100%;">
	<text class="text-sm">Timeline probe</text>

	<div class="row gap-md" style="width: 100%;">
		<div style="width: 250px;">
			<Timeline testid="t1" entries={stacked} dense textSize="text-xs" spacing="md" label="Release history" />
		</div>
		<div style="width: 190px;">
			<Timeline testid="t2" entries={titled} marker="number" textSize="text-xs" spacing="sm" />
		</div>
		<div style="width: 190px;">
			<Timeline testid="t3" entries={titled} textSize="text-xs" spacing="sm" />
		</div>
		<div style="width: 180px;">
			<Timeline testid="t4" entries={titled} marker="none" line="none" dateMono={false} textSize="text-xs" spacing="sm" />
		</div>
	</div>

	<div class="row gap-md" style="width: 100%;">
		<div style="width: 330px;">
			<Timeline testid="t5" entries={tiny} orientation="horizontal" dense textSize="text-xs" />
		</div>
		<div style="width: 170px;">
			<Timeline testid="t6" entries={capped} dateCaps titleLevel={2} textSize="text-xs" spacing="sm" />
		</div>
		<div style="width: 250px;">
			<Timeline
				testid="t7"
				entries={spaced}
				textSize="text-xs"
				spacing="sm"
				contentSurface="paneled"
				markerContent={beadSnip}
				body={bodySnip}
				contentBody={contentSnip}
			>
				{#snippet beadSnip(st: TimelineEntryState)}
					<text testid="t7-custom-bead">B{st.ordinal}</text>
				{/snippet}
				{#snippet bodySnip(st: TimelineEntryState)}
					<text testid="t7-body-{st.index}">BODY-SNIPPET-{st.index}</text>
				{/snippet}
				{#snippet contentSnip(st: TimelineEntryState)}
					<text testid="t7-content-{st.index}">CONTENT-SNIPPET-{st.index}</text>
				{/snippet}
			</Timeline>
		</div>
	</div>

	<div class="row gap-md" style="width: 100%;">
		<div style="width: 190px;">
			<Timeline testid="t8" entries={spaced} spacing="xs" textSize="text-xs" />
		</div>
		<div style="width: 190px;">
			<Timeline testid="t9" entries={spaced} spacing="xl" textSize="text-xs" line="dashed" />
		</div>
	</div>
</div>
