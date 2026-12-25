<script lang="ts">
	// Probe wrapper for the ChipGroup port. Imports the component directly
	// (the lane does not touch components/index.ts; the orchestrator folds the
	// export line at wave close).
	import ChipGroup, { type ChipGroupItemData } from '../src/lib/components/forms/ChipGroup.svelte';

	let g1 = $state<string[]>([]);
	let g1log = $state('g1:idle');
	let g2 = $state<string[]>([]);
	let g2log = $state('g2:idle');
	let g3 = $state<string[]>([]);
	let g3log = $state('g3:idle');
	let g4 = $state<string[]>(['F4']);
	let g4log = $state('g4:idle');

	const fruit: ChipGroupItemData[] = [
		{ value: 'Apple', label: 'Apple' },
		{ value: 'Banana', label: 'Banana' },
		{ value: 'Cherry', label: 'Cherry' },
		{ value: 'Durian', label: 'DurianOff', disabled: true }
	];
	const solo: ChipGroupItemData[] = [
		{ value: 'One', label: 'Solo One' },
		{ value: 'Two', label: 'Solo Two' }
	];
	const locked: ChipGroupItemData[] = [
		{ value: 'NopeA', label: 'Locked Chip' },
		{ value: 'NopeB', label: 'Locked Other' }
	];
	const five: ChipGroupItemData[] = [
		{ value: 'F1', label: 'FoldOne' },
		{ value: 'F2', label: 'FoldTwo' },
		{ value: 'F3', label: 'FoldThree' },
		{ value: 'F4', label: 'FoldFour' },
		{ value: 'F5', label: 'FoldFive' }
	];
</script>

<div class="box gap-lg pad-lg" style="width: 660px;">
	<text class="text-lg weight-600">ChipGroup Probe</text>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Multiple</text>
		<ChipGroup
			label="Fruits"
			value={g1}
			items={fruit}
			onValueChange={(v) => {
				g1 = v;
				g1log = `g1:${v.join('+') || 'none'}`;
			}}
		/>
		<div testid="state-1" class="text-sm">{g1log}</div>
	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Single</text>
		<ChipGroup
			multiple={false}
			value={g2}
			items={solo}
			onValueChange={(v) => {
				g2 = v;
				g2log = `g2:${v.join('+') || 'none'}`;
			}}
		/>
		<div testid="state-2" class="text-sm">{g2log}</div>
	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Disabled group</text>
		<ChipGroup
			disabled
			value={g3}
			items={locked}
			onValueChange={(v) => {
				g3 = v;
				g3log = `g3:${v.join('+') || 'none'}`;
			}}
		/>
		<div testid="state-3" class="text-sm">{g3log}</div>
	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Fold</text>
		<ChipGroup
			maxVisible={2}
			variant="themed"
			value={g4}
			items={five}
			onValueChange={(v) => {
				g4 = v;
				g4log = `g4:${v.join('+') || 'none'}`;
			}}
		/>
		<div testid="state-4" class="text-sm">{g4log}</div>
	</div>
</div>
