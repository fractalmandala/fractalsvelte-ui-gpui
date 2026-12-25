<script lang="ts">
	import Graphs, { type GraphsDatum } from '../src/lib/components/display/Graphs.svelte';

	let hl = $state(-1);
	let last = $state('none');
	let hlB = $state(-1);

	const columns: GraphsDatum[] = [
		{ label: 'Q1', value: 30 },
		{ label: 'Q2', value: 45 },
		{ label: 'Q3', value: 80 },
		{ label: 'Q4', value: 60, tone: 'warning' }
	];
	const frozen: GraphsDatum[] = [
		{ label: 'A', value: 10 },
		{ label: 'B', value: 20 }
	];
</script>

<div style="display: flex; flex-direction: column; gap: 10px; padding: 10px; width: 100%;">
	<Graphs
		testid="g1"
		class="shrink-0"
		title="Revenue"
		caption="USD k"
		pad="pad-sm"
		highlight={hl}
		onHighlightChange={(i) => {
			hl = i;
			last = String(i);
		}}
		barsData={columns}
		barsSelectable
		barsShowValues
		barsGap="gap-xs"
		height="h-3xl"
		axis
		axisTicks={4}
	/>
	<Graphs testid="g2" class="shrink-0" disabled pad="pad-sm" highlight={hlB} barsData={frozen} barsSelectable barsShowLabels={false} barsShowValues height="h-md" />
	<Graphs
		testid="g3"
		class="shrink-0"
		pad="pad-sm"
		orientation="horizontal"
		barsData={[
			{ label: 'North', value: 1.5, tone: 'info' },
			{ label: 'South', value: 40, tone: 'success' }
		]}
		barsShowValues
		barsShowLabels
		barsBarHeight="h-sm"
	/>
	<Graphs
		testid="g4"
		class="shrink-0"
		pad="pad-sm"
		stackedRows={[
			{
				label: 'Plan',
				segments: [
					{ label: 'build', value: 40 },
					{ label: 'ship', value: 20 },
					{ label: 'rest', value: 40 }
				]
			}
		]}
		stackedAccent="ship"
		stackedShowTotals
		stackedBarHeight="h-sm"
	/>
	<Graphs testid="g5" class="shrink-0" pad="pad-sm" sparkData={[3, 5, 4, 9, 15]} sparkShowTrend sparkTone="success" sparkHeight="h-md" />
	<Graphs
		testid="g6"
		class="shrink-0"
		pad="pad-sm"
		bulletData={[
			{
				label: 'Latency',
				value: 240,
				target: 300,
				max: 400,
				tone: 'info',
				ranges: [
					{ from: 0, to: 150, tone: 'success' },
					{ from: 150, to: 250, tone: 'warning' },
					{ from: 250, to: 400, tone: 'danger' }
				]
			}
		]}
		bulletBarHeight="h-sm"
	/>
	<Graphs
		testid="g7"
		class="shrink-0"
		pad="pad-sm"
		gaugeData={[
			{ label: 'CPU', value: 62, tone: 'danger' },
			{ label: 'Disk', value: 45, start: 135, sweep: 270, tone: 'success' }
		]}
		gaugeSize="sm"
	/>
	<Graphs
		testid="g8"
		class="shrink-0"
		pad="pad-sm"
		legendItems={[
			{ label: 'Build', tone: 'info' },
			{ label: 'Ship', tone: 'success' },
			{ label: 'Blocked', tone: 'danger' }
		]}
	/>
	<div testid="state" style="color: red; font-size: 11px;">hl={hl} last={last} hlb={hlB}</div>
</div>
