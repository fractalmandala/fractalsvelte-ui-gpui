<script lang="ts">
	// Probe wrapper for the RadioGroup port. Imports the component directly
	// (the lane does not touch components/index.ts; the orchestrator folds the
	// export line at wave close).
	import RadioGroup, { type RadioGroupItemData } from '../src/lib/components/forms/RadioGroup.svelte';

	let r1 = $state('Medium');
	let r1log = $state('rg:idle');
	let r1count = $state(0);
	let r2 = $state('Coffee');
	let r2log = $state('rb:idle');
	let r2count = $state(0);
	let r3 = $state('Alpha');
	let r3log = $state('rc:idle');

	const items: RadioGroupItemData[] = [
		{ value: 'Small', label: 'Size Small' },
		{ value: 'Medium', label: 'Size Medium' },
		{ value: 'Large', label: 'Size Large' },
		{ value: 'XLarge', label: 'Size XLarge', disabled: true }
	];
	const readonlyItems: RadioGroupItemData[] = [
		{ value: 'Coffee', label: 'Roast Coffee' },
		{ value: 'Tea', label: 'Roast Tea' }
	];
	const disabledItems: RadioGroupItemData[] = [
		{ value: 'Alpha', label: 'Locked Alpha' },
		{ value: 'Beta', label: 'Locked Beta' }
	];
	const horizItems: RadioGroupItemData[] = [
		{ value: 'hl', label: 'Horiz Left' },
		{ value: 'hr', label: 'Horiz Right' }
	];
	let r4 = $state('hl');
</script>

<div class="box gap-lg pad-lg" style="width: 660px;">
	<text class="text-lg weight-600">RadioGroup Probe</text>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Single selection</text>
		<RadioGroup
			value={r1}
			items={items}
			onValueChange={(v) => {
				r1 = v;
				r1log = `rg:${v}`;
				r1count += 1;
			}}
		/>
		<div testid="state-a" class="text-sm">{`${r1log}#${r1count} now:${r1}`}</div>
	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Readonly group</text>
		<RadioGroup
			value={r2}
			readonly
			items={readonlyItems}
			onValueChange={(v) => {
				r2log = `rb:${v}`;
				r2count += 1;
			}}
		/>
		<div testid="state-b" class="text-sm">{`${r2log}#${r2count}`}</div>
	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Disabled group</text>
		<RadioGroup
			value={r3}
			disabled
			items={disabledItems}
			onValueChange={(v) => {
				r3 = v;
				r3log = `rc:${v}`;
			}}
		/>
		<div testid="state-c" class="text-sm">{r3log}</div>

	</div>

	<div class="box gap-sm">
		<text class="text-sm text-secondary">Horizontal row</text>
		<RadioGroup value={r4} orientation="horizontal" items={horizItems} onValueChange={(v) => (r4 = v)} />
		<div testid="state-d" class="text-sm">{`hd:${r4}`}</div>
	</div>
</div>
